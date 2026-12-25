"use client";

import { effect } from "@/lib/effects";

import { useState } from "react";
import { Check, X } from "lucide-react";

const scenarios = [
  { name: "Switch to Hindi", passed: true },
  { name: "Handle an interruption", passed: true },
  { name: "Confirm a callback", passed: false },
  { name: "Repeat a number", passed: false },
];

export function PromptTest() {
  const [results, setResults] = useState([true, false, true, true]);
  const regressions = scenarios.filter(
    (test, i) => test.passed && !results[i],
  ).length;
  const count = results.filter(Boolean).length;
  const before = scenarios.filter((test) => test.passed).length;
  const ship = !regressions && count > before;
  return (
    <div className="test">
      <small>Interactive example · Sample data</small>
      <h4>Would this prompt ship?</h4>
      <p>Toggle a result in the new version to test the release rule.</p>
      <div className="trial">
        <span>Scenario</span>
        <span>Original</span>
        <span>New</span>
      </div>
      {scenarios.map(({ name, passed }, i) => (
        <div className="trial" key={name}>
          <span>{name}</span>
          <span>{passed ? "Pass" : "Fail"}</span>
          <button
            aria-label={name + " passes"}
            aria-pressed={results[i]}
            onClick={() => {
              effect("key", 1, results[i] ? 0.85 : 1.15);
              setResults((current) =>
                current.map((v, index) => (index === i ? !v : v)),
              );
            }}
          >
            {results[i] ? <Check size={15} /> : <X size={15} />}
            {results[i] ? "Pass" : "Fail"}
          </button>
        </div>
      ))}
      <div className="verdict" role="status">
        <b>
          {ship ? "Ship" : "Hold"} · {count} of {results.length} pass
        </b>
        <div>
          {regressions
            ? `${regressions} previously passing ${regressions === 1 ? "test now fails" : "tests now fail"}.`
            : ship
              ? "More tests pass and none regressed."
              : "The pass count hasn’t improved."}
        </div>
      </div>
    </div>
  );
}
