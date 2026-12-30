// Line drawings for the link preview images, one per page. Plain SVG strings, because next/og
// draws an <img> from a data URI. No text: fonts are not available inside the drawing.
// Everything is computed from fixed numbers, so an image is the same on every build.

const SIZE = 460;
const MID = SIZE / 2;
const INK = "#fafafa";
const GOLD = "#d4a017";

const round = (n: number) => Math.round(n * 10) / 10;

// Deterministic stand-in for Math.random().
const seeded = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

const range = (count: number) => Array.from({ length: count }, (_, i) => i);
const onCircle = (i: number, count: number, r: number, turn = -Math.PI / 2) => {
  const angle = turn + (i / count) * Math.PI * 2;
  return { x: round(MID + Math.cos(angle) * r), y: round(MID + Math.sin(angle) * r) };
};

const line = (x1: number, y1: number, x2: number, y2: number, color: string, opacity = 0.5, width = 2) =>
  `<line x1="${round(x1)}" y1="${round(y1)}" x2="${round(x2)}" y2="${round(y2)}" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${width}"/>`;
const dot = (x: number, y: number, r: number, color: string, opacity = 1) =>
  `<circle cx="${round(x)}" cy="${round(y)}" r="${r}" fill="${color}" fill-opacity="${opacity}"/>`;
const ring = (x: number, y: number, r: number, color: string, opacity = 0.5, width = 2) =>
  `<circle cx="${round(x)}" cy="${round(y)}" r="${r}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${width}"/>`;
const box = (x: number, y: number, w: number, h: number, color: string, { fill = 0.12, stroke = 0.7, r = 8 } = {}) =>
  `<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" rx="${r}" fill="${color}" fill-opacity="${fill}" stroke="${color}" stroke-opacity="${stroke}" stroke-width="2"/>`;

export type Art = (accent: string, colors: readonly string[]) => string;

// One human in the middle, every agent around them.
const fleet: Art = (accent, colors) => {
  const points = colors.map((color, i) => ({ color, ...onCircle(i, colors.length, i % 2 ? 196 : 138) }));
  return [
    ring(MID, MID, 138, accent, 0.25),
    ring(MID, MID, 196, accent, 0.18),
    ...points.map((p) => line(MID, MID, p.x, p.y, p.color, 0.35)),
    ...points.map((p) => dot(p.x, p.y, 22, p.color, 0.18) + dot(p.x, p.y, 11, p.color)),
    dot(MID, MID, 62, GOLD, 0.14),
    dot(MID, MID, 34, GOLD),
  ].join("");
};

// Five tiers, joined top to bottom.
const tiers: Art = (accent) => {
  const rows = [1, 3, 5, 4, 2].map((count, row) =>
    range(count).map((i) => ({ x: MID + (i - (count - 1) / 2) * 88, y: 46 + row * 92 })),
  );
  const links = rows.slice(1).flatMap((row, r) =>
    row.flatMap((to, i) =>
      rows[r].filter((_, j) => Math.abs(j / Math.max(1, rows[r].length - 1) - i / Math.max(1, row.length - 1)) < 0.45 || rows[r].length === 1 || row.length === 1)
        .map((from) => line(from.x, from.y, to.x, to.y, accent, 0.4)),
    ),
  );
  return [
    ...links,
    ...rows.flatMap((row, r) => row.map((p) => dot(p.x, p.y, 30, "#0b0505") + ring(p.x, p.y, 26, r === 0 ? GOLD : accent, 0.95, 3) + dot(p.x, p.y, 9, r === 0 ? GOLD : INK))),
  ].join("");
};

// Seven benches with a lamp over each.
const benches: Art = (accent) =>
  range(7).map((i) => {
    const y = 34 + i * 60;
    const width = 210 + seeded(i + 4) * 190;
    return line(30, y + 30, 430, y + 30, INK, 0.16) + box(30, y, width, 30, i === 2 ? GOLD : accent, { fill: 0.22, r: 4 }) + dot(30 + width + 22, y + 15, 6, i === 2 ? GOLD : accent);
  }).join("");

