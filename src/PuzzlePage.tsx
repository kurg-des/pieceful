import PencilArrow from "./PencilArrow";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

export type Puzzle = { id: string; title: string; source: string; style: string; artist?: string };

const MUSEUM_URLS: Record<string, string> = {
  "Europeana": "https://www.europeana.eu",
  "Cleveland Museum of Art": "https://www.clevelandart.org",
  "Art Institute of Chicago": "https://www.artic.edu",
  "Birmingham Museums Trust": "https://www.birminghammuseums.org.uk",
  "Te Papa Tongarewa": "https://www.tepapa.govt.nz",
  "National Gallery of Art": "https://www.nga.gov",
  "The Metropolitan Museum of Art": "https://www.metmuseum.org",
  "The New York Public Library": "https://digitalcollections.nypl.org",
  "Boston Public Library": "https://www.bpl.org",
  "McGill Library": "https://www.mcgill.ca/library",
  "The Walters Art Museum": "https://art.thewalters.org",
  "Smithsonian": "https://www.si.edu",
  "National Historical Museum of Sweden": "https://historiska.se",
};

const BOARD_W = 1280;
const BOARD_H = 760;
const MAX_W = 720;
const MAX_H = 540;

// Frame geometry follows the painting's real proportions (portrait or landscape).
type Geo = { w: number; h: number; tx: number; ty: number; portrait: boolean };
function makeGeo(ratio: number): Geo {
  const w = ratio >= MAX_W / MAX_H ? MAX_W : Math.round(MAX_H * ratio);
  const h = ratio >= MAX_W / MAX_H ? Math.round(MAX_W / ratio) : MAX_H;
  return { w, h, tx: (BOARD_W - w) / 2, ty: (BOARD_H - h) / 2, portrait: ratio < 1 };
}
const gridFor = (level: Level, g: Geo) => {
  const { cols, rows } = LEVELS[level];
  return g.portrait ? { cols: rows, rows: cols } : { cols, rows };
};
const SNAP = 22;

const LEVELS = {
  easy: { label: "Easy · 12 pieces", cols: 4, rows: 3 },
  medium: { label: "Medium · 24 pieces", cols: 6, rows: 4 },
  hard: { label: "Hard · 48 pieces", cols: 8, rows: 6 },
};
type Level = keyof typeof LEVELS;

type Piece = { r: number; c: number; g: number; x: number; y: number; z: number; placed: boolean; edges: [number, number, number, number] };

// Tab outline as (along-edge, outward) fractions.
const TAB: [number, number][][] = [
  [[0.36, 0]],
  [[0.42, 0], [0.4, 0.1], [0.38, 0.16]],
  [[0.35, 0.24], [0.42, 0.28], [0.5, 0.28]],
  [[0.58, 0.28], [0.65, 0.24], [0.62, 0.16]],
  [[0.6, 0.1], [0.58, 0], [0.64, 0]],
  [[1, 0]],
];

function edgePath(sx: number, sy: number, dx: number, dy: number, nx: number, ny: number, len: number, s: number, d: number) {
  const p = ([t, o]: [number, number]) => `${(sx + dx * t * len + nx * o * s * d).toFixed(1)} ${(sy + dy * t * len + ny * o * s * d).toFixed(1)}`;
  if (d === 0) return `L ${p([1, 0])}`;
  return TAB.map((seg) => (seg.length === 1 ? `L ${p(seg[0])}` : `C ${seg.map(p).join(" ")}`)).join(" ");
}

function piecePath(w: number, h: number, pad: number, [t, r, b, l]: Piece["edges"]) {
  const s = Math.min(w, h);
  return [
    `M ${pad} ${pad}`,
    edgePath(pad, pad, 1, 0, 0, -1, w, s, t),
    edgePath(pad + w, pad, 0, 1, 1, 0, h, s, r),
    edgePath(pad + w, pad + h, -1, 0, 0, 1, w, s, b),
    edgePath(pad, pad + h, 0, -1, -1, 0, h, s, l),
    "Z",
  ].join(" ");
}

