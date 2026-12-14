"use client";

import { useState } from "react";

const RESET_MS = 2000;

type CopyState = "idle" | "copied" | "failed";
const LABELS: Record<CopyState, string> = { idle: "Copy for Skool", copied: "Copied", failed: "Copy failed" };

export function CopySkoolPost({ text }: { text: string }) {
  const [state, setState] = useState<CopyState>("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), RESET_MS);
  }

  return (
    <button type="button" className="video-link" onClick={copy} aria-live="polite">
      {LABELS[state]}
    </button>
  );
}
