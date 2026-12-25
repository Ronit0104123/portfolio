"use client";

import { effect } from "@/lib/effects";

import { useState } from "react";
import { Paperclip, RotateCcw } from "lucide-react";

const samples = [
  {
    site: "LeetCode",
    signal: "Same test failed twice",
    context: "while left < right:",
    problem: "Search [4] for 4 · Expected 0, got −1",
    hints: [
      "What happens when the search has just one element left?",
      "Trace the loop condition when both pointers are at index 0.",
      "With left = right = 0, the loop never checks 4. For an inclusive search interval, keep searching until the pointers cross.",
    ],
  },
  {
    site: "YouTube",
    signal: "Replayed 02:14 three times",
    context: "02:14  ▸  Binary search",
    problem: "Why does halving the search take log₂(n) steps?",
    hints: [
      "Start with 16 items. How many remain after each cut?",
      "Write out the sizes until only one item remains. Count the cuts.",
      "16 → 8 → 4 → 2 → 1 takes four cuts. After k cuts, n / 2ᵏ = 1, so k = log₂(n).",
    ],
  },
];
const steps = ["Nudge", "Approach", "Walkthrough"];

export function ClippyDemo() {
  const [site, setSite] = useState(0);
  const [step, setStep] = useState(-1);
  const example = samples[site];
  return (
    <div className="clip-demo">
      <div className="clip-bar">
        <Paperclip size={19} /> Sample session
      </div>
      <div className="clip-sites">
        {samples.map((s, i) => (
          <button
            type="button"
            key={s.site}
            aria-pressed={site === i}
            onClick={() => {
              setSite(i);
              setStep(-1);
            }}
          >
            {s.site}
          </button>
        ))}
      </div>
      <div className="clip-screen">
        <code>{example.context}</code>
        <div>{example.problem}</div>
      </div>
      <div className="clip-response" aria-live="polite">
        <strong>{step < 0 ? example.signal : steps[step]}</strong>
        <div>{step < 0 ? "Want a hint?" : example.hints[step]}</div>
      </div>
      <button
        className="clip-step"
        type="button"
        onClick={() => {
          effect("page", 0.68, 1.24);
          setStep(step === 2 ? -1 : step + 1);
        }}
      >
        {step === 2 ? (
          <>
            <RotateCcw size={15} /> Start over
          </>
        ) : (
          "Show " + steps[step + 1].toLowerCase() + " →"
        )}
      </button>
    </div>
  );
}