// A round table with five seats and one open chair for the human.
const meeting: Art = (accent) => {
  const colors = [accent, "#60a5fa", GOLD, "#22c55e", "#a78bfa"];
  const seats = range(6).map((i) => onCircle(i, 6, 172));
  return [
    dot(MID, MID, 104, accent, 0.12),
    ring(MID, MID, 104, accent, 0.9, 3),
    ...seats.slice(0, 5).map((p, i) => line(MID, MID, p.x, p.y, colors[i], 0.35)),
    ...seats.slice(0, 5).map((p, i) => dot(p.x, p.y, 38, "#0b0505") + ring(p.x, p.y, 36, colors[i], 1, 4) + dot(p.x, p.y, 13, colors[i])),
    `<circle cx="${seats[5].x}" cy="${seats[5].y}" r="36" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="8 9"/>`,
    `<path d="M${MID - 34} ${MID + 2} l24 24 l46 -52" fill="none" stroke="${GOLD}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`,
  ].join("");
};

// A poker chip with the four suits.
const chip: Art = (accent) => {
  const notches = range(8).map((i) => `<rect x="${MID - 26}" y="22" width="52" height="46" fill="${INK}" transform="rotate(${i * 45} ${MID} ${MID})"/>`);
  const suits = [
    "M0 -34 C22 -8 34 2 34 16 C34 32 12 36 4 22 L10 38 L-10 38 L-4 22 C-12 36 -34 32 -34 16 C-34 2 -22 -8 0 -34Z",
    "M0 36 C-26 12 -36 0 -36 -14 C-36 -34 -10 -38 0 -18 C10 -38 36 -34 36 -14 C36 0 26 12 0 36Z",
    "M0 -38 L28 0 L0 38 L-28 0Z",
    "M0 -36 a17 17 0 0 1 14 27 a17 17 0 1 1 -8 29 L11 38 L-11 38 L-6 20 a17 17 0 1 1 -8 -29 a17 17 0 0 1 14 -27Z",
  ];
  return [
    dot(MID, MID, 208, accent),
    ...notches,
    dot(MID, MID, 152, "#0b0505"),
    ring(MID, MID, 134, accent, 0.9, 3),
    ...suits.map((d, i) => `<path d="${d}" fill="${i % 2 ? accent : INK}" transform="translate(${MID + (i % 2 ? 52 : -52)} ${MID + (i > 1 ? 52 : -52)})"/>`),
  ].join("");
};

// One tile per chapter, the first ones read.
const chapters: Art = (accent) =>
  range(18).map((i) => {
    const x = 38 + (i % 4) * 100;
    const y = 8 + Math.floor(i / 4) * 92;
    const done = i < 7;
    return box(x, y, 84, 76, done ? GOLD : accent, { fill: done ? 0.3 : 0.1 }) +
      (done
        ? `<path d="M${x + 26} ${y + 39} l12 12 l22 -25" fill="none" stroke="${GOLD}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`
        : line(x + 18, y + 30, x + 66, y + 30, INK, 0.5, 4) + line(x + 18, y + 46, x + 50, y + 46, INK, 0.3, 4));
  }).join("");

// An old town at night with one window lit.
const town: Art = (accent) => {
  const roofs = [[0, 250, 84], [84, 200, 76], [160, 270, 70], [230, 150, 90], [320, 236, 66], [386, 196, 74]];
  return [
    dot(350, 78, 42, GOLD, 0.9),
    dot(368, 66, 38, "#000000"),
    ...range(16).map((i) => dot(seeded(i) * 440 + 8, seeded(i + 40) * 130 + 8, 2.5, INK, 0.6)),
    ...roofs.map(([x, y, w]) => `<path d="M${x} 440 V${y} L${x + w / 2} ${y - 54} L${x + w} ${y} V440Z" fill="#120708" stroke="${accent}" stroke-width="3" stroke-linejoin="round"/>`),
    ...roofs.flatMap(([x, y, w], r) => range(3).map((i) => `<rect x="${x + w / 2 - 11}" y="${y + 24 + i * 58}" width="22" height="30" fill="${r === 3 && i === 0 ? GOLD : accent}" fill-opacity="${r === 3 && i === 0 ? 1 : 0.22}"/>`)),
    dot(275, 189, 58, GOLD, 0.16),
  ].join("");
};

