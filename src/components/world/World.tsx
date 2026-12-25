"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowDown,
  ArrowUp,
  Orbit,
  RotateCcw,
  RotateCw,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Move,
  Crosshair,
  Plus,
  Minus,
  DoorOpen,
  Footprints,
  Laptop,
  Map as MapIcon,
  MapPin,
  ArrowRight,
} from "lucide-react";
import { profile } from "@/lib/content";
import type { Engine, Zone } from "./engine";
import { DESK_MAX, DESK_MIN, buildings, understand, type Building, type Destination, type Target } from "./places";
import { Panel } from "./Panel";

// Only visitors whose browser cannot run the 3D world download this.
const Desk = dynamic(() => import("../play/Desk").then((m) => m.Desk));

const ASKS: [string, Destination][] = [
  ["Projects", "desk"],
  ["Work", "gnani"],
  ["Skills", "shelf"],
  ["Call my AI", "phone"],
  ["Contact", "mail"],
];

const ACTIONS: Record<Exclude<Destination, Building["id"]>, string> = {
  desk: "Open the laptop · Projects and terminal",
  home: "Walk back to my room",
  shelf: "Visit the bookshelf · Skills and education",
  mail: "Visit the post box · Contact me",
  phone: "Visit the phone booth · Call my AI",
  coffee: "Grab a coffee",
  bed: "Take a nap",
  lamp: "Switch the lamp",
  duck: "Ask the rubber duck",
  outside: "Go outside",
  map: "View the full map",
  resume: "Open my résumé in a new tab",
  sit: "Lower the desk",
  stand: "Raise the desk",
  night: "Toggle dark mode",
};

function describe(destination: Destination) {
  if (destination in ACTIONS) return ACTIONS[destination as keyof typeof ACTIONS];
  const place = buildings.find((b) => b.id === destination)!;
  return `Walk to ${place.name} · ${place.theme}`;
}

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

