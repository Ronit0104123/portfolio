"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, Footprints, X } from "lucide-react";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import { PromptTest } from "@/components/PromptTest";
import { TalkButton } from "@/components/TalkButton";
import { Desk } from "@/components/play/Desk";
import { JobToy } from "@/components/play/JobToy";
import { ProjectToy } from "@/components/play/ProjectToy";
import { ClippyDemo } from "../play/ClippyDemo";
import { clippy, conversa, experience, profile, projects, skills, socials, voiceLine } from "@/lib/content";
import type { Target } from "./places";

type Props = { id: Target; onClose: () => void; onGo: (id: Target) => void };

const JOBS: Partial<Record<Target, number>> = { gnani: 0, "100x": 1, gsoc: 2 };
const NEXT: Partial<Record<Target, [Target, string]>> = {
  gsoc: ["gnani", "Next: Gnani.ai"],
  gnani: ["conversa", "Next: Conversa"],
  conversa: ["100x", "Next: 100x.bot"],
  "100x": ["clippy", "Next: Clippy"],
  clippy: ["justexecute", "Next: JustExecute"],
  justexecute: ["pagelead", "Next: PageLead"],
  pagelead: ["vouch", "Next: Vouch"],
  vouch: ["mail", "Last stop: say hello"],
};

function Links({ live, github }: { live: string; github: string }) {
  return (
    <div className="links">
      <a href={live} target="_blank" rel="noopener">
        Live demo <ArrowUpRight size={16} />
      </a>
      <a href={github} target="_blank" rel="noopener">
        GitHub <ArrowUpRight size={16} />
      </a>
    </div>
  );
}

function Conversa() {
  return (
    <>
      <small>{conversa.year} · Personal project</small>
      <h2>{conversa.name}</h2>
      <p>
        A Hinglish voice agent. I used simulated callers to find where conversations broke down, and cut failed
        calls by 40% in simulation.
      </p>
      <p className="big">77% → 86%</p>
      <p>Pass rate across 880 simulated calls.</p>
      <PromptTest />
    </>
  );
}

