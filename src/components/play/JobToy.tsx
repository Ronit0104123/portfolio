"use client";

import { effect } from "@/lib/effects";

import { useEffect, useState } from "react";
import { Bot, Phone, PhoneOff } from "lucide-react";

const BUGS = [
  {
    name: "Voicemail",
    bad: [
      "Recording: “Please leave a message after the tone.”",
      "Agent: “Hi! Am I speaking with the account holder?”",
    ],
    good: "Voicemail detected. Agent ends the call.",
  },
  {
    name: "Busy caller",
    bad: [
      "Caller: “I'm driving, call later.”",
      "Agent: “Sure. About your pending payment…”",
    ],
    good: "Agent: “No problem. What time should I call back?”",
  },
  {
    name: "Repeated prompt",
    bad: [
      "Agent: “Could you confirm the date?”",
      "Caller: “Friday.”  Agent: “Could you confirm the date?”",
    ],
    good: "Agent: “Friday it is. Thank you.”",
  },
];
const LAYERS = ["Prompt", "Data flow", "Python backend"];

function CallDebugger() {
  const [bug, setBug] = useState(-1);
  const [traced, setTraced] = useState(0);
  const [tracing, setTracing] = useState(false);
  const fixed = traced === LAYERS.length;

  useEffect(() => {
    if (!tracing || fixed) return;
    const timer = setTimeout(() => {
      if (traced === LAYERS.length - 1) effect("cup", 0.7, 0.8);
      setTraced((n) => n + 1);
    }, 600);
    return () => clearTimeout(timer);
  }, [tracing, traced, fixed]);

  function call(i: number) {
    setBug(i);
    setTraced(0);
    setTracing(false);
  }

  return (
    <>
      <b>
        {bug < 0 || fixed ? (
          <Phone size={17} className={bug < 0 ? "ring" : ""} />
        ) : (
          <PhoneOff size={17} />
        )}
        Debug a live call <em>sample</em>
      </b>
      <div className="options">
        {BUGS.map((s, i) => (
          <button
            type="button"
            key={s.name}
            aria-pressed={bug === i}
            onClick={() => call(i)}
          >
            {s.name}
          </button>
        ))}
      </div>
      <div className="transcript" role="log" aria-live="polite">
        {bug < 0 ? (
          <span>Incoming complaint. Pick one to listen in.</span>
        ) : fixed ? (
          <span className="ok">✓ {BUGS[bug].good}</span>
        ) : (
          BUGS[bug].bad.map((line) => <span key={line}>{line}</span>)
        )}
      </div>
      <div className="trace">
        {LAYERS.map((layer, i) => (
          <span key={layer} className={traced > i ? "done" : ""}>
            {layer}
          </span>
        ))}
      </div>
      <button
        type="button"
        className="go"
        disabled={bug < 0 || (tracing && !fixed)}
        onClick={() =>
          fixed ? call((bug + 1) % BUGS.length) : setTracing(true)
        }
      >
        {fixed ? "Next bug" : tracing ? "Tracing…" : "Trace and fix"}
      </button>
    </>
  );
}

const STEPS = ["Purchase order", "NetSuite sync", "Vendor bill"];

function AgentRunner() {
  const [step, setStep] = useState(-1);
  const [agent, setAgent] = useState(false);
  const running = step >= 0 && step < STEPS.length;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      if (step === STEPS.length - 1) effect("cup", 0.7, 0.8);
      setStep((s) => s + 1);
    }, 800);
    return () => clearTimeout(timer);
  }, [step, running]);

  return (
    <>
      <b>
        <Bot size={17} /> Put the agent to work <em>sample</em>
      </b>
      <div className="belt">
        {STEPS.map((s, i) => (
          <span
            key={s}
            className={step > i ? "done" : step === i ? "busy" : ""}
          >
            {step === i && <Bot size={16} />}
            {s}
          </span>
        ))}
      </div>
      <button
        type="button"
        className="go"
        disabled={running}
        onClick={() => setStep(0)}
      >
        {running
          ? "Agent working…"
          : step < 0
            ? "Run procure-to-pay"
            : "Run again"}
      </button>
      <div className="effort">
        <span>Manual testing effort</span>
        <i style={{ width: agent ? "20%" : "100%" }} />
      </div>
      <div className="options">
        <button
          type="button"
          aria-pressed={!agent}
          onClick={() => setAgent(false)}
        >
          By hand
        </button>
        <button
          type="button"
          aria-pressed={agent}
          onClick={() => setAgent(true)}
        >
          With testing agents (−80%)
        </button>
      </div>
    </>
  );
}

// Node types found in the Internet Yellow Pages graph.
const GRAPH = [
  { id: "AS", x: 180, y: 115, parent: "" },
  { id: "Prefix", x: 92, y: 62, parent: "AS" },
  { id: "IXP", x: 272, y: 62, parent: "AS" },
  { id: "Country", x: 180, y: 190, parent: "AS" },
  { id: "IP", x: 34, y: 30, parent: "Prefix" },
  { id: "Domain", x: 40, y: 125, parent: "Prefix" },
  { id: "Facility", x: 326, y: 30, parent: "IXP" },
  { id: "Member", x: 320, y: 125, parent: "IXP" },
  { id: "Ranking", x: 80, y: 205, parent: "Country" },
  { id: "Org", x: 282, y: 205, parent: "Country" },
];

function GraphExplorer() {
  const [open, setOpen] = useState<string[]>([]);
  const visible = (id: string): boolean => {
    const node = GRAPH.find((n) => n.id === id)!;
    return !node.parent || (open.includes(node.parent) && visible(node.parent));
  };
  const nodes = GRAPH.filter((n) => visible(n.id));
  const toggle = (id: string) => {
    effect("key", 1, open.includes(id) ? 0.9 : 1.2);
    setOpen(open.includes(id) ? open.filter((o) => o !== id) : [...open, id]);
  };

  return (
    <>
      <b>
        Click a node to expand it <em>{nodes.length} nodes</em>
      </b>
      <svg className="graph" viewBox="0 0 360 232">
        {nodes.map((n) => {
          const from = GRAPH.find((p) => p.id === n.parent);
          return (
            from && (
              <line key={n.id} x1={from.x} y1={from.y} x2={n.x} y2={n.y} />
            )
          );
        })}
        {nodes.map((n) => {
          const expandable = GRAPH.some((c) => c.parent === n.id);
          return (
            <g
              key={n.id}
              className={
                expandable
                  ? open.includes(n.id)
                    ? "node open"
                    : "node more"
                  : "node"
              }
              transform={`translate(${n.x} ${n.y})`}
              role={expandable ? "button" : undefined}
              aria-expanded={expandable ? open.includes(n.id) : undefined}
              tabIndex={expandable ? 0 : undefined}
              onClick={() => expandable && toggle(n.id)}
              onKeyDown={(e) => {
                if (expandable && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  toggle(n.id);
                }
              }}
            >
              <circle r="24" />
              <text y="4">{n.id}</text>
            </g>
          );
        })}
      </svg>
    </>
  );
}

export function JobToy({ org }: { org: string }) {
  return org === "Gnani.ai" ? (
    <CallDebugger />
  ) : org === "100x" ? (
    <AgentRunner />
  ) : (
    <GraphExplorer />
  );
}
