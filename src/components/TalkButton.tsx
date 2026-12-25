"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Mic, MicOff, PhoneOff } from "lucide-react";
import { callState, hangUp, idle, startCall, subscribeCall, toggleMute } from "@/lib/call";

function Timer({ since }: { since: number }) {
  const [now, setNow] = useState(since);
  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, []);
  const s = Math.max(0, Math.floor((now - since) / 1000));
  return <time>{Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0")}</time>;
}

/** Talks to the voice clone through the browser. Leaving the phone booth hangs up. */
export function TalkButton() {
  const call = useSyncExternalStore(subscribeCall, callState, () => idle);
  useEffect(() => hangUp, []);
  if (call.phase === "idle")
    return (
      <div className="talk">
        <button type="button" className="dial" onClick={startCall}>
          <Mic size={22} aria-hidden="true" /> Talk in browser
        </button>
        <p role="status">{call.notice || "Free, and nothing to install. Uses your microphone."}</p>
      </div>
    );
  const live = call.phase === "live";
  const status = !live ? "Connecting…" : call.muted ? "Muted" : call.speaking ? "Speaking" : "Listening";
  return (
    <div className="talk on">
      <div className="talk-bar">
        <i className={call.speaking ? "speaking" : undefined} aria-hidden="true" />
        <span role="status">{status}</span>
        {live && <Timer since={call.since} />}
        {live && (
          <button type="button" aria-label="Mute microphone" aria-pressed={call.muted} onClick={toggleMute}>
            {call.muted ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
        )}
        <button type="button" className="hang" onClick={hangUp}>
          <PhoneOff size={18} aria-hidden="true" /> {live ? "Hang up" : "Cancel"}
        </button>
      </div>
      {call.caption && <p>{call.caption}</p>}
    </div>
  );
}
