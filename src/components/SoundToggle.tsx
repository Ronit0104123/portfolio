"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import {
  setupSound,
  soundEnabled,
  subscribeSound,
  toggleSound,
} from "@/lib/effects";

export function SoundToggle({ compact = false }: { compact?: boolean }) {
  const enabled = useSyncExternalStore(
    subscribeSound,
    soundEnabled,
    () => true,
  );
  useEffect(() => {
    if (!compact) return setupSound();
  }, [compact]);
  const Icon = enabled ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      className={compact ? undefined : "sound-toggle"}
      aria-label="Sound effects"
      aria-pressed={enabled}
      title={enabled ? "Mute sound effects" : "Enable sound effects"}
      onClick={toggleSound}
    >
      <Icon size={compact ? 15 : 18} />
      {compact && " Sound"}
    </button>
  );
}
