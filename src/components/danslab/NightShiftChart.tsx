"use client";

import { useMemo, useState, type PointerEvent } from "react";
import {
  NIGHT_END_HOUR,
  NIGHT_START_HOUR,
  nightShiftHeadline,
  type NightShift,
  type Shift,
  type ShiftMark,
} from "@/lib/night-shift";
import { useLabNow } from "./ClujClock";

const HOUR_TICKS = [12, 18, 0, 6, 12] as const;
const twoDigits = (hour: number): string => `${String(hour).padStart(2, "0")}:00`;
const percent = (position: number): string => `${(position * 100).toFixed(2)}%`;

function nearest(marks: readonly ShiftMark[], position: number): ShiftMark | undefined {
  return marks.reduce<ShiftMark | undefined>(
    (best, mark) => (!best || Math.abs(mark.position - position) < Math.abs(best.position - position) ? mark : best),
    undefined,
  );
}

function ShiftRow({ shift, selected, now, onSelect }: {
  shift: Shift;
  selected: string | undefined;
  now: number | undefined; // set only on the shift that is running
  onSelect: (url: string) => void;
}) {
  const point = (event: PointerEvent<HTMLDivElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const mark = nearest(shift.marks, (event.clientX - left) / width);
    if (mark) onSelect(mark.url);
  };
  return (
    <>
      <span className="shift-day">{shift.label}</span>
      <div className="shift-track" onPointerMove={point} onPointerDown={point}>
        {shift.marks.map((mark) => (
          <i
            key={mark.url}
            className={`shift-mark${mark.night ? " is-night" : ""}${mark.url === selected ? " is-selected" : ""}`}
            style={{ left: percent(mark.position) }}
          />
        ))}
        {now === undefined ? null : <i className="shift-now" style={{ left: percent(now) }} />}
      </div>
      <span className="shift-count">{shift.marks.length}</span>
    </>
  );
}

export function NightShiftChart({ data }: { data: NightShift }) {
  const now = useLabNow();
  const marks = useMemo(() => data.shifts.flatMap((shift) => shift.marks), [data]);
  const [selectedUrl, setSelectedUrl] = useState<string>();
  const found = marks.findIndex((mark) => mark.url === selectedUrl);
  const index = found === -1 ? marks.length - 1 : found; // the newest until the visitor points at one
  const selected = marks[index];
  const headline = nightShiftHeadline(data);

  return (
    <figure className="shift">
      <figcaption className="shift-head">
        <h2>{headline}</h2>
        <p>
          Every mark is a pull request merged in the lab&apos;s public GitHub repos, updated hourly. The gold band is {twoDigits(NIGHT_START_HOUR)} to{" "}
          {twoDigits(NIGHT_END_HOUR)} in Cluj.
        </p>
      </figcaption>
      <div className="shift-plot" role="img" aria-label={`Merges by time of day. ${headline}.`}>
        <div className="shift-band" />
        {data.shifts.map((shift) => (
          <ShiftRow
            key={shift.date}
            shift={shift}
            selected={selected?.url}
            now={now && now.date === shift.date ? now.position : undefined}
            onSelect={setSelectedUrl}
          />
        ))}
        <div className="shift-axis">
          {HOUR_TICKS.map((hour, i) => (
            <span key={i} style={{ left: percent(i / (HOUR_TICKS.length - 1)) }}>{twoDigits(hour)}</span>
          ))}
        </div>
      </div>
      {selected ? (
        <div className="shift-readout">
          <a href={selected.url} target="_blank" rel="noopener noreferrer">
            <span className="shift-readout-meta">
              {selected.day}, {selected.time} · {selected.repo} #{selected.number}
            </span>
            <span className="shift-readout-title">{selected.title}</span>
          </a>
          <div className="shift-steps">
            <button type="button" aria-label="Older merge" disabled={index === 0} onClick={() => setSelectedUrl(marks[index - 1].url)}>←</button>
            <button type="button" aria-label="Newer merge" disabled={index === marks.length - 1} onClick={() => setSelectedUrl(marks[index + 1].url)}>→</button>
          </div>
        </div>
      ) : null}
    </figure>
  );
}
