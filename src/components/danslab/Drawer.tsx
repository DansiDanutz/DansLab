"use client";

import Link from "next/link";
import { useEffect, useId, useRef } from "react";
import { CONN_TYPES, connectionsOf } from "@/app/ecosystem/data";
import { PRODUCTS, type Agent } from "@/lib/danslab-data";
import { Monogram, StatusDot } from "./atoms";

const productUrl = (project: string): string | undefined =>
  PRODUCTS.find(({ href }) => href === `https://${project}`)?.href;

/** Details of one agent. Mounting it opens it; every way of closing it ends in `onClose`. */
export function Drawer({ agent, onClose }: { agent: Agent; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // A modal <dialog> keeps the focus inside, closes on Escape and gives the focus back.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);
  const close = () => dialogRef.current?.close();

  const connections = connectionsOf(agent.id);
  const projectUrl = agent.project && productUrl(agent.project);

  return (
    <dialog ref={dialogRef} className="dl-drawer-root" aria-labelledby={titleId} onClose={onClose}>
      <div className="dl-drawer-scrim" onClick={close} />
      <div className="dl-drawer">
        <header className="dl-drawer-head">
          <div className="dl-drawer-head-left">
            <Monogram agent={agent} size={56} />
            <div>
              <h2 id={titleId} className="dl-drawer-name">{agent.name}</h2>
              <div className="dl-drawer-role">{agent.role}</div>
            </div>
          </div>
          <button type="button" className="dl-drawer-close" onClick={close} aria-label="Close">×</button>
        </header>

        <div className="dl-drawer-statusrow">
          <span
            className="dl-drawer-statuschip"
            style={{ color: agent.color, borderColor: `${agent.color}44` }}
          >
            <StatusDot status={agent.status} size={7} />
            {agent.status.toUpperCase()}
          </span>
          {agent.model && <span className="dl-drawer-tag">{agent.model}</span>}
          {agent.droplet && <span className="dl-drawer-tag mono">{agent.droplet}</span>}
          {projectUrl ? (
            <a className="dl-drawer-tag link" style={{ color: agent.color }} href={projectUrl} target="_blank" rel="noreferrer">
              ↗ {agent.project}
            </a>
          ) : (
            agent.project && <span className="dl-drawer-tag">{agent.project}</span>
          )}
        </div>

        <p className="dl-drawer-desc">{agent.desc}</p>

        <section>
          <h3 className="dl-drawer-block-title">WORKS WITH · {connections.length}</h3>
          <ul className="dl-drawer-conns">
            {connections.map(({ id, name, label, type }) => (
              <li key={id}>
                <span className="dl-drawer-conn-dot" style={{ background: CONN_TYPES[type].color }} aria-hidden />
                <span>{name}</span>
                <span className="dl-drawer-conn-label">{label ?? CONN_TYPES[type].label}</span>
              </li>
            ))}
          </ul>
        </section>

        <footer className="dl-drawer-foot">
          <Link className="dl-btn-primary dl-btn-sm" href="/ecosystem">See the whole map</Link>
        </footer>
      </div>
    </dialog>
  );
}