// Candles, each with a grade under it. An illustration, not real prices.
const candles: Art = (accent) =>
  range(9).map((i) => {
    const x = 28 + i * 47;
    const top = 90 + Math.sin(i * 0.9) * 52 + seeded(i + 2) * 40;
    const height = 60 + seeded(i + 9) * 80;
    const up = seeded(i + 20) > 0.42;
    const color = up ? "#22c55e" : accent;
    return line(x + 14, top - 28, x + 14, top + height + 28, color, 0.8, 3) + box(x, top, 28, height, color, { fill: up ? 0.35 : 0.8, stroke: 1, r: 3 }) + dot(x + 14, 420, 9, color);
  }).join("") + line(20, 390, 440, 390, INK, 0.25);

// A stack of film frames with a play button on top.
const film: Art = (accent) =>
  range(4).map((i) => box(24 + i * 26, 56 + i * 34, 330, 200, i === 3 ? accent : INK, { fill: i === 3 ? 1 : 0.05, stroke: i === 3 ? 1 : 0.3, r: 16 })).join("") +
  dot(267, 258, 58, "#000000", 0.35) + `<path d="M248 222 L308 258 L248 294Z" fill="${INK}"/>`;

// Branches joining the main line.
const merges: Art = (accent) =>
  line(110, 20, 110, 440, GOLD, 0.9, 6) +
  range(5).map((i) => {
    const y = 70 + i * 82;
    const reach = 190 + seeded(i + 11) * 190;
    const color = i % 2 ? INK : accent;
    return `<path d="M${reach + 60} ${y - 46} H190 C140 ${y - 46} 150 ${y} 110 ${y}" fill="none" stroke="${color}" stroke-opacity=".75" stroke-width="5"/>` +
      range(3).map((k) => dot(reach + 60 - k * 56, y - 46, 10, color)).join("") + dot(110, y, 20, "#0b0505") + ring(110, y, 17, GOLD, 1, 6);
  }).join("");

// One light per product, in the product's own colour.
const lights: Art = (accent, colors) =>
  colors.map((color, i) => {
    const x = 60 + (i % 5) * 85;
    const y = 52 + Math.floor(i / 5) * 88;
    return dot(x, y, 34, color, 0.16) + dot(x, y, 18, color);
  }).join("") + `<path d="M14 430 H150 L176 392 L210 456 L240 408 L258 430 H446" fill="none" stroke="${accent}" stroke-width="5" stroke-linejoin="round"/>`;

// A letter on its way.
const letter: Art = (accent) =>
  box(50, 110, 360, 240, accent, { fill: 0.14, stroke: 1, r: 18 }) +
  `<path d="M58 124 L230 254 L402 124" fill="none" stroke="${accent}" stroke-width="5" stroke-linejoin="round"/>` +
  dot(230, 254, 40, GOLD) + `<path d="M212 254 l13 13 l24 -28" fill="none" stroke="#000000" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
  range(3).map((i) => line(0, 170 + i * 50, 32, 170 + i * 50, INK, 0.5, 4)).join("");

// A shelf of product tiles in their own colours.
const shelf: Art = (_accent, colors) =>
  colors.map((color, i) => {
    const x = 12 + (i % 4) * 112;
    const y = 6 + Math.floor(i / 4) * 92;
    return box(x, y, 96, 76, color, { fill: 0.2 }) + dot(x + 24, y + 26, 10, color) + line(x + 16, y + 54, x + 76, y + 54, INK, 0.45, 4);
  }).join("");

// A short bill next to a long one. Not to scale: the real ones are about 1 to 97.
const bill: Art = (accent) =>
  box(40, 300, 150, 130, accent, { fill: 0.2, stroke: 1, r: 10 }) +
  range(3).map((i) => line(60, 330 + i * 32, 140 - i * 12, 330 + i * 32, INK, 0.7, 5) + dot(166, 330 + i * 32, 6, accent)).join("") +
  box(250, 14, 170, 416, INK, { fill: 0.05, stroke: 0.5, r: 10 }) +
  range(12).map((i) => line(272, 44 + i * 32, 340 + seeded(i + 3) * 34, 44 + i * 32, INK, 0.45, 5) + dot(396, 44 + i * 32, 6, GOLD)).join("");

// One dot for each of the 76 agents; the last eight are lit.
const kept: Art = (accent) =>
  range(76).map((i) => dot(50 + (i % 9) * 44, 24 + Math.floor(i / 9) * 48, i < 68 ? 9 : 15, i < 68 ? "rgba(255,255,255,0.22)" : accent)).join("");

// A mark for a product without a drawing of its own: different for every id, always the same for one.
const mark = (id: string, color: string): string => {
  const seed = [...id].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 9973, 7);
  const spokes = 5 + (seed % 6);
  const points = range(spokes).map((i) => onCircle(i, spokes, 120 + seeded(seed + i) * 80, seed));
  return [
    ...[214, 164, 114].map((r, i) => ring(MID, MID, r, color, 0.18 + i * 0.1)),
    `<polygon points="${points.map((p) => `${p.x},${p.y}`).join(" ")}" fill="${color}" fill-opacity=".16" stroke="${color}" stroke-width="4" stroke-linejoin="round"/>`,
    ...points.map((p) => line(MID, MID, p.x, p.y, color, 0.45)),
    ...points.map((p, i) => dot(p.x, p.y, 13, i % 3 === 0 ? INK : color)),
    dot(MID, MID, 32, color),
  ].join("");
};

const path = (d: string, color: string, width = 5, fill = "none") =>
  `<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const tick = (x: number, y: number, size: number, color: string, width = 8) =>
  path(`M${x - size} ${y} l${size * 0.7} ${size * 0.7} l${size * 1.3} ${-size * 1.5}`, color, width);

