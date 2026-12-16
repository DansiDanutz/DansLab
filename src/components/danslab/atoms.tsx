"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type RefObject } from "react";
import type { Agent, AgentStatus } from "@/lib/danslab-data";
import type { ActivityItem } from "@/lib/hero-feed";
import { AVATAR_PATHS } from "@/lib/danslab-data";

// ────────────────────────────────────────────
// Hooks
// ────────────────────────────────────────────
export function useTicker(intervalMs = 1000) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setT((x) => x + 1), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return t;
}

const SECOND_MS = 1000;

function subscribeToSeconds(onTick: () => void): () => void {
  const id = setInterval(onTick, SECOND_MS);
  return () => clearInterval(id);
}

/** The current UTC time as HH:MM:SS, or null while rendering on the server. */
export function useUtcClock(): string | null {
  return useSyncExternalStore(
    subscribeToSeconds,
    () => new Date().toISOString().slice(11, 19),
    () => null,
  );
}

/**
 * Counts up to the target when the element scrolls into view. It shows the target itself on the
 * server and when it is already on screen at load, so a visible number never drops to 0.
 */
export function useCountUp<T extends Element>(target: number, durationMs = 1400): readonly [number, RefObject<T>] {
  const ref = useRef<T>(null);
  const [value, setValue] = useState(target);
  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let wasOffScreen = false;
    const run = (startedAt: number) => {
      const step = (now: number) => {
        const progress = Math.min(1, Math.max(0, now - startedAt) / durationMs);
        setValue(target * (1 - (1 - progress) ** 3));
        if (progress < 1) frame = requestAnimationFrame(step);
      };
      step(startedAt);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        wasOffScreen = true;
        return;
      }
      observer.disconnect();
      if (wasOffScreen) run(performance.now());
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [target, durationMs]);
  return [value, ref];
}

// ────────────────────────────────────────────
// Status dot
// ────────────────────────────────────────────
const STATUS_MAP: Record<AgentStatus, { c: string; g: string }> = {
  online:   { c: "#22c55e", g: "rgba(34,197,94,.6)" },
  busy:     { c: "#d4a017", g: "rgba(212,160,23,.6)" },
  trading:  { c: "#ec4899", g: "rgba(236,72,153,.6)" },
  thinking: { c: "#facc15", g: "rgba(250,204,21,.6)" },
  idle:     { c: "#52525b", g: "rgba(82,82,91,.2)" },
  off:      { c: "#3f3f46", g: "transparent" },
};

export function StatusDot({ status = "online", size = 6 }: { status?: AgentStatus; size?: number }) {
  const s = STATUS_MAP[status] ?? STATUS_MAP.idle;
  const pulse = status === "online" || status === "busy" || status === "trading" || status === "thinking";
  return (
    <span
      style={{
        display: "inline-block",
        width: size,
        height: size,
        borderRadius: 999,
        background: s.c,
        boxShadow: `0 0 8px ${s.g}`,
        animation: pulse ? "dl-pulse 2.4s ease-in-out infinite" : "none",
        flexShrink: 0,
      }}
    />
  );
}

// ────────────────────────────────────────────
// Live status badge pill (hero)
// ────────────────────────────────────────────
export function LivePill({ messages }: { messages: readonly string[] }) {
  const t = useTicker(2200);
  const msg = messages[t % messages.length];
  return (
    <div className="dl-live-pill">
      <StatusDot status="busy" size={7} />
      <span className="dl-live-label">LIVE</span>
      <span className="dl-live-sep">/</span>
      <span className="dl-live-msg" key={msg}>{msg}</span>
    </div>
  );
}

// ────────────────────────────────────────────
// Section label ("§ 01 · HERO")
// ────────────────────────────────────────────
export function SectionLabel({ n, title }: { n: number; title: string }) {
  return (
    <div className="dl-section-label">
      <span className="dl-section-num">§ {String(n).padStart(2, "0")}</span>
      <span className="dl-section-rule" />
      <span className="dl-section-title">{title}</span>
    </div>
  );
}

// ────────────────────────────────────────────
// Monogram — uses real avatar if available, else initials
// ────────────────────────────────────────────
export function Monogram({ agent, size = 40 }: { agent: Agent; size?: number }) {
  const avatar = AVATAR_PATHS[agent.id];
  if (avatar) {
    return (
      <div
        className="dl-monogram"
        style={{
          width: size,
          height: size,
          borderColor: `${agent.color}40`,
          background: `linear-gradient(135deg, ${agent.color}22 0%, ${agent.color}08 100%)`,
        }}
      >
        <Image src={avatar} alt={agent.name} width={size} height={size} />
      </div>
    );
  }
  return (
    <div
      className="dl-monogram"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, ${agent.color}22 0%, ${agent.color}08 100%)`,
        borderColor: `${agent.color}40`,
        color: agent.color,
        fontSize: size * 0.36,
      }}
    >
      {agent.initials}
    </div>
  );
}

// ────────────────────────────────────────────
// Ticker line (small monospace row)
// ────────────────────────────────────────────
export function TickerRow({ item, agents }: { item: ActivityItem; agents: Agent[] }) {
  const a = agents.find((x) => x.id === item.agent) ?? { name: item.agent, color: "#999" };
  return (
    <div className="dl-ticker-row">
      <span className="dl-ticker-time">{item.age}</span>
      <span className="dl-ticker-icon" style={{ color: a.color }}>{item.icon}</span>
      <span className="dl-ticker-agent" style={{ color: a.color }}>{a.name}</span>
      <span className="dl-ticker-verb">{item.verb}</span>
      <span className="dl-ticker-target">{item.target}</span>
    </div>
  );
}

// Helper to make CSS custom properties type-safe
export function cssVar(props: Record<string, string | number>): CSSProperties {
  return props as CSSProperties;
}
