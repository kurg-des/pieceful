import { useEffect, useState } from "react";
import PuzzlePage, { type Puzzle } from "./PuzzlePage";
import PencilArrow from "./PencilArrow";
import { nature, animals, people } from "./artworks";

// Previews are hosted with the site (public/art) so the wall loads fast and never waits on a museum server.
const asset = (path: string) => import.meta.env.BASE_URL + path;


const PER_PAGE = 6;
const LAYOUTS: Record<number, number[][][]> = {
  1: [[[12]]],
  2: [[[7, 5]], [[5, 7]]],
  3: [[[5, 3, 4]], [[4, 5, 3]]],
  4: [[[7, 5], [4, 8]], [[4, 4, 4], [12]]],
  5: [[[4, 4, 4], [6, 6]], [[7, 5], [3, 5, 4]]],
  6: [
    [[5, 3, 4], [4, 5, 3]],
    [[7, 5], [3, 3, 3, 3]],
    [[3, 3, 3, 3], [5, 7]],
    [[4, 4, 4], [3, 5, 4]],
  ],
};
const categories = [
  { name: "All works", items: [...nature, ...animals, ...people] },
  { name: "Nature", items: nature },
  { name: "Animals", items: animals },
  { name: "People", items: people },
];

function Arrow() {
  return <svg aria-hidden="true" viewBox="0 0 20 20" className="icon"><path d="M4 10h11M11 5.5 15.5 10 11 14.5" /></svg>;
}
function Sun() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="icon"><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></svg>;
}
function Moon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="icon"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>;
}

export default function App() {
  const [open, setOpen] = useState<Puzzle | null>(null);
  const [playing, setPlaying] = useState<Puzzle | null>(null);
  const [category, setCategory] = useState(categories[1].name);
  const [page, setPage] = useState(0);
  const active = categories.find((c) => c.name === category)!;
  const pages = Math.ceil(active.items.length / PER_PAGE);
  // Always fill the wall: short last pages wrap around to the start of the category.
  const n = Math.min(PER_PAGE, active.items.length);
  const visible = Array.from({ length: n }, (_, k) => active.items[(page * PER_PAGE + k) % active.items.length]);
  // Varied two-row compositions on a 12-column grid; each row always fills the wall width.
  const options = LAYOUTS[n];
  const spans = options[(categories.indexOf(active) + page) % options.length].flat();
  const spanOf = (i: number) => spans[i];
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    (localStorage.getItem("theme") as "light" | "dark") ||
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [playing]);

  const themeSwitch = (
    <div className="theme-switch" role="group" aria-label="Colour theme">
          <button type="button" aria-label="Light theme" aria-pressed={theme === "light"} onClick={() => setTheme("light")}><Sun /></button>
          <button type="button" aria-label="Dark theme" aria-pressed={theme === "dark"} onClick={() => setTheme("dark")}><Moon /></button>
        </div>
  );

  if (playing) {
    // Play through the selected category first, then continue into the following categories.
    const start = categories.indexOf(active);
    const seen = new Set<string>();
    const queue = [...categories.slice(start), ...categories.slice(0, start)]
      .flatMap((c) => c.items)
      .filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)));
    const at = queue.findIndex((p) => p.id === playing.id);
    const next = at < queue.length - 1 ? queue[at + 1] : null;
    return (
      <PuzzlePage
        puzzle={playing}
        src={playing.image}
        fallback={asset(playing.thumb)}
        onBack={() => setPlaying(null)}
        onNext={next ? () => setPlaying(next) : undefined}
        themeSwitch={themeSwitch}
      />
    );
  }

  return (
    <div className="page">
      <header className="top">
        <a href={import.meta.env.BASE_URL} className="logo" aria-label="pieceful — home"><span className="logo-mark" aria-hidden="true" /></a>
        {themeSwitch}
      </header>

      <p className="intro">
        Great paintings from the world's museums, turned into puzzles you can savour. Take your time with every brushstroke.
      </p>

      <section className="gallery">
        <nav className="spines" aria-label="Categories">
          {categories.map((c) => (
            <button
              type="button"
              key={c.name}
              className={c.name === category ? "spine active" : "spine"}
              aria-pressed={c.name === category}
              onClick={() => { setCategory(c.name); setPage(0); }}
            >
              <img src={asset(c.items[0].small)} alt="" loading="lazy" />
              <span className="spine-label">
                <svg aria-hidden="true" viewBox="0 0 20 20" className="icon"><path d="M10 4v11m-4.5-4.5L10 15l4.5-4.5" /></svg>
                {c.name}
                <span className="spine-count">{c.items.length}</span>
              </span>
            </button>
          ))}
        </nav>

        <div className="wall">
          <svg className="wall-sketch" viewBox="0 0 1000 640" preserveAspectRatio="none" aria-hidden="true">
            <g filter="url(#wall-pencil)">
              <path d="M 22 4 C 300 2, 700 3, 1010 1" />
              <path d="M 22 4 C 26 220, 18 420, 24 636" />
              <path d="M 24 636 C 300 638, 700 635, 1010 638" />
              <path d="M 0 0 L 22 4 M 0 640 L 24 636" />
              <path className="faint" d="M 22 4 C 40 9, 46 16, 48 24 C 52 240, 46 430, 52 614 L 24 636" />
            </g>
            <defs>
              <filter id="wall-pencil"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="3" /><feDisplacementMap in="SourceGraphic" scale="3" /></filter>
            </defs>
          </svg>

          <div className="wall-head">
            <h2>{category}</h2>
          </div>

          <div className="wall-grid" key={`${category}-${page}`} style={n <= 3 ? { gridTemplateRows: "minmax(0, 1fr)" } : undefined}>
            {visible.map((p, i) => (
              <button type="button" key={`${p.id}-${i}`} className="wall-tile" onClick={() => setPlaying(p)} style={{ animationDelay: `${i * 50}ms`, gridColumn: `span ${spanOf(i)}` }}>
                <img src={asset(p.thumb)} alt={`${p.title} by ${p.artist}`} loading="lazy" />
                <span className="wall-caption"><strong>{p.title}</strong><span>{p.artist} · {p.museum}</span></span>
              </button>
            ))}
          </div>

        </div>

        {pages > 1 && (
          <div className="dots" aria-label="Pages">
            <button type="button" className="pencil-arrow" aria-label="Previous paintings" disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
              <PencilArrow flip />
            </button>
            <button type="button" className="pencil-arrow" aria-label="Next paintings" disabled={page === pages - 1} onClick={() => setPage((p) => Math.min(pages - 1, p + 1))}>
              <PencilArrow />
            </button>
          </div>
        )}
      </section>

      <footer className="foot">
        <span>pieceful</span>
        <span>Artwork courtesy of the museums credited on each painting</span>
      </footer>

      {open && (
        <div className="overlay" onMouseDown={() => setOpen(null)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" onMouseDown={(e) => e.stopPropagation()}>
            <img className="sheet-art" src={open.image} alt={open.title} />
            <div className="sheet-body">
              <p className="kicker">{open.artist}</p>
              <h2 id="sheet-title">{open.title}</h2>
              <p className="sheet-artist">Courtesy of {open.museum}</p>
              <button type="button" className="cta wide" onClick={() => { setPlaying(open); setOpen(null); }}>Start puzzle <Arrow /></button>
              <button type="button" className="ghost" onClick={() => setOpen(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