/** The laptop: every project on one screen, plus the terminal. */
function Computer({ onGo, onClose }: Pick<Props, "onGo" | "onClose">) {
  const monitor = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = monitor.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const [tab, setTab] = useState<"projects" | "terminal">("projects");
  const tiles = [
    {
      id: "conversa",
      name: conversa.name,
      subtitle: "Hinglish voice agent",
      summary: "Pass rate went from 77% to 86% across 880 simulated calls.",
      live: "",
      github: "",
    },
    { ...clippy, id: "clippy", live: "" },
    ...projects.map((p) => ({ ...p, id: p.name.toLowerCase() })),
  ];
  return (
    <dialog ref={monitor} className="panel computer" aria-label="Ronit’s laptop" onCancel={onClose}>
      <div className="tabs">
        {(["projects", "terminal"] as const).map((t) => (
          <button type="button" key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
        <button type="button" className="exit-laptop" onClick={onClose} aria-keyshortcuts="Escape">
          <ArrowLeft size={17} aria-hidden="true" />
          <span>Back<span className="destination"> to room</span></span>
          <kbd aria-hidden="true">Esc</kbd>
        </button>
      </div>
      <div className="panel-body" key={tab}>
        {tab === "terminal" ? (
          <Desk onExit={onClose} />
        ) : (
          <div className="tiles">
            {tiles.map((p) => (
              <article key={p.id} className={p.id}>
                <h3>{p.name}</h3>
                <strong>{p.subtitle}</strong>
                <p>{p.summary}</p>
                {p.live && <Links live={p.live} github={p.github} />}
                <button type="button" className="walk" onClick={() => onGo(p.id as Target)}>
                  <Footprints size={16} /> Walk in and try it
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </dialog>
  );
}

function Content({ id }: { id: Target }) {
  const job = JOBS[id];
  if (job !== undefined) {
    const e = experience[job];
    return (
      <>
        <small>
          {e.note && `${e.note} · `}
          {e.period} · {e.location}
        </small>
        <h2>{e.label ?? e.org}</h2>
        <strong>{e.role}</strong>
        {e.bullets.map((b) => (
          <p key={b}>{b}</p>
        ))}
        <div className="toy">
          <JobToy org={e.org} />
        </div>
      </>
    );
  }
  const p = projects.find((x) => x.name.toLowerCase() === id);
  if (p)
    return (
      <>
        <small>{p.year}</small>
        <h2>{p.name}</h2>
        <strong>{p.subtitle}</strong>
        <p>{p.summary}</p>
        <Links live={p.live} github={p.github} />
        <div className="toy">
          <ProjectToy name={p.name} />
        </div>
        <p>{p.details}</p>
      </>
    );
  if (id === "conversa") return <Conversa />;
  if (id === "clippy") return <>
    <small>Chrome extension</small><h2>{clippy.name}</h2><p>{clippy.summary}</p>
    <ClippyDemo/><p>{clippy.details}</p><a className="btn" href={clippy.github} target="_blank" rel="noopener">View on GitHub <ArrowUpRight size={16}/></a>
  </>;
  if (id === "phone")
    return (
      <>
        <small>Voice agent · answers any time</small>
        <h2>Call my AI</h2>
        <p>
          I build voice agents for a living, so I cloned my own voice and gave it a phone line. It knows my work and
          projects.
        </p>
        <TalkButton />
        <p>{voiceLine.note}</p>
        <strong>Try asking</strong>
        <p>
          “How did you cut failed calls in Conversa?”
          <br />
          “What do you do at Gnani.ai?”
          <br />
          “Hindi mein baat kar sakte ho?”
        </p>
        <strong>Rather use a phone?</strong>
        <p>
          <a className="tel" href={"tel:" + voiceLine.tel}>
            {voiceLine.label}
          </a>
          . {voiceLine.phoneNote}
        </p>
      </>
    );
  if (id === "shelf")
    return (
      <>
        <small>{profile.location}</small>
        <h2>About me</h2>
        <p>{profile.tagline}</p>
        <strong>BITS Pilani, K K Birla Goa Campus</strong>
        <p>B.E. Electronics &amp; Instrumentation Engineering, Oct 2022 – Jul 2026</p>
        {Object.entries(skills).map(([k, v]) => (
          <p key={k}>
            <b>{k}</b>
            <br />
            {v}
          </p>
        ))}
      </>
    );
  return (
    <>
      <small>Post box</small>
      <h2>Say hello</h2>
      <p>
        Hiring for voice AI, backend or forward deployed engineering? I’d love to hear what your team is building.
      </p>
      <div className="email">
        <a href={"mailto:" + socials.email}>{socials.email}</a>
        <CopyEmailButton email={socials.email} />
      </div>
      <div className="links">
        <a href={socials.linkedin}>LinkedIn</a>
        <a href={socials.github}>GitHub</a>
        <a href={profile.resumeUrl} download="Ronit-Jain-Resume.pdf">
          Resume
        </a>
      </div>
    </>
  );
}

export function Panel({ id, onClose, onGo }: Props) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (id === "desk") return;
    box.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [id, onClose]);
  if (id === "desk") return <Computer onGo={onGo} onClose={onClose} />;
  const next = NEXT[id];
  return (
    <div ref={box} className="panel" role="dialog" aria-label="Details" tabIndex={-1}>
      <button type="button" className="shut" aria-label="Close" onClick={onClose}>
        <X size={19} />
      </button>
      <div className="panel-body">
        <Content id={id} />
        {next && (
          <button type="button" className="walk" onClick={() => onGo(next[0])}>
            <Footprints size={16} /> {next[1]}
          </button>
        )}
      </div>
    </div>
  );
}
