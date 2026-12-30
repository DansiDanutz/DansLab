import Image from "next/image";
import type { CSSProperties } from "react";
import type { Agent } from "@/lib/danslab-data";
import { AVATAR_PATHS } from "@/lib/danslab-data";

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

// Helper to make CSS custom properties type-safe
export function cssVar(props: Record<string, string | number>): CSSProperties {
  return props as CSSProperties;
}
