"use client";

import { effect } from "@/lib/effects";

import { useEffect, useState } from "react";

const IDEAS = [
  "Tiffin delivery for offices",
  "AI tutor for CA exams",
  "Rent-a-bike for campuses",
];

/** A timed demo of the five-stage flow. It does not call the real pipeline. */
function Validator() {
  const [idea, setIdea] = useState("");
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (!idea || stage >= 5) return;
    const timer = setTimeout(() => {
      if (stage === 4) effect("cup", 0.7, 0.8);
      setStage(stage + 1);
    }, 650);
    return () => clearTimeout(timer);
  }, [idea, stage]);

  return (
    <>
      <b>Pick an idea, watch the pipeline</b>
      <div className="options">
        {IDEAS.map((i) => (
          <button
            type="button"
            key={i}
            aria-pressed={idea === i}
            onClick={() => {
              setIdea(i);
              setStage(0);
            }}
          >
            {i}
          </button>
        ))}
      </div>
      <div className="stages" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <i
            key={n}
            className={
              stage >= n ? "done" : idea && stage === n - 1 ? "busy" : ""
            }
          >
            {n}
          </i>
        ))}
      </div>
      <output>
        {!idea
          ? "Five stages, idle."
          : stage < 5
            ? `Stage ${stage + 1} of 5 running…`
            : "Report and 90-day plan ready. Try the live demo for a real one."}
      </output>
    </>
  );
}

const ASKS = [
  ["Pricing?", "Plans are listed on the pricing page. Want them by email?"],
  ["Do you integrate?", "Yes, with a one-line embed on your site."],
  ["Book a demo", "Happy to. Where should we send the invite?"],
];

function Chatbot() {
  const [chat, setChat] = useState([
    { bot: true, text: "Hi! Ask about this sample site." },
  ]);
  const [leads, setLeads] = useState(0);
  const offered =
    !chat[chat.length - 1].text.startsWith("Lead saved") && chat.length > 1;

  return (
    <>
      <b>
        Chat with a sample bot{" "}
        <em>
          {leads} {leads === 1 ? "lead" : "leads"}
        </em>
      </b>
      <div className="bubbles" role="log" aria-live="polite">
        {chat.slice(-3).map((m, i) => (
          <span key={chat.length + i} className={m.bot ? "bot" : "me"}>
            {m.text}
          </span>
        ))}
      </div>
      <div className="options">
        {ASKS.map(([q, a]) => (
          <button
            type="button"
            key={q}
            onClick={() =>
              setChat([
                ...chat,
                { bot: false, text: q },
                { bot: true, text: a },
              ])
            }
          >
            {q}
          </button>
        ))}
        {offered && (
          <button
            type="button"
            className="hot"
            onClick={() => {
              effect("cup", 0.7, 0.8);
              setLeads(leads + 1);
              setChat([
                ...chat,
                { bot: true, text: "Lead saved. (Sample, nothing is sent.)" },
              ]);
            }}
          >
            Share email
          </button>
        )}
      </div>
    </>
  );
}

const TRAITS = [
  "technical",
  "ownership",
  "collaboration",
  "delivery",
  "communication",
  "growth",
];

function Scorecard() {
  const [ratings, setRatings] = useState([4, 5, 4, 4, 3, 5]);
  const score = Math.round((ratings.reduce((a, b) => a + b, 0) / 30) * 100);

  return (
    <>
      <b>
        Tap to rate <em>{score} / 100 sample</em>
      </b>
      {TRAITS.map((trait, row) => (
        <div className="trait" key={trait}>
          <span>{trait}</span>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              type="button"
              key={n}
              aria-label={`${trait} ${n} of 5`}
              aria-pressed={ratings[row] >= n}
              onClick={() => {
                if (n !== ratings[row]) effect("key", 0.9, 0.7 + n * 0.1);
                setRatings(ratings.map((r, i) => (i === row ? n : r)));
              }}
            />
          ))}
        </div>
      ))}
    </>
  );
}

export function ProjectToy({ name }: { name: string }) {
  return name === "JustExecute" ? (
    <Validator />
  ) : name === "PageLead" ? (
    <Chatbot />
  ) : (
    <Scorecard />
  );
}