function scatterSpot(g: Geo, pw: number, ph: number, i: number, total: number, tidy: boolean) {
  const left = i % 2 === 0;
  const xMin = left ? 24 : g.tx + g.w + 36;
  const xMax = left ? g.tx - 36 - pw : BOARD_W - 24 - pw;
  if (tidy) {
    const perSide = Math.ceil(total / 2);
    const k = Math.floor(i / 2);
    const cols = Math.max(1, Math.floor((xMax - xMin + pw) / (pw * 0.85)));
    const rowsNeeded = Math.ceil(perSide / cols);
    const gapY = Math.min(ph * 1.1, (BOARD_H - 48 - ph) / Math.max(1, rowsNeeded - 1));
    return { x: xMin + (k % cols) * pw * 0.85, y: 24 + Math.floor(k / cols) * gapY };
  }
  return { x: xMin + Math.random() * Math.max(0, xMax - xMin), y: 24 + Math.random() * (BOARD_H - 48 - ph) };
}

function makePieces(level: Level, g: Geo): Piece[] {
  const { cols, rows } = gridFor(level, g);
  const pw = g.w / cols;
  const ph = g.h / rows;
  const rnd = () => (Math.random() > 0.5 ? 1 : -1);
  const hE = Array.from({ length: rows + 1 }, (_, r) => Array.from({ length: cols }, () => (r === 0 || r === rows ? 0 : rnd())));
  const vE = Array.from({ length: rows }, () => Array.from({ length: cols + 1 }, (_, c) => (c === 0 || c === cols ? 0 : rnd())));
  const list: Piece[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) list.push({ r, c, g: r * cols + c, x: 0, y: 0, z: 0, placed: false, edges: [-hE[r][c], vE[r][c + 1], hE[r + 1][c], -vE[r][c]] });
  const order = list.map((_, i) => i).sort(() => Math.random() - 0.5);
  order.forEach((idx, i) => Object.assign(list[idx], scatterSpot(g, pw, ph, i, list.length, false), { z: i + 1 }));
  return list;
}


// Hand-drawn gallery room in perspective, like the reference sketch.
function GalleryRoom({ g }: { g: Geo }) {
  const W = BOARD_W, H = BOARD_H;
  const L = 96, R = W - 96, T = 64, B = H - 60; // back wall
  return (
    <svg className="room" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <defs>
        <filter id="pencil" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" />
        </filter>
      </defs>
      <g filter="url(#pencil)" className="room-lines">
        {/* back wall */}
        <path d={`M ${L} ${T} C ${W * 0.35} ${T - 3}, ${W * 0.65} ${T + 2}, ${R} ${T - 1}`} />
        <path d={`M ${R} ${T - 1} C ${R + 3} ${H * 0.35}, ${R - 2} ${H * 0.65}, ${R + 1} ${B}`} />
        <path d={`M ${R + 1} ${B} C ${W * 0.65} ${B + 2}, ${W * 0.35} ${B - 2}, ${L + 2} ${B + 1}`} />
        <path d={`M ${L + 2} ${B + 1} C ${L - 2} ${H * 0.65}, ${L + 3} ${H * 0.35}, ${L} ${T}`} />
        {/* ceiling corners */}
        <path d={`M ${L} ${T} C ${L - 30} ${T - 20}, -10 ${-6}, -40 ${-30}`} />
        <path d={`M ${R} ${T - 1} C ${R + 30} ${T - 22}, ${W + 10} ${-8}, ${W + 40} ${-30}`} />
        {/* floor corners */}
        <path d={`M ${L + 2} ${B + 1} C ${L - 28} ${B + 22}, -10 ${H + 6}, -40 ${H + 30}`} />
        <path d={`M ${R + 1} ${B} C ${R + 30} ${B + 20}, ${W + 10} ${H + 8}, ${W + 40} ${H + 30}`} />
        {/* side walls curving into ceiling and floor */}
        <path className="faint" d={`M -10 ${T * 0.2} C ${L * 0.4} ${T * 0.5}, ${L * 0.7} ${T + 30}, ${L * 0.62} ${H * 0.5} S ${L * 0.4} ${B - 10}, -10 ${H - 10}`} />
        <path className="faint" d={`M ${W + 10} ${T * 0.2} C ${W - L * 0.4} ${T * 0.5}, ${W - L * 0.7} ${T + 30}, ${W - L * 0.62} ${H * 0.5} S ${W - L * 0.4} ${B - 10}, ${W + 10} ${H - 10}`} />
        {/* skirting line along the floor */}
        <path className="faint" d={`M ${L + 6} ${B - 10} C ${W * 0.4} ${B - 12}, ${W * 0.6} ${B - 9}, ${R - 4} ${B - 11}`} />
        {/* gallery spotlight cone above the artwork */}
        <path className="faint" d={`M ${W / 2 - 14} ${T + 2} l -6 10 h 40 l -6 -10`} />
        <path className="hatch" d={`M ${W / 2 - 18} ${T + 14} L ${g.tx + 40} ${g.ty - 6} M ${W / 2 + 18} ${T + 14} L ${g.tx + g.w - 40} ${g.ty - 6}`} />
      </g>
      {/* little label plaque under the frame */}
      <g filter="url(#pencil)" className="room-lines">
        <rect x={g.tx + g.w + 20} y={g.ty + g.h - 46} width="70" height="40" rx="2" className="faint" />
        <path className="hatch" d={`M ${g.tx + g.w + 28} ${g.ty + g.h - 34} h 50 M ${g.tx + g.w + 28} ${g.ty + g.h - 24} h 36 M ${g.tx + g.w + 28} ${g.ty + g.h - 15} h 44`} />
      </g>
    </svg>
  );
}


