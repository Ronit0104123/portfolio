import type Vapi from "@vapi-ai/web";
import { voiceLine } from "./content";

type Call = {
  phase: "idle" | "connecting" | "live";
  /** Date.now() when the assistant picked up. */
  since: number;
  speaking: boolean;
  muted: boolean;
  caption: string;
  /** Why the last call stopped, for the line under the button. */
  notice: string;
};

export const idle: Call = { phase: "idle", since: 0, speaking: false, muted: false, caption: "", notice: "" };
let state = idle;
let vapi: Vapi | undefined;
let attempt = 0;
/** The last call shutting down. The SDK allows one call at a time. */
let closing: Promise<unknown> | undefined;
const listeners = new Set<() => void>();

export const callState = () => state;
export function subscribeCall(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function set(change: Partial<Call>) {
  state = { ...state, ...change };
  listeners.forEach((notify) => notify());
}

function explain(type: string) {
  if (/NotAllowed/.test(type)) return "Your browser blocked the microphone. Allow it for this site, then try again.";
  if (/NotFound/.test(type)) return "I can’t find a microphone on this device.";
  if (/NotReadable/.test(type)) return "Another app is using your microphone. Close it, then try again.";
  return "The call didn’t connect. Try again, or email me instead.";
}

export async function startCall() {
  if (state.phase !== "idle") return;
  const mine = ++attempt;
  const current = () => mine === attempt;
  let failure = "";
  let started = false;
  set({ ...idle, phase: "connecting" });
  try {
    await closing;
    // The SDK is large, so it only loads when someone asks to talk.
    const { default: Client } = await import("@vapi-ai/web");
    if (!current()) return;
    const client = new Client(voiceLine.key);
    const on = (change: Partial<Call>) => {
      if (current()) set(change);
    };
    // stop() can't interrupt every step of connecting, but throwing here does.
    client.on("call-start-progress", () => {
      if (!current()) throw new Error("Cancelled");
    });
    client.on("call-start", () => on({ phase: "live", since: Date.now() }));
    client.on("call-end", () => {
      if (!current()) return;
      set({ ...idle, notice: state.phase === "live" ? "Call ended." : explain("") });
      closing = client.stop().catch(() => {});
    });
    client.on("speech-start", () => on({ speaking: true }));
    client.on("speech-end", () => on({ speaking: false }));
    client.on("message", (m) => {
      // Repeats for every word spoken, always with the full sentence.
      if (m.type === "assistant.speechStarted" && m.text !== state.caption) on({ caption: m.text });
    });
    // Also fires for harmless audio problems, so a failed start() decides whether the call failed.
    client.on("error", (e) => {
      failure = String(e?.type ?? "");
    });
    vapi = client;
    started = !!(await client.start(voiceLine.assistant));
  } catch {
    // Reported below.
  }
  if (current() && !started) set({ ...idle, notice: explain(failure) });
}

export function hangUp() {
  if (state.phase === "idle") return;
  attempt++;
  set({ ...idle, notice: "Call ended." });
  closing = vapi?.stop().catch(() => {});
}

export function toggleMute() {
  if (state.phase !== "live" || !vapi) return;
  const muted = !state.muted;
  vapi.setMuted(muted);
  set({ muted });
}
