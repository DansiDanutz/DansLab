"use client";

import { useSyncExternalStore } from "react";
import { shiftPlace } from "@/lib/night-shift";

const CHECK_MS = 5_000;

function subscribe(onTick: () => void): () => void {
  const id = setInterval(onTick, CHECK_MS);
  return () => clearInterval(id);
}

// A string, so React only renders again when the minute changes.
const minuteStamp = (): string => new Date().toISOString().slice(0, 16);

/** Where "now" falls on the lab's clock, or null while rendering on the server. */
export function useLabNow() {
  const stamp = useSyncExternalStore(subscribe, minuteStamp, () => null);
  return stamp && shiftPlace(new Date(`${stamp}:00Z`));
}

/** The time in Cluj right now. Reads as just the place until the browser takes over. */
export function ClujClock() {
  const now = useLabNow();
  return (
    <span className="cluj-clock">
      {now ? <><b>{now.time}</b> in Cluj-Napoca, Romania</> : "Cluj-Napoca, Romania"}
    </span>
  );
}