const I = {
  back: <path d="M15 10H5m4.5-4.5L5 10l4.5 4.5" />,
  eye: <><path d="M1.8 10S5 4.5 10 4.5 18.2 10 18.2 10 15 15.5 10 15.5 1.8 10 1.8 10Z" /><circle cx="10" cy="10" r="2.5" /></>,
  grid: <><rect x="3" y="3" width="5.5" height="5.5" rx="1.2" /><rect x="11.5" y="3" width="5.5" height="5.5" rx="1.2" /><rect x="3" y="11.5" width="5.5" height="5.5" rx="1.2" /><rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1.2" /></>,
  edges: <path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4" />,
  shuffle: <path d="M3 6h3c4 0 4 8 8 8h3m0 0-2.5-2.5M17 14l-2.5 2.5M3 14h3c1.2 0 2-.7 2.7-1.6M17 6h-3c-1.2 0-2 .7-2.7 1.6M17 6l-2.5-2.5M17 6l-2.5 2.5" />,
  play: <path d="m7 5 8 5-8 5V5Z" />,
  chevron: <path d="m6 8 4 4 4-4" />,
  pieces: <path d="M4 4h4.5a1.8 1.8 0 1 0 3 0H16v4.5a1.8 1.8 0 1 1 0 3V16h-4.5a1.8 1.8 0 1 0-3 0H4v-4.5a1.8 1.8 0 1 1 0-3V4Z" />,
};
const Ico = ({ d }: { d: ReactNode }) => <svg aria-hidden="true" viewBox="0 0 20 20" className="icon">{d}</svg>;

