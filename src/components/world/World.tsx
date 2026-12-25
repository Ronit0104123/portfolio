"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowDown, ArrowUp, Laptop, Map as MapIcon, Send } from "lucide-react";
import { profile } from "@/lib/content";
import type { Engine, Zone } from "./engine";
import {
  DESK_MAX,
  DESK_MIN,
  buildings,
  understand,
  type Target,
} from "./places";
import { Panel } from "./Panel";

// Only visitors whose browser cannot run the 3D world download this.
const Desk = dynamic(() => import("../play/Desk").then((m) => m.Desk));

const ASKS: [string, string][] = [
  ["Projects", "show me your projects"],
  ["Experience", "where do you work?"],
  ["About & skills", "tell me about you"],
  ["Call my AI", "can I call you?"],
  ["Contact", "how do I contact you?"],
];

const REPLY: Partial<Record<Target, string>> = {
  desk: "Projects? They’re on my laptop. One second.",
  shelf: "Skills and studies are on the bookshelf.",
  mail: "The post box is just outside. Follow me.",
  phone: "My AI picks up. Phone booth’s this way.",
  coffee: "Good idea.",
  bed: "If you insist.",
  home: "Back to my room.",
  gnani: "I work at Gnani.ai. Let’s walk over.",
  "100x": "100x is down the street. Come on.",
  gsoc: "Google Summer of Code, summer of ’25. This way.",
};