const controls = [
  ["left", "Rotate left (Q)", RotateCcw],
  ["right", "Rotate right (E)", RotateCw],
  ["up", "Tilt toward overhead view", ChevronUp],
  ["down", "Tilt toward ground view", ChevronDown],
  ["in", "Zoom in (+)", Plus],
  ["out", "Zoom out (−)", Minus],
  ["reset", "Reset camera (R)", Crosshair],
] as const;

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
  const [preview, setPreview] = useState<Building | null>(null);
  const [tools, setTools] = useState(false);
  const [pan, setPan] = useState(false);
  const [visited, setVisited] = useState<string[]>([]);
  const [walking, setWalking] = useState(false);
  const [desk, setDesk] = useState(74);
  const [say, setSay] = useState({ text: "Hi, I’m Ronit. Where should we go?", n: 0 });
  const [ask, setAsk] = useState("");
  const [noMatch, setNoMatch] = useState(false);
  const destination = understand(ask);
  const directions = useRef<HTMLInputElement>(null);
  const dock = useRef<HTMLDivElement>(null);

  const speak = useCallback((text: string) => setSay((s) => ({ text, n: s.n + 1 })), []);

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
        if (!live || !host.current || !bubble.current || !tip.current || !dock.current) return;
        made = createEngine(
          host.current,
          { labels: labels.current, bubble: bubble.current, tip: tip.current, dock: dock.current },
          {
            zone: setZone,
            open(id) {
              setOpen(id);
              if (buildings.some((b) => b.id === id)) {
                setVisited((prev) => (prev.includes(id) ? prev : [...prev, id]));
              }
            },
            close: () => setOpen(null),
            say: speak,
            desk: setDesk,
            walking: setWalking,
            preview: setPreview,
            map(value) {
              setMap(value);
              setPan(false);
              setTools(false);
            },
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
    setTools(false);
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

  function request(what: Destination) {
    directions.current?.blur();
    setNoMatch(false);
    setAsk("");
    if (map && ["outside", "sit", "stand", "lamp", "duck"].includes(what)) engine.current?.toggleMap();
    switch (what) {
      case "outside":
        engine.current?.leaveRoom();
        return speak(zone === "street" ? "We’re already outside." : "Let’s go outside.");
      case "map":
        if (map) engine.current?.inspect(null);
        else engine.current?.toggleMap();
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

  function browse(direction: number) {
    const current = preview ? buildings.indexOf(preview) : -1;
    engine.current?.inspect(buildings[(current + direction + buildings.length) % buildings.length]);
  }
  const here =
    zone === "street" ? "Outside" : zone === "home" ? "Ronit’s room" : buildings.find((b) => b.id === zone)?.name;

  return (
    <div
      className={`world ${status} ${open ? "busy" : ""} ${map ? "mapped" : ""} ${preview ? "inspecting" : ""} ${pan ? "panning" : ""}`}
      role="region"
      aria-label="Interactive 3D map of Ronit’s work"
      data-zone={zone}
      data-walking={walking}
    >
      <div className="stage" ref={host} />
      {status === "loading" && <p className="loading">Building the world…</p>}

      <div className="labels" hidden={!map || !!preview}>
        {[
          { id: "home", name: "Ronit’s room", kind: "me" },
          ...buildings,
          { id: "mail", name: "Contact", kind: "me" },
          { id: "phone", name: "Call my AI", kind: "me" },
        ].map((b) => (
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
            onClick={() => ("theme" in b ? engine.current?.inspect(b) : go(b.id as Target))}
          >
            {b.name}
            {"theme" in b && <span>{b.theme}</span>}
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

      {!open && status === "ready" && (
        <>
          {!map && !walking && zone !== "street" && (
            <div className="door-actions">
              <button onClick={() => engine.current?.leaveRoom()}>
                <DoorOpen size={16} />
                Go outside
              </button>
              {zone !== "home" && <button onClick={() => go(zone)}>Try demo</button>}
            </div>
          )}
          {!map && (
            <button
              aria-label="Camera tools"
              aria-expanded={tools}
              className="camera-toggle"
              onClick={() => setTools(!tools)}
            >
              <Orbit size={18} />
            </button>
          )}
          {!map && !tools && zone === "street" && (
            <div
              className="thumbstick"
              aria-label="Drag to walk"
              role="group"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                const r = e.currentTarget.getBoundingClientRect();
                const x = e.clientX - r.left - r.width / 2,
                  y = e.clientY - r.top - r.height / 2;
                const scale = 25 / Math.max(25, Math.hypot(x, y));
                e.currentTarget.style.setProperty("--stick", `translate(${x * scale}px,${y * scale}px)`);
                engine.current?.steer(x / 25, y / 25);
              }}
              onLostPointerCapture={(e) => {
                engine.current?.steer(0, 0);
                e.currentTarget.style.removeProperty("--stick");
              }}
            >
              <Move size={18} />
            </div>
          )}
          <div className={`camera-pad ${tools ? "expanded" : ""}`} role="group" aria-label="Camera controls">
            {controls.map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                title={label}
                aria-label={label}
                onClick={() => engine.current?.command(key)}
              >
                <Icon size={17} />
              </button>
            ))}
          </div>
        </>
      )}
      <div className="hud-right">
        <button type="button" aria-pressed={map} onClick={() => engine.current?.toggleMap()}>
          <MapIcon size={17} /> {map ? "Follow" : "Map"}
        </button>
        {map && (
          <button
            aria-pressed={pan}
            title="Switch between dragging to pan or orbit"
            onClick={() => {
              engine.current?.setPan(!pan);
              setPan(!pan);
            }}
          >
            <Move size={16} />
            Pan
          </button>
        )}
        {walking && (
          <button type="button" className="skip-trip" onClick={() => engine.current?.finishWalk()}>
            Skip walk →
          </button>
        )}
        {zone === "home" && !map && !walking && (
          <div className="desk-control" role="group" aria-label="Desk height">
            <b>
              {desk}
              <small>cm</small>
            </b>
            <button
              type="button"
              disabled={desk >= DESK_MAX}
              aria-label="Raise desk"
              onClick={() => lift(desk + 8)}
            >
              <ArrowUp size={17} />
            </button>
            <button
              type="button"
              disabled={desk <= DESK_MIN}
              aria-label="Lower desk"
              onClick={() => lift(desk - 8)}
            >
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

      <div className="ask" ref={dock}>
        {map &&
          (preview ? (
            <div className="tour-stop" aria-live="polite">
              <div className="tour-heading">
                <button aria-label="Previous building" onClick={() => browse(-1)}>
                  <ChevronLeft size={19} />
                </button>
                <div>
                  <strong>{preview.name}</strong>
                  <span>{preview.theme}</span>
                </div>
                <button aria-label="Next building" onClick={() => browse(1)}>
                  <ChevronRight size={19} />
                </button>
              </div>
              <p>{preview.description}</p>
              <div className="tour-buttons">
                <button onClick={() => engine.current?.inspect(null)}>Full map</button>
                <button onClick={() => go(preview.id)}>
                  <Footprints size={16} /> Walk inside
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="map-key">
                <span>Work</span>
                <span>Projects</span>
                <b>
                  {visited.length}/{buildings.length} visited
                </b>
                <button type="button" onClick={() => browse(1)}>
                  Tour →
                </button>
              </div>
              <p className="map-hint">
                {pan
                  ? "Drag to pan · Turn Pan off to rotate"
                  : "Drag to rotate and tilt · Pinch or scroll to zoom"}
              </p>
            </>
          ))}
        {!preview && (
          <div className="directions">
            <div className="route-hint" id="route-hint" role="status">
              {destination ? describe(destination) : noMatch
                ? "No match. Try “Clippy”, “projects” or “work”."
                : "Type a place or action, like “Clippy” or “coffee”."}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (destination) return request(destination);
                setNoMatch(true);
                directions.current?.focus();
              }}
            >
              <MapPin size={18} aria-hidden="true" />
              <input
                ref={directions}
                value={ask}
                onChange={(e) => {
                  setAsk(e.target.value);
                  setNoMatch(false);
                }}
                onKeyDown={(e) => {
                  if (e.key !== "Escape") return;
                  setAsk("");
                  setNoMatch(false);
                  e.currentTarget.blur();
                }}
                placeholder="Where to? Try “projects”"
                aria-label="Tell Ronit where to go"
                aria-describedby="route-hint"
                aria-invalid={noMatch}
                maxLength={80}
                autoComplete="off"
                enterKeyHint="go"
              />
              <button type="submit" aria-label="Go">
                <ArrowRight size={20} />
              </button>
            </form>
          </div>
        )}
        <div className="asks">
          {ASKS.map(([label, target]) => (
            <button type="button" key={label} onClick={() => request(target)}>
              {label}
            </button>
          ))}
        </div>
        <p>
          <span className="keys">WASD or arrows to walk · </span>Tap to move · Drag to rotate ·{" "}
          <a href="#intro">Skip to portfolio ↓</a>
        </p>
      </div>

      {open && <Panel key={open} id={open} onClose={close} onGo={go} />}
    </div>
  );
}