export default function PuzzlePage({ puzzle, src, onBack, onNext, themeSwitch }: { puzzle: Puzzle; src: string; onBack: () => void; onNext?: () => void; themeSwitch: ReactNode }) {
  const [level, setLevel] = useState<Level>("medium");
  const [geo, setGeo] = useState<Geo | null>(null);
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [preview, setPreview] = useState(false);
  const [edgesOnly, setEdgesOnly] = useState(false);
  const [menu, setMenu] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [scale, setScale] = useState(1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ g: number; x: number; y: number } | null>(null);
  const [dragG, setDragG] = useState<number | null>(null);
  const [flash, setFlash] = useState<Set<number>>(new Set());
  const zTop = useRef(1000);

  const g = geo ?? makeGeo(MAX_W / MAX_H);
  const { cols, rows } = gridFor(level, g);
  const pw = g.w / cols;
  const ph = g.h / rows;
  const pad = Math.min(pw, ph) * 0.3;
  const placed = pieces.filter((p) => p.placed).length;
  const done = pieces.length > 0 && placed === pieces.length;

  const paths = useMemo(() => pieces.map((p) => piecePath(pw, ph, pad, p.edges)), [pieces.length, level]); // eslint-disable-line

  useEffect(() => {
    // Fit the board inside the space left in the viewport (width and height).
    const el = shellRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      setScale(Math.max(0.2, Math.min(width / BOARD_W, height / BOARD_H)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setConfirmRestart(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Measure each painting so the frame and pieces match its true shape.
  // Difficulty / preview / edges carry over between puzzles; pieces reset.
  useEffect(() => {
    let alive = true;
    setGeo(null);
    const im = new Image();
    im.onload = () => {
      if (!alive) return;
      const next = makeGeo(im.naturalWidth / im.naturalHeight || MAX_W / MAX_H);
      setGeo(next);
      setPieces(makePieces(level, next));
      setConfirmRestart(false);
    };
    im.onerror = im.onload as () => void;
    im.src = src;
    return () => { alive = false; };
  }, [src]); // eslint-disable-line

  const restart = (l: Level) => {
    setLevel(l);
    setPieces(makePieces(l, g));
    setConfirmRestart(false);
  };

  const arrange = () =>
    setPieces((ps) => {
      let k = 0;
      const loose = ps.filter((p) => !p.placed).length;
      return ps.map((p) => (p.placed ? p : { ...p, g: p.r * cols + p.c, ...scatterSpot(g, pw, ph, k++, loose, true) }));
    });

  const toPoint = (e: React.PointerEvent) => {
    const rect = wrapRef.current!.getBoundingClientRect();
    return { x: (e.clientX - rect.left) / scale, y: (e.clientY - rect.top) / scale };
  };

  const onDown = (e: React.PointerEvent, i: number) => {
    if (pieces[i].placed) return;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    const g = pieces[i].g;
    drag.current = { g, ...toPoint(e) };
    setDragG(g);
    const z = ++zTop.current;
    setPieces((ps) => ps.map((p) => (p.g === g ? { ...p, z } : p)));
  };

  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const pt = toPoint(e);
    const dx = pt.x - d.x;
    const dy = pt.y - d.y;
    d.x = pt.x;
    d.y = pt.y;
    setPieces((ps) => ps.map((p) => (p.g === d.g ? { ...p, x: p.x + dx, y: p.y + dy } : p)));
  };

  const onUp = useCallback(() => {
    const d = drag.current;
    drag.current = null;
    setDragG(null);
    if (!d) return;
    setPieces((prev) => {
      const ps = prev.map((p) => ({ ...p }));
      const members = ps.filter((p) => p.g === d.g);
      const shift = (ox: number, oy: number) => members.forEach((m) => { m.x += ox; m.y += oy; });
      let snapped = false;

      // 1. Group lands on its spot in the frame.
      const onTarget = members.find((m) => Math.hypot(m.x - (g.tx + m.c * pw), m.y - (g.ty + m.r * ph)) < SNAP);
      if (onTarget) {
        members.forEach((m) => Object.assign(m, { x: g.tx + m.c * pw, y: g.ty + m.r * ph, placed: true, z: 1 }));
        snapped = true;
      } else {
        // 2. Group meets a matching neighbour piece: lock them together.
        outer: for (const m of members)
          for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
            const r = m.r + dr, c = m.c + dc;
            if (r < 0 || c < 0 || r >= rows || c >= cols) continue;
            const n = ps[r * cols + c];
            if (n.g === d.g) continue;
            const ox = n.x - dc * pw - m.x;
            const oy = n.y - dr * ph - m.y;
            if (Math.hypot(ox, oy) < SNAP) {
              shift(ox, oy);
              if (n.placed) members.forEach((k) => Object.assign(k, { placed: true, z: 1 }));
              else {
                const z = Math.max(...ps.filter((k) => k.g === n.g).map((k) => k.z));
                members.forEach((k) => Object.assign(k, { g: n.g, z }));
              }
              snapped = true;
              break outer;
            }
          }
      }
      if (snapped) {
        const ids = new Set(members.map((m) => m.r * cols + m.c));
        setFlash(ids);
        setTimeout(() => setFlash(new Set()), 450);
      }
      return ps;
    });
  }, [pw, ph, rows, cols]);

  const isEdge = (p: Piece) => p.r === 0 || p.c === 0 || p.r === rows - 1 || p.c === cols - 1;

  return (
    <div className="play">
      <header className="play-top">
        <div className="play-title">
          <button type="button" className="back" onClick={onBack} aria-label="Back to collection"><Ico d={I.back} /></button>
          <span className="play-name">
            <span className="play-title-row">
              <strong>{puzzle.title}</strong>
              {MUSEUM_URLS[puzzle.source] && (
                <a className="museum-link" href={MUSEUM_URLS[puzzle.source]} target="_blank" rel="noopener noreferrer" aria-label={`View ${puzzle.title} at ${puzzle.source}`} title={`View at ${puzzle.source}`}>
                  <svg aria-hidden="true" viewBox="0 0 20 20" className="icon"><path d="M8.5 11.5a3 3 0 0 0 4.2 0l2.6-2.6a3 3 0 0 0-4.2-4.2l-1 1M11.5 8.5a3 3 0 0 0-4.2 0l-2.6 2.6a3 3 0 0 0 4.2 4.2l1-1" /></svg>
                </a>
              )}
            </span>
            <span>{puzzle.artist ?? "Unknown artist"} · {puzzle.source}</span>
          </span>
        </div>
        {themeSwitch}
      </header>

      <div className="toolbar">
        <div className="menu-wrap">
          <button type="button" className="tool icon-only" aria-label="Difficulty" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
            <Ico d={I.pieces} />
            <span className="tool-count">{pieces.length}</span>
            {!menu && <span className="tip">Difficulty</span>}
          </button>
          {menu && (
            <div className="menu" role="menu">
              {(Object.keys(LEVELS) as Level[]).map((k) => (
                <button type="button" role="menuitemradio" aria-checked={k === level} key={k} onClick={() => { restart(k); setMenu(false); }}>
                  {LEVELS[k].label}
                </button>
              ))}
            </div>
          )}
        </div>
        <button type="button" className="tool icon-only" aria-label="Preview" aria-pressed={preview} onClick={() => setPreview((v) => !v)}><Ico d={I.eye} /><span className="tip">Preview</span></button>
        <button type="button" className="tool icon-only" aria-label="Arrange" onClick={arrange}><Ico d={I.grid} /><span className="tip">Arrange</span></button>
        <button type="button" className="tool icon-only" aria-label="Edges" aria-pressed={edgesOnly} onClick={() => setEdgesOnly((v) => !v)}><Ico d={I.edges} /><span className="tip">Edges</span></button>
        <button type="button" className="tool icon-only" aria-label="Restart" onClick={() => setConfirmRestart(true)}><Ico d={I.shuffle} /><span className="tip">Restart</span></button>
        <div className="toolbar-end">
          <span className="progress"><span className="bar"><span style={{ width: `${pieces.length ? (placed / pieces.length) * 100 : 0}%` }} /></span>{placed}/{pieces.length}</span>
        </div>
      </div>

      <div className="board-shell" ref={shellRef}>
        <div ref={wrapRef} className="board" style={{ width: BOARD_W * scale, height: BOARD_H * scale }} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          <div className="board-inner" style={{ width: BOARD_W, height: BOARD_H, transform: `scale(${scale})` }}>
            <div className="slide-in" key={puzzle.id}>
            <GalleryRoom g={g} />
            <div className={geo ? "target" : "target loading"} style={{ left: g.tx, top: g.ty, width: g.w, height: g.h }}>
              <img src={src} alt="" className={preview ? "ghost-img on" : "ghost-img"} draggable={false} />
            </div>
            {pieces.map((p, i) => {
              const hidden = edgesOnly && !p.placed && !isEdge(p);
              return (
                <svg key={`${level}-${i}`} className={`piece${p.placed ? " placed" : ""}${hidden ? " hidden" : ""}${flash.has(i) ? " snap" : ""}`} width={pw + pad * 2} height={ph + pad * 2}
                  style={{ left: p.x - pad, top: p.y - pad, zIndex: p.z, transition: dragG === p.g ? "none" : undefined }}>
                  <defs><clipPath id={`clip-${level}-${i}`}><path d={paths[i]} /></clipPath></defs>
                  <g clipPath={`url(#clip-${level}-${i})`} className="piece-hit" onPointerDown={(e) => onDown(e, i)}>
                    <image href={src} x={pad - p.c * pw} y={pad - p.r * ph} width={g.w} height={g.h} preserveAspectRatio="xMidYMid slice" />
                  </g>
                  <path d={paths[i]} className="piece-outline" />
                </svg>
              );
            })}
            </div>
          </div>
        </div>
      </div>

      <div className={done && onNext ? "finish-bar on" : "finish-bar"} aria-hidden={!(done && onNext)}>
        <button type="button" className="next-puzzle" onClick={onNext} tabIndex={done && onNext ? 0 : -1}>
          <span>Next puzzle</span>
          <PencilArrow />
        </button>
      </div>

      {confirmRestart && (
        <div className="confirm-backdrop" onMouseDown={() => setConfirmRestart(false)}>
          <div className="confirm" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" onMouseDown={(e) => e.stopPropagation()}>
            <h3 id="confirm-title">Start over?</h3>
            <p>Your placed pieces will be shuffled back onto the wall.</p>
            <div className="confirm-actions">
              <button type="button" className="ghost" onClick={() => setConfirmRestart(false)} autoFocus>Cancel</button>
              <button type="button" className="cta" onClick={() => restart(level)}>Restart</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