export function World() {
  const host = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const labels = useRef(new Map<string, HTMLElement>());
  const engine = useRef<Engine>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [zone, setZone] = useState<Zone>("home");
  const [open, setOpen] = useState<Target | null>(null);
  const [map, setMap] = useState(false);
  const [visited, setVisited] = useState<string[]>([]);
  const [walking, setWalking] = useState(false);
  const [desk, setDesk] = useState(74);
  const [say, setSay] = useState({ text: "Hi, I’m Ronit. Where should we go?", n: 0 });
  const [ask, setAsk] = useState("");

  const speak = useCallback(
    (text: string) => setSay((s) => ({ text, n: s.n + 1 })),
    [],
  );

  useEffect(() => {
    let live = true;
    let made: Engine | undefined;
    (async () => {
      try {
        const [{ createEngine }] = await Promise.all([
          import("./engine"),
          // Signs are painted onto textures once, so the font has to be there first.
          document.fonts.load('700 40px "Geist Variable"').catch(() => null),
        ]);
        if (!live || !host.current || !bubble.current || !tip.current) return;
        made = createEngine(
          host.current,
          { labels: labels.current, bubble: bubble.current, tip: tip.current },
          {
            zone: setZone,
            open(id) {
              setOpen(id);
              if (buildings.some(b => b.id === id)) {
                setVisited(prev => prev.includes(id) ? prev : [...prev, id]);
              }
            },
            close: () => setOpen(null),
            say: speak,
            desk: setDesk,
            walking: setWalking,
            map: setMap,
          },
        );
        engine.current = made;
        setStatus("ready");
      } catch {
        if (live) setStatus("failed");
      }
    })();
    return () => {
      live = false;
      engine.current = null;
      made?.dispose();
    };
  }, [speak]);

  // Speech fades after a while so it never covers the scene for long.
  useEffect(() => {
    const timer = setTimeout(() => setSay((s) => ({ ...s, text: "" })), 6500);
    return () => clearTimeout(timer);
  }, [say.n, status]);

  const close = useCallback(() => {
    setOpen(null);
    engine.current?.release();
  }, []);

  const go = useCallback(
    (id: Target) => {
      const place = buildings.find((b) => b.id === id);
      const text = REPLY[id] ?? (place && `${place.name}? Let’s walk in.`);
      if (text) speak(text);
      engine.current?.go(id);
    },
    [speak],
  );

  function lift(cm: number) {
    engine.current?.setDesk(Math.max(DESK_MIN, Math.min(DESK_MAX, cm)));
  }

  function request(text: string) {
    const what = understand(text);
    setAsk("");
    switch (what) {
      case undefined:
        return speak("Not sure where that is. Try “projects”, “experience”, “skills” or “contact”.");
      case "map":
        if (!map) engine.current?.toggleMap();
        return speak("That’s the whole map. Pick a building.");
      case "resume":
        window.open(profile.resumeUrl, "_blank", "noopener");
        return speak("Here’s my résumé.");
      case "sit":
      case "stand":
        if (zone !== "home") engine.current?.go("home");
        lift(what === "sit" ? 74 : 110);
        return speak(what === "sit" ? "Lowering the desk." : "Raising the desk.");
      case "night":
        document.querySelector<HTMLButtonElement>("button.theme")?.click();
        return speak("Flipped the sky.");
      default:
        return go(what);
    }
  }

  if (status === "failed")
    return (
      <div className="wrap world-off">
        <h1>
          Ronit Jain<span>.</span>
        </h1>
        <h2>{profile.role} · Voice AI</h2>
        <Desk />
      </div>
    );

  const here =
    zone === "street"
      ? "Outside"
      : zone === "home"
        ? "Ronit’s room"
        : buildings.find((b) => b.id === zone)?.name;

  return (
    <div
      className={`world ${status} ${open ? "busy" : ""} ${map ? "mapped" : ""}`}
      role="region"
      aria-label="Interactive 3D map of Ronit’s work"
      data-zone={zone}
      data-walking={walking}
    >
      <div className="stage" ref={host} />
      {status === "loading" && <p className="loading">Building the world…</p>}

      <div className="labels">
        {[{ id: "home", name: "Ronit’s room", kind: "me" }, ...buildings, { id: "mail", name: "Contact", kind: "me" }, { id: "phone", name: "Call my AI", kind: "me" }].map((b) => (
          <button
            type="button"
            key={b.id}
            className={`${b.kind} ${b.id === zone && !map ? "here" : ""}`}
            data-visited={visited.includes(b.id)}
            aria-label={visited.includes(b.id) ? b.name + ", visited" : b.name}
            tabIndex={map ? 0 : -1}
            ref={(el) => {
              if (el) labels.current.set(b.id, el);
              else labels.current.delete(b.id);
            }}
            onClick={() => go(b.id as Target)}
          >
            {b.name}
          </button>
        ))}
      </div>
      <div className={`bubble ${say.text && !open && !map ? "" : "gone"}`} ref={bubble} role="status">
        {say.text}
      </div>
      <div className="tip" ref={tip} hidden />

      <div className="who">
        <h1>
          Ronit Jain<span>.</span>
        </h1>
        <p>{profile.role} · Voice AI</p>
        <small>
          <i /> {walking ? "Walking…" : here}
        </small>
      </div>

      <div className="hud-right">
        <button type="button" aria-pressed={map} onClick={() => engine.current?.toggleMap()}>
          <MapIcon size={17} /> {map ? "Back" : "Map"}
        </button>
        {walking && <button type="button" className="skip-trip" onClick={() => engine.current?.finishWalk()}>Skip walk →</button>}
        {zone === "home" && !map && !walking && (
          <div className="desk-control" role="group" aria-label="Desk height">
            <b>
              {desk}
              <small>cm</small>
            </b>
            <button type="button" disabled={desk >= DESK_MAX} aria-label="Raise desk" onClick={() => lift(desk + 8)}>
              <ArrowUp size={17} />
            </button>
            <button type="button" disabled={desk <= DESK_MIN} aria-label="Lower desk" onClick={() => lift(desk - 8)}>
              <ArrowDown size={17} />
            </button>
            <button type="button" onClick={() => lift(74)}>
              Sit
            </button>
            <button type="button" onClick={() => lift(110)}>
              Stand
            </button>
            <button type="button" className="laptop" onClick={() => go("desk")}>
              <Laptop size={16} /> Open laptop
            </button>
          </div>
        )}
      </div>

      <div className="ask">
        {map && <div className="map-key">
          <span>Work</span><span>Projects</span><b>{visited.length}/{buildings.length} visited</b>
        </div>}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (ask.trim()) {
              e.currentTarget.querySelector("input")?.blur();
              request(ask);
            }
          }}
        >
          <input
            value={ask}
            onChange={(e) => setAsk(e.target.value)}
            placeholder="Try “show me your projects”"
            aria-label="Tell Ronit where to go"
            maxLength={80}
            autoComplete="off"
          />
          <button type="submit" aria-label="Go">
            <Send size={17} />
          </button>
        </form>
        <div className="asks">
          {ASKS.map(([label, text]) => (
            <button type="button" key={label} onClick={() => request(text)}>
              {label}
            </button>
          ))}
        </div>
        <p>
          <span className="keys">Arrow keys or WASD to walk. </span>Click the ground, a building or anything in
          the room. <a href="#intro">Skip to portfolio ↓</a>
        </p>
      </div>

      {open && <Panel key={open} id={open} onClose={close} onGo={go} />}
    </div>
  );
}
