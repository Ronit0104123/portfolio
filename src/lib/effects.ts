import clips from "./clips.json";

type Clip = keyof typeof clips;
let context: AudioContext | undefined;
let master: GainNode | undefined;
let buffer: Promise<AudioBuffer | undefined> | undefined;
let decoded: AudioBuffer | undefined;
let enabled = true;
const listeners = new Set<() => void>();
const active = new Set<AudioBufferSourceNode>();
let lastAction = -Infinity;
let lastStep = -Infinity;

export const soundEnabled = () => enabled;
export function subscribeSound(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function silence() {
  for (const node of active) node.stop();
  active.clear();
}

function unlock() {
  if (!enabled || document.hidden || !window.AudioContext) return;
  try {
    if (!context) {
      const ctx = new AudioContext();
      master = ctx.createGain();
      master.connect(ctx.destination);
      context = ctx;
      buffer = fetch("/sounds/world.wav")
        .then((r) => r.arrayBuffer())
        .then((bytes) => ctx.decodeAudioData(bytes))
        .then((data) => (decoded = data))
        .catch(() => undefined);
    }
    if (context.state !== "running") void context.resume().catch(() => {});
  } catch {
    // The page still works when a browser disallows Web Audio.
  }
}

export function setupSound() {
  try {
    enabled = localStorage.getItem("portfolio-effects") !== "off";
  } catch {}
  listeners.forEach((notify) => notify());
  const controller = new AbortController();
  const options = { capture: true, signal: controller.signal };
  for (const event of ["pointerdown", "pointerup", "keydown"]) {
    document.addEventListener(event, unlock, options);
  }
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) silence();
    },
    options,
  );
  return () => {
    controller.abort();
    silence();
  };
}

export function toggleSound() {
  enabled = !enabled;
  try {
    localStorage.setItem("portfolio-effects", enabled ? "on" : "off");
  } catch {}
  if (enabled) {
    unlock();
    effect("switch");
  } else silence();
  listeners.forEach((notify) => notify());
}

export function effect(clip: Clip, volume = 1, rate = 1) {
  if (
    !enabled ||
    !buffer ||
    document.hidden ||
    window.speechSynthesis?.speaking
  )
    return;
  const now = performance.now();
  const step = clip.startsWith("step");
  // Prioritize objects over footsteps, and never queue a burst after a slow frame.
  if (step) {
    if (now - lastAction < 380 || now - lastStep < 235) return;
    lastStep = now;
  } else {
    if (now - lastAction < 100) return;
    lastAction = now;
  }
  function play(data: AudioBuffer | undefined) {
    if (
      !data ||
      !context ||
      !master ||
      context.state !== "running" ||
      !enabled ||
      document.hidden ||
      performance.now() - now > 200 ||
      (step && now < lastAction) ||
      active.size >= 2
    )
      return;
    const [start, length, level] = clips[clip];
    const source = context.createBufferSource();
    source.buffer = data;
    source.playbackRate.value = rate;
    const gain = context.createGain();
    gain.gain.value = level * volume;
    source.connect(gain).connect(master);
    source.onended = () => active.delete(source);
    active.add(source);
    source.start(0, start, length);
  }
  if (decoded) play(decoded);
  else void buffer.then(play);
}
