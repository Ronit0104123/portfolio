"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Lamp, Mic, Square, Volume2, VolumeX } from "lucide-react";
import {
  conversa,
  experience,
  profile,
  projects,
  skills,
  socials,
} from "@/lib/content";
import { Snake, type Dir } from "./Snake";

type Line = { you?: boolean; text: string };

const CHIPS = ["help", "about", "projects", "talk", "snake", "coffee"];
const ROWS = ["1234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm"];
const ARROWS: [string, string, Dir][] = [
  ["←", "Left", "left"],
  ["↑", "Up", "up"],
  ["↓", "Down", "down"],
  ["→", "Right", "right"],
];
const STEER: Record<string, Dir> = {
  arrowup: "up",
  arrowdown: "down",
  arrowleft: "left",
  arrowright: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
};
const DUCK = [
  "Quack. Have you read the actual error message?",
  "Quack. Check the logs for that exact turn.",
  "Quack. Can you reproduce it?",
  "Quack. Listen to the recording, not the transcript.",
  "Quack. What changed since it last worked?",
];
const SPOKEN = `Hi, I'm Ronit. I'm a ${profile.role} working on voice AI. Type help on my keyboard to look around.`;

export function Desk() {
  const [lines, setLines] = useState<Line[]>([
    { text: "ronit-os ready." },
    { text: 'Type "help", press a key below, or try "snake".' },
  ]);
  const [value, setValue] = useState("");
  const [game, setGame] = useState(0);
  const [pressed, setPressed] = useState("");
  const [coffee, setCoffee] = useState(4);
  const [water, setWater] = useState(0);
  const [quacks, setQuacks] = useState(0);
  const [night, setNight] = useState(false);
  const [sound, setSound] = useState(false);
  const [talking, setTalking] = useState(false);
  const [power, setPower] = useState(true);
  const [party, setParty] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const rig = useRef<HTMLDivElement>(null);
  const turnRef = useRef<Dir>("right");
  const audio = useRef<AudioContext>(null);
  const flash = useRef<ReturnType<typeof setTimeout>>(undefined);

  const say = useCallback(
    (...text: string[]) =>
      setLines((l) => [...l, ...text.map((t) => ({ text: t }))].slice(-40)),
    [],
  );

  const beep = useCallback(
    (freq = 520, length = 0.04) => {
      if (!sound) return;
      const ctx = (audio.current ??= new AudioContext());
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + length);
    },
    [sound],
  );

  const light = useCallback(
    (key: string) => {
      setPressed(key);
      clearTimeout(flash.current);
      flash.current = setTimeout(() => setPressed(""), 130);
      beep(300 + (key.charCodeAt(0) % 30) * 12);
    },
    [beep],
  );

  function talk() {
    if (!("speechSynthesis" in window)) {
      say("This browser has no speech voice, so here it is in text:", SPOKEN);
      return;
    }
    window.speechSynthesis.cancel();
    if (talking) return setTalking(false);
    const speech = new SpeechSynthesisUtterance(SPOKEN);
    speech.onend = speech.onerror = () => setTalking(false);
    setTalking(true);
    say(SPOKEN);
    window.speechSynthesis.speak(speech);
  }

  function sip() {
    if (!coffee) {
      setCoffee(4);
      say("☕ Fresh cup poured.");
      return;
    }
    beep(160, 0.25);
    setCoffee(coffee - 1);
    say(
      coffee === 1
        ? "☕ Cup empty. Click the mug to refill."
        : ["☕ One more bug, then bed.", "☕ Typing speed +20%.", "☕ Sip."][
            coffee - 2
          ],
    );
  }

  function go(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }

  function run(raw: string) {
    const command = raw.trim().toLowerCase();
    setValue("");
    if (!command) return;
    setPower(true);
    if (command !== "snake") setGame(0);
    setLines((l) => [...l, { you: true, text: command }].slice(-40));
    switch (command) {
      case "help":
        return say(
          "about · projects · experience · skills",
          "conversa · resume · email · hire",
          "talk · snake · coffee · quack · lights · clear",
        );
      case "about":
      case "whoami":
        return say(profile.tagline);
      case "projects":
      case "ls":
        say(
          `${conversa.name}: Hinglish voice agent`,
          ...projects.map((p) => `${p.name}: ${p.subtitle}`),
        );
        return say('Type "open projects" to play with them.');
      case "open projects":
        return go("projects");
      case "experience":
        say(...experience.map((e) => `${e.org} · ${e.period}`));
        return go("experience");
      case "skills":
        return say(...Object.entries(skills).map(([k, v]) => `${k}: ${v}`));
      case "conversa":
        go("conversa");
        return say("77% → 86% pass rate across 880 simulated calls.");
      case "resume":
        window.open(profile.resumeUrl, "_blank", "noopener");
        return say("Opening résumé…");
      case "email":
      case "contact":
        go("contact");
        return say(socials.email);
      case "hire":
      case "sudo hire ronit":
        setParty((n) => n + 1);
        beep(880, 0.3);
        return say("Access granted. Excellent decision.", socials.email);
      case "talk":
        return talk();
      case "snake":
        setGame((n) => n + 1);
        // Focusing on touch screens would cover the game with the phone keyboard.
        if (matchMedia("(pointer: fine)").matches)
          input.current?.focus({ preventScroll: true });
        return;
      case "coffee":
        return sip();
      case "quack":
        return quack();
      case "lights":
        return setNight((v) => !v);
      case "clear":
        return setLines([]);
      default:
        return say(`command not found: ${command}. Try "help".`);
    }
  }

  function quack() {
    beep(700, 0.12);
    setQuacks((q) => q + 1);
    say(DUCK[quacks % DUCK.length]);
  }

  /** One entry point for the on-screen keys. */
  function tap(key: string) {
    light(key);
    setPower(true);
    if (game) {
      if (key === "esc") return setGame(0);
      if (key === "enter") return setGame((n) => n + 1);
      if (STEER[key]) turnRef.current = STEER[key];
      return;
    }
    if (key === "enter") return run(value);
    if (key === "back") return setValue((v) => v.slice(0, -1));
    if (key === "esc") return setValue("");
    setValue((v) => (v + (key === "space" ? " " : key)).slice(0, 60));
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    light(
      k === " "
        ? "space"
        : k === "backspace"
          ? "back"
          : k.replace("escape", "esc"),
    );
    if (game) {
      if (k === "tab") return;
      e.preventDefault();
      if (k === "escape") setGame(0);
      else if (k === "enter") setGame((n) => n + 1);
      else if (STEER[k]) turnRef.current = STEER[k];
    } else if (k === "enter") {
      run(value);
    }
  }

  useEffect(() => {
    log.current?.scrollTo(0, log.current.scrollHeight);
  }, [lines, game]);

  // Typing anywhere while the desk is on screen goes to the terminal.
  useEffect(() => {
    function grab(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || !/^[a-z0-9]$/i.test(e.key))
        return;
      if (document.activeElement !== document.body) return;
      const box = rig.current?.getBoundingClientRect();
      if (box && box.bottom > 200 && box.top < window.innerHeight - 200)
        input.current?.focus({ preventScroll: true });
    }
    window.addEventListener("keydown", grab);
    return () => {
      window.removeEventListener("keydown", grab);
      window.speechSynthesis?.cancel();
    };
  }, []);

  const key = (id: string, label: string, name?: string, wide?: string) => (
    <button
      type="button"
      key={id}
      aria-label={name}
      className={`key ${wide ?? ""} ${pressed === id ? "down" : ""}`}
      onClick={() => tap(id)}
    >
      {label}
    </button>
  );

  return (
    <div ref={rig} className={`rig ${night ? "night" : ""}`}>
      <div className="rig-bar">
        <button
          type="button"
          onClick={() => setNight(!night)}
          aria-pressed={night}
        >
          <Lamp size={15} /> Lamp
        </button>
        <span>Everything on this desk works</span>
        <button
          type="button"
          onClick={() => setSound(!sound)}
          aria-pressed={sound}
        >
          {sound ? <Volume2 size={15} /> : <VolumeX size={15} />} Sound
        </button>
      </div>

      <div className="crt">
        <div
          className={`screen ${power ? "" : "off"}`}
          onClick={() => input.current?.focus({ preventScroll: true })}
        >
          <div
            className={`waveform ${talking ? "talking" : ""} ${coffee < 3 ? "wired" : ""}`}
            aria-hidden="true"
          >
            {Array.from({ length: 36 }, (_, i) => (
              <i
                key={i}
                style={{
                  height: 4 + ((i * 17) % 23) + (value.length % 5) * (i % 3),
                  animationDelay: `-${i * 0.13}s`,
                }}
              />
            ))}
          </div>
          <div className="log" ref={log} role="log" aria-live="polite">
            {game ? (
              <Snake key={game} turnRef={turnRef} />
            ) : (
              lines.map((l, i) => (
                <div key={i} className={l.you ? "you" : ""}>
                  {l.you && "$ "}
                  {l.text}
                </div>
              ))
            )}
          </div>
          <label className="prompt">
            <span>$</span>
            <input
              ref={input}
              value={value}
              onChange={(e) => !game && setValue(e.target.value)}
              onKeyDown={onKeyDown}
              maxLength={60}
              placeholder="type here"
              aria-label="Terminal command"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
            />
          </label>
        </div>
        <div className="chin">
          <button
            type="button"
            className="power"
            aria-label="Screen power"
            aria-pressed={power}
            onClick={() => setPower(!power)}
          >
            &gt;_
          </button>
          <button type="button" className="mic" onClick={talk}>
            {talking ? <Square size={14} /> : <Mic size={14} />}
            {talking ? "Stop" : "Hear me"}
          </button>
          <i />
        </div>
      </div>

      <div className="chips">
        {CHIPS.map((c) => (
          <button type="button" key={c} onClick={() => run(c)}>
            {c}
          </button>
        ))}
      </div>

      <div className="keyboard" role="group" aria-label="On-screen keyboard">
        {ROWS.map((row, i) => (
          <div key={row}>
            {i === 3 && key("esc", "esc", "Escape", "wide")}
            {[...row].map((c) => key(c, c))}
            {i === 3 && key("back", "⌫", "Backspace", "wide")}
          </div>
        ))}
        <div>
          {key("space", "space", "Space", "space")}
          {game
            ? ARROWS.map(([icon, name, dir]) => key(`arrow${dir}`, icon, name))
            : null}
          {key("enter", "enter ↵", "Enter", "enter")}
        </div>
      </div>

      <div className="things">
        <button
          type="button"
          className="thing"
          onClick={() => {
            beep(420, 0.1);
            setWater(water >= 4 ? 0 : water + 1);
          }}
        >
          <svg viewBox="0 0 100 110" aria-hidden="true">
            <g fill="#2d5a3d">
              {[-55, 45, -18, 18, 0]
                .slice(0, 2 + Math.min(water, 3))
                .map((a) => (
                  <path
                    className="leaf"
                    key={a}
                    transform={`translate(50 72) rotate(${a}) scale(${0.85 + water * 0.06})`}
                    d="M0 0C-18-18-12-42 0-55C12-42 18-18 0 0Z"
                  />
                ))}
            </g>
            {water >= 4 && <circle cx="50" cy="14" r="9" fill="#ff6028" />}
            <path fill="#ff6028" d="M27 72h46l-6 34H33Z" />
          </svg>
          <span>{water >= 4 ? "It bloomed!" : "Water the plant"}</span>
        </button>
        <button type="button" className="thing" onClick={quack}>
          <motion.svg
            key={quacks}
            viewBox="0 0 100 110"
            aria-hidden="true"
            animate={quacks ? { y: [0, -16, 0], rotate: [0, -9, 7, 0] } : {}}
          >
            <path
              fill="#ffd23f"
              d="M14 74q0 30 40 30t38-32q-14 9-26 2 12-9 10-23-3-19-22-19T32 52q0 9 6 17-14 4-24 5Z"
            />
            <path fill="#ff6028" d="M34 49q-18-1-22 8 10 8 25 3Z" />
            <circle cx="48" cy="47" r="3.5" fill="#191916" />
          </motion.svg>
          <span>Debug with the duck</span>
        </button>
        <motion.button
          type="button"
          className="thing mug"
          drag
          dragSnapToOrigin
          whileDrag={{ scale: 1.15, rotate: -28 }}
          whileTap={{ rotate: -28, y: -14 }}
          onTap={sip}
          onDragEnd={sip}
        >
          <svg viewBox="0 0 100 110" aria-hidden="true">
            {coffee > 0 && (
              <path
                className="steam"
                fill="none"
                d="M36 30c-12-12 12-14 0-26M56 30c-12-12 12-14 0-26"
              />
            )}
            <path fill="none" strokeWidth="8" d="M72 54c28-2 24 36-4 34" />
            <path fill="#faf6e9" d="M18 42h56v48q0 16-28 16T18 90Z" />
            <rect
              x="28"
              y="56"
              width="36"
              height="40"
              fill="#e5decb"
              stroke="none"
            />
            <rect
              className="liquid"
              x="28"
              y={96 - coffee * 10}
              width="36"
              height={coffee * 10}
              fill="#6b3f22"
              stroke="none"
            />
            <ellipse cx="46" cy="42" rx="28" ry="7" fill="#faf6e9" />
          </svg>
          <span>{coffee ? "Drink the coffee" : "Refill"}</span>
        </motion.button>
      </div>

      {party > 0 && (
        <div className="confetti" key={party} aria-hidden="true">
          {Array.from({ length: 48 }, (_, i) => (
            <i
              key={i}
              style={{
                left: `${(i * 37) % 100}%`,
                background: ["#ff6028", "#cbc2f6", "#b7d6bc", "#ffd23f"][i % 4],
                animationDelay: `${(i % 12) * 0.06}s`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