// Keyed by product id. A new product may add one here; until then it gets `mark`.
const PRODUCT_ART: Readonly<Record<string, (color: string) => string>> = {
  // Agents trading work through a hub.
  nervix: (c) => {
    const outer = range(6).map((i) => onCircle(i, 6, 176));
    const hexagon = (x: number, y: number, r: number, fill: number) =>
      `<polygon points="${range(6).map((i) => `${round(x + Math.cos(i * Math.PI / 3 + Math.PI / 6) * r)},${round(y + Math.sin(i * Math.PI / 3 + Math.PI / 6) * r)}`).join(" ")}" fill="${c}" fill-opacity="${fill}" stroke="${c}" stroke-width="4"/>`;
    return outer.map((p, i) => line(p.x, p.y, outer[(i + 1) % 6].x, outer[(i + 1) % 6].y, c, 0.5, 3) + line(MID, MID, p.x, p.y, INK, 0.3, 3)).join("") +
      outer.map((p) => dot(p.x, p.y, 44, "#0b0505") + hexagon(p.x, p.y, 40, 0.2) + dot(p.x, p.y, 10, INK)).join("") + hexagon(MID, MID, 66, 1) + dot(MID, MID, 18, INK);
  },
  // A payment code with a paid tick.
  nervixpay: (c) => {
    const cells = range(121).flatMap((i) => {
      const x = i % 11, y = Math.floor(i / 11);
      const corner = (x < 4 && y < 4) || (x > 6 && y < 4) || (x < 4 && y > 6);
      return !corner && seeded(i) > 0.48 ? [`<rect x="${56 + x * 32}" y="${56 + y * 32}" width="27" height="27" rx="4" fill="${INK}" fill-opacity=".85"/>`] : [];
    });
    const finder = (x: number, y: number) => `<rect x="${x + 6}" y="${y + 6}" width="80" height="80" rx="12" fill="none" stroke="${c}" stroke-width="13"/><rect x="${x + 30}" y="${y + 30}" width="32" height="32" rx="5" fill="${c}"/>`;
    return box(28, 28, 404, 404, c, { fill: 0.06, r: 26 }) + cells.join("") + finder(54, 54) + finder(310, 54) + finder(54, 310) +
      dot(362, 362, 66, "#0b0505") + dot(362, 362, 56, "#22c55e") + tick(362, 364, 26, "#000000", 11);
  },
  // Shops along a street.
  nervixworld: (c) => {
    const shop = (x: number, y: number, w: number, awning: string) =>
      box(x, y, w, 390 - y, c, { fill: 0.12, r: 4 }) + range(4).map((i) => `<path d="M${x + (i * w) / 4} ${y + 60} h${w / 4} v26 a${w / 8} ${w / 8} 0 0 1 ${-w / 4} 0Z" fill="${i % 2 ? INK : awning}"/>`).join("") +
      `<rect x="${x + 16}" y="${y + 128}" width="${w * 0.36}" height="${390 - y - 128}" fill="${awning}" fill-opacity=".6"/><rect x="${x + w * 0.55}" y="${y + 128}" width="${w * 0.33}" height="46" fill="${GOLD}" fill-opacity=".85"/>`;
    return dot(360, 70, 36, GOLD) + shop(16, 150, 134, "#e74c3c") + shop(164, 96, 140, c) + shop(318, 176, 126, "#22c55e") + path("M6 392 H454", INK, 4) + path("M40 432 H110 M190 432 H260 M340 432 H410", INK, 4);
  },
  // Listing cards orbiting a price tag.
  nervixspace: (c) => ring(MID, MID, 204, c, 0.35, 3) + ring(MID, MID, 134, c, 0.35, 3) +
    [[56, 74], [310, 50], [330, 300], [40, 306]].map(([x, y]) => box(x, y, 96, 84, c, { fill: 0.35 }) + line(x + 16, y + 52, x + 78, y + 52, INK, 0.8, 5) + line(x + 16, y + 66, x + 54, y + 66, INK, 0.5, 5) + dot(x + 26, y + 26, 10, INK)).join("") +
    `<path d="M160 230 L230 160 H300 V230 L230 300Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` + dot(272, 188, 11, "#0b0505"),
  // A magnifier over a story, verdict inside.
  fakereal: (c) => box(30, 40, 270, 340, INK, { fill: 0.05, stroke: 0.4, r: 14 }) + range(7).map((i) => line(58, 86 + i * 40, 58 + 120 + seeded(i) * 96, 86 + i * 40, i === 2 || i === 5 ? "#ef4444" : INK, i === 2 || i === 5 ? 0.9 : 0.4, 9)).join("") +
    dot(292, 250, 112, "#07140c") + ring(292, 250, 112, c, 1, 14) + path("M374 332 L436 400", c, 24) + tick(292, 254, 46, c, 18),
  // Liquidation heatmap with a price line.
  zmarty: (c) => range(80).map((i) => {
    const x = i % 10, y = Math.floor(i / 10);
    return `<rect x="${20 + x * 42}" y="${50 + y * 45}" width="38" height="41" rx="4" fill="${c}" fill-opacity="${round(0.08 + seeded(i + 5) ** 3 * 0.85)}"/>`;
  }).join("") + path("M20 330 L104 290 L146 312 L230 214 L272 246 L356 150 L440 118", INK, 7) + dot(440, 118, 14, INK),
  // A checklist of repositories.
  repoaudit: (c) => range(5).map((i) => {
    const y = 24 + i * 86;
    const ok = i !== 3;
    const color = ok ? c : GOLD;
    return box(20, y, 420, 68, color, { fill: 0.08, stroke: 0.6 }) + dot(62, y + 34, 21, color) + (ok ? tick(62, y + 35, 10, "#000000", 5) : path(`M62 ${y + 24} v12 M62 ${y + 45} v1`, "#000000", 6)) + line(106, y + 26, 210 + seeded(i) * 130, y + 26, INK, 0.75, 8) + line(106, y + 46, 180 + seeded(i + 7) * 70, y + 46, INK, 0.35, 6);
  }).join(""),
  // The phone, on the laptop.
  phoneexplorer: (c) => box(20, 80, 420, 270, INK, { fill: 0.05, stroke: 0.5, r: 18 }) + path("M2 384 H458", INK, 10) +
    `<rect x="164" y="38" width="150" height="292" rx="24" fill="#04161a" stroke="${c}" stroke-width="7"/>` + range(12).map((i) => `<rect x="${184 + (i % 3) * 40}" y="${84 + Math.floor(i / 3) * 44}" width="30" height="30" rx="8" fill="${i % 4 === 1 ? INK : c}" fill-opacity="${i % 4 === 1 ? 0.9 : 0.55}"/>`).join("") + line(214, 58, 264, 58, c, 1, 6) +
    `<path d="M292 268 l0 74 l20 -18 l14 32 l17 -8 l-14 -31 l26 -2Z" fill="${INK}" stroke="#000000" stroke-width="4"/>`,
  // A 12-hour clock and its grades.
  semeos: (c) => ring(MID, 200, 170, c, 1, 8) + range(12).map((i) => { const a = (i / 12) * Math.PI * 2; return line(MID + Math.cos(a) * 140, 200 + Math.sin(a) * 140, MID + Math.cos(a) * 156, 200 + Math.sin(a) * 156, INK, 0.8, 6); }).join("") +
    path("M230 200 V92 M230 200 L300 238", INK, 11) + dot(MID, 200, 14, c) + range(8).map((i) => dot(60 + i * 48, 424, 15, seeded(i + 3) > 0.4 ? "#22c55e" : "#ef4444")).join(""),
  // A camera frame with levels.
  streamstudio: (c) => path("M20 100 V40 H90 M370 40 H440 V100 M440 300 V360 H370 M90 360 H20 V300", INK, 8) + dot(MID, 200, 104, c, 0.18) + ring(MID, 200, 104, c, 1, 8) + dot(MID, 200, 54, c) + dot(404, 76, 12, "#ef4444") +
    range(21).map((i) => { const h = 12 + Math.abs(Math.sin(i * 0.8)) * 44; return `<rect x="${24 + i * 20}" y="${round(424 - h / 2)}" width="10" height="${round(h)}" rx="5" fill="${c}"/>`; }).join(""),
  // Scored daily cards.
  dailystock: (c) => range(3).map((i) => {
    const x = 20 + i * 62, y = 30 + i * 44;
    return `<rect x="${x}" y="${y}" width="296" height="290" rx="20" fill="#140a04" stroke="${i === 2 ? c : INK}" stroke-opacity="${i === 2 ? 1 : 0.35}" stroke-width="5"/>`;
  }).join("") + path("M170 310 L220 270 L262 292 L316 214 L352 236 L404 170", c, 9) + dot(404, 170, 13, c) + range(5).map((i) => dot(184 + i * 34, 366, 11, i < 4 ? GOLD : "#3f3f46")).join(""),
  // An ad playing before the meeting.
  adnow: (c) => box(20, 60, 420, 262, c, { fill: 0.12, stroke: 1, r: 20 }) + `<path d="M190 128 L296 191 L190 254Z" fill="${c}"/>` + line(20, 372, 440, 372, INK, 0.25, 12) + line(20, 372, 300, 372, c, 1, 12) + dot(300, 372, 17, INK) + range(5).map((i) => dot(130 + i * 50, 426, 13, INK, 0.45)).join(""),
  // A timeline climbing through six centuries.
  dexty: (c) => path("M20 400 C150 396 230 370 290 270 S400 70 440 40", c, 10) + range(7).map((i) => { const x = 20 + i * 70; const y = [400, 394, 372, 318, 226, 108, 40][i]; return line(x, y, x, 430, INK, 0.25, 3) + dot(x, y, i === 6 ? 20 : 14, i === 6 ? INK : c); }).join("") + path("M10 430 H450", INK, 5) +
    path("M70 130 C70 60 170 60 170 126 C170 176 120 172 120 222", GOLD, 18) + dot(120, 266, 13, GOLD),
  // A globe with a life on it.
  reality: (c) => dot(MID, MID, 190, c, 0.12) + ring(MID, MID, 190, c, 1, 6) + [60, 130].map((rx) => `<ellipse cx="230" cy="230" rx="${rx}" ry="190" fill="none" stroke="${c}" stroke-opacity=".55" stroke-width="4"/>`).join("") + [-95, 0, 95].map((dy) => { const w = Math.sqrt(190 ** 2 - dy ** 2); return line(MID - w, MID + dy, MID + w, MID + dy, c, 0.55, 4); }).join("") +
    `<path d="M290 236 C244 180 236 158 236 138 a54 54 0 0 1 108 0 C344 158 336 180 290 236Z" fill="${GOLD}"/>` + dot(290, 138, 20, "#000000"),
  // Three cards face down, one turning.
  preflop: (c) => [[-14, 34, 128], [0, 158, 92], [14, 284, 128]].map(([turn, x, y], i) => `<g transform="rotate(${turn} ${x + 72} ${y + 104})"><rect x="${x}" y="${y}" width="144" height="208" rx="16" fill="${i === 1 ? INK : "#06140b"}" stroke="${c}" stroke-width="6"/>${i === 1 ? `<path transform="translate(${x + 72} ${y + 104}) scale(1.5)" d="M0 -34 C22 -8 34 2 34 16 C34 32 12 36 4 22 L10 38 L-10 38 L-4 22 C-12 36 -34 32 -34 16 C-34 2 -22 -8 0 -34Z" fill="#000000"/>` : range(12).map((k) => dot(x + 36 + (k % 3) * 36, y + 40 + Math.floor(k / 3) * 43, 8, c, 0.7)).join("")}</g>`).join("") + range(9).map((i) => line(70 + i * 40, 420, 70 + i * 40, 420 - seeded(i + 1) * 40 - 8, c, 0.8, 14)).join(""),
  // Players around an oval table.
  openplayers: (c) => `<ellipse cx="230" cy="230" rx="176" ry="122" fill="#0c3b22" stroke="${c}" stroke-width="14"/><ellipse cx="230" cy="230" rx="140" ry="88" fill="none" stroke="${INK}" stroke-opacity=".3" stroke-width="3"/>` +
    range(9).map((i) => { const a = Math.PI / 2 + (i / 9) * Math.PI * 2; const x = MID + Math.cos(a) * 208, y = MID + Math.sin(a) * 166; return dot(x, y, 26, "#0b0505") + dot(x, y, 21, i === 0 ? GOLD : INK, i === 0 ? 1 : 0.85); }).join("") +
    range(5).map((i) => `<rect x="${137 + i * 38}" y="204" width="32" height="46" rx="5" fill="${INK}"/>` + dot(153 + i * 38, 227, 7, i % 2 ? "#111111" : c)).join(""),
  // A solved puzzle board.
  shikaku: (c) => [[0, 0, 2, 3], [2, 0, 3, 1], [2, 1, 1, 2], [3, 1, 2, 2], [0, 3, 3, 1], [3, 3, 1, 2], [4, 3, 1, 2], [0, 4, 3, 1]].map(([x, y, w, h], i) => box(30 + x * 80 + 5, 30 + y * 80 + 5, w * 80 - 10, h * 80 - 10, i % 3 === 0 ? c : i % 3 === 1 ? "#38bdf8" : GOLD, { fill: 0.24, stroke: 1, r: 10 }) + range(w * h).map((k) => dot(30 + x * 80 + 40 + (k % w) * 80, 30 + y * 80 + 40 + Math.floor(k / w) * 80, k === 0 ? 13 : 5, INK, k === 0 ? 1 : 0.45)).join("")).join(""),
  // A collectible card behind a lock.
  worldcup26: (c) => range(3).map((i) => `<rect x="${70 + i * 34}" y="${26 + i * 12}" width="230" height="350" rx="22" transform="rotate(${(i - 1) * 7} 230 230)" fill="#07140c" stroke="${i === 2 ? GOLD : c}" stroke-width="6"/>`).join("") +
    `<g transform="rotate(7 230 230)"><polygon points="${range(10).map((i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5; const r = i % 2 ? 32 : 76; return `${round(253 + Math.cos(a) * r)},${round(180 + Math.sin(a) * r)}`; }).join(" ")}" fill="${GOLD}"/>${line(188, 300, 318, 300, INK, 0.8, 9)}${line(212, 330, 294, 330, INK, 0.4, 7)}</g>`,
  // A football.
  youtube: (c) => {
    const inner = range(5).map((i) => onCircle(i, 5, 66));
    const rim = range(5).map((i) => onCircle(i, 5, 186));
    return `<clipPath id="ball"><circle cx="230" cy="230" r="196"/></clipPath><g clip-path="url(#ball)">` + dot(MID, MID, 196, INK) + `<polygon points="${inner.map((p) => `${p.x},${p.y}`).join(" ")}" fill="${c}"/>` + inner.map((p, i) => line(p.x, p.y, MID + (rim[i].x - MID) * 0.68, MID + (rim[i].y - MID) * 0.68, "#111111", 1, 7)).join("") +
      rim.map((p) => `<polygon points="${range(5).map((k) => { const a = Math.atan2(MID - p.y, MID - p.x) + (k * Math.PI * 2) / 5; return `${round(p.x + Math.cos(a) * 60)},${round(p.y + Math.sin(a) * 60)}`; }).join(" ")}" fill="#111111"/>`).join("") + "</g>" + ring(MID, MID, 196, c, 1, 8);
  },
  danslabvideo: (c) => film(c, []),
};

export const hasProductArt = (id: string) => Object.hasOwn(PRODUCT_ART, id);

export function productArt(id: string, color: string): string {
  return hasProductArt(id) ? PRODUCT_ART[id](color) : mark(id, color);
}

export const PAGE_ART = { fleet, tiers, benches, meeting, chip, chapters, town, candles, film, merges, lights, letter, shelf, bill, kept } as const satisfies Record<string, Art>;
export type PageArt = keyof typeof PAGE_ART;

export function artDataUri(inner: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">${inner}</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}
