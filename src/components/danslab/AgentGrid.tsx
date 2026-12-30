"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { AGENTS, type Agent } from "@/lib/danslab-data";
import { Monogram, cssVar } from "./atoms";

// Only needed after a press, and it brings the whole ecosystem map's data with it.
const Drawer = dynamic(() => import("./Drawer").then((module) => module.Drawer), { ssr: false });

const MAIN_AGENTS = AGENTS.filter((agent) => agent.type === "main");
const SUPPORT_AGENTS = AGENTS.filter((agent) => agent.type !== "main");

export function AgentGrid() {
  const [openAgent, setOpenAgent] = useState<Agent | null>(null);
  return (
    <div id="dl-agents">
      <div className="crew-main">
        {MAIN_AGENTS.map((agent) => (
          <AgentButton key={agent.id} agent={agent} size={56} onOpen={setOpenAgent} withDescription />
        ))}
      </div>
      <h3 className="crew-title">{SUPPORT_AGENTS.length} support agents on the Mac Studio</h3>
      <div className="crew-support">
        {SUPPORT_AGENTS.map((agent) => (
          <AgentButton key={agent.id} agent={agent} size={36} onOpen={setOpenAgent} />
        ))}
      </div>
      {openAgent ? <Drawer agent={openAgent} onClose={() => setOpenAgent(null)} /> : null}
    </div>
  );
}

function AgentButton({ agent, size, onOpen, withDescription = false }: {
  agent: Agent;
  size: number;
  onOpen: (agent: Agent) => void;
  withDescription?: boolean;
}) {
  return (
    <button
      type="button"
      className="crew-card"
      style={cssVar({ "--card-accent": agent.color })}
      aria-haspopup="dialog"
      onClick={() => onOpen(agent)}
    >
      <Monogram agent={agent} size={size} />
      <span className="crew-text">
        <span className="crew-name">{agent.name}</span>
        <span className="crew-role">{agent.role}</span>
        {withDescription ? <span className="crew-desc">{agent.desc}</span> : null}
      </span>
    </button>
  );
}
