import { AGENT_MAP } from "@/lib/lab-data";

export function MonogramTile({ id, size = 34 }: { id: string; size?: number }) {
  const a = AGENT_MAP.get(id);
  const color = a?.color ?? "#c0392b";
  const initials = a?.initials ?? id.slice(0, 2).toUpperCase();
  const name = a?.name ?? id;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 10,
        border: `1px solid ${color}55`,
        background: `linear-gradient(135deg, ${color}22, ${color}08)`,
        color,
        fontFamily: "var(--mono)",
        fontWeight: 700,
        fontSize: size * 0.34,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
      title={name}
    >
      {initials}
    </div>
  );
}
