import { useEffect, useState } from "react";
import PuzzlePage, { type Puzzle } from "./PuzzlePage";
import PencilArrow from "./PencilArrow";


const img = (id: string, w = 1080) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const featured: Puzzle = { id: "1745245423826-fe925c119ea3", title: "Landscape with Ancient Ruins", source: "Europeana", style: "Classical" };

const puzzles: Puzzle[] = [
  featured,
  { id: "1578926375605-eaf7559b1458", title: "Boating on the River", source: "Birmingham Museums Trust", style: "Romantic" },
  { id: "1685391722227-df9eec0583ec", title: "Mountain Lake", source: "Cleveland Museum of Art", style: "Landscape" },
  { id: "1705599774385-3e1dbc2cb887", title: "The Distant Peak", source: "Art Institute of Chicago", style: "Landscape" },
  { id: "1685391843133-0af0d533552a", title: "Pastoral with Cattle", source: "Cleveland Museum of Art", style: "Pastoral" },
  { id: "1685391723465-7a4434823b2f", title: "River Valley", source: "Cleveland Museum of Art", style: "Landscape" },
  { id: "1700407413528-5814c40b3ad6", title: "The Wooded Path", source: "Europeana", style: "Dutch Golden Age" },
  { id: "1683143726190-e78db2954407", title: "Hazy Hills", source: "Te Papa Tongarewa", style: "Tonalist" },
  { id: "1689191416567-a6db4a507eb7", title: "Along the Country Road", source: "Art Institute of Chicago", style: "Genre" },
  { id: "1745956408204-2245e006e213", title: "Ruins and Distant Castle", source: "Europeana", style: "Classical" },
  { id: "1700407415938-1bd94202d99c", title: "Travellers in the Mountains", source: "Europeana", style: "Baroque" },
  { id: "1753287532432-ba2ec4b449cd", title: "Tranquil River", source: "Europeana", style: "Pastoral" },
  { id: "1742672889311-9ee1d2e24208", title: "Castle on the Hill", source: "Europeana", style: "Romantic" },
];

const animals: Puzzle[] = [
  { id: "1582562124811-c09040d0a901", title: "Cat and Kittens on a Rug", source: "Europeana", style: "Animal" },
  { id: "1742646895349-93c71c08e693", title: "Two Jays with Berries", source: "Europeana", style: "Animal" },
  { id: "1752306639740-2345c5442f4f", title: "Resting Lioness", source: "Europeana", style: "Animal" },
  { id: "1746106585935-438759234929", title: "Rearing White Horse", source: "Europeana", style: "Animal" },
  { id: "1736184722210-29159428d354", title: "Sleeping Tabby", source: "Art Institute of Chicago", style: "Animal" },
  { id: "1728848447968-859176aed3bd", title: "Deer by the Forest Stream", source: "The New York Public Library", style: "Animal" },
  { id: "1735827944545-b4316477f27d", title: "Swans on the Water", source: "Cleveland Museum of Art", style: "Animal" },
  { id: "1783766400308-b44d2749f46c", title: "The Great Hunt", source: "The Metropolitan Museum of Art", style: "Animal" },
  { id: "1753289595462-a58707bc6b7b", title: "Woodland Birds", source: "Europeana", style: "Animal" },
  { id: "1750923310512-fbb44f904b96", title: "Mother Duck and Ducklings", source: "Europeana", style: "Animal" },
  { id: "1739387137544-1fcd7c4ab501", title: "Porcupines on a Branch", source: "The New York Public Library", style: "Animal" },
  { id: "1745245423317-cc79ef2a911b", title: "Cows at the Forest Stream", source: "Europeana", style: "Animal" },
  { id: "1749756431208-f9950935511e", title: "Boar and Hounds", source: "Europeana", style: "Animal" },
  { id: "1719498482206-661df940253d", title: "Animals in a Mughal Garden", source: "Cleveland Museum of Art", style: "Animal" },
  { id: "1753289595628-e3732ce60039", title: "Sheep and Goats in the Meadow", source: "Europeana", style: "Animal" },
  { id: "1752306639389-f1520d98fa8e", title: "Hunting Dogs at Rest", source: "Europeana", style: "Animal" },
  { id: "1745956408078-d86e7ccaca94", title: "Birds by the River", source: "Europeana", style: "Animal" },
  { id: "1752306639354-ecf7621922b3", title: "Head of a Scruffy Dog", source: "Europeana", style: "Animal" },
];

const portraits: Puzzle[] = [
  { id: "1774885798368-9c94c63426d4", title: "Woman in White in a Flower Garden", source: "Smithsonian", style: "People" },
  { id: "1781704285952-45ca37a065fa", title: "On the Beach with Sailboats", source: "The Metropolitan Museum of Art", style: "People" },
  { id: "1774013655619-03f766091ca3", title: "Dancing under the Blossom", source: "Smithsonian", style: "People" },
  { id: "1781704285944-648405285b7a", title: "Girl with Wildflowers", source: "The Metropolitan Museum of Art", style: "People" },
  { id: "1763073065060-76d97c485626", title: "Tending the Garden", source: "National Gallery of Art", style: "People" },
  { id: "1746911051759-e54956c7eeec", title: "Mother and Baby", source: "Cleveland Museum of Art", style: "People" },
  { id: "1731343887664-e82d73dcefa4", title: "Among the Red Flowers", source: "Te Papa Tongarewa", style: "People" },
  { id: "1783678394407-205a93449520", title: "A Sunny Day at the Beach", source: "The Metropolitan Museum of Art", style: "People" },
  { id: "1774885798145-f17c3085ec19", title: "The Garden Archway", source: "Smithsonian", style: "People" },
  { id: "1750926013572-70561a1fdbab", title: "Woman with Yellow Tulips", source: "Europeana", style: "People" },
  { id: "1781704285989-a7cf3999dc84", title: "Sunlit Garden", source: "The Metropolitan Museum of Art", style: "People" },
  { id: "1694158746751-08001e0f9926", title: "Pink Dress by the Sea", source: "Te Papa Tongarewa", style: "People" },
  { id: "1782249522868-6f21a8231a22", title: "Lady with a Bouquet", source: "The Metropolitan Museum of Art", style: "People" },
  { id: "1701960126065-7a3f6cd98168", title: "Flower in Her Hair", source: "Cleveland Museum of Art", style: "People" },
  { id: "1744572361069-6ac7379ef55a", title: "Summer by the Ocean", source: "Europeana", style: "People" },
  { id: "1775309678987-40a0a6fa44f3", title: "Mother with Two Children", source: "Smithsonian", style: "People" },
  { id: "1694727505470-30b1797280f1", title: "Holding a Flower", source: "Birmingham Museums Trust", style: "People" },
  { id: "1689016466253-bea9b1b9d60c", title: "Resting on a Bench", source: "Art Institute of Chicago", style: "People" },
];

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
  { name: "All works", items: [...puzzles, ...animals, ...portraits] },
  { name: "Nature", items: puzzles },
  { name: "Animals", items: animals },
  { name: "People", items: portraits },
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
        src={img(playing.id, 1600)}
        onBack={() => setPlaying(null)}
        onNext={next ? () => setPlaying(next) : undefined}
        themeSwitch={themeSwitch}
      />
    );
  }

  return (
    <div className="page">
      <header className="top">
        <a href="/" className="logo"><span className="logo-dot" />pieceful</a>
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
              <img src={img(c.items[0].id, 400)} alt="" loading="lazy" />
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
                <img src={img(p.id, 800)} alt={p.title} loading="lazy" />
                <span className="wall-caption"><strong>{p.title}</strong><span>{p.source}</span></span>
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
        <span>Artwork courtesy of public-domain museum collections</span>
      </footer>

      {open && (
        <div className="overlay" onMouseDown={() => setOpen(null)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" onMouseDown={(e) => e.stopPropagation()}>
            <img className="sheet-art" src={img(open.id, 1400)} alt={open.title} />
            <div className="sheet-body">
              <p className="kicker">{open.style}</p>
              <h2 id="sheet-title">{open.title}</h2>
              <p className="sheet-artist">Courtesy of {open.source}</p>
              <button type="button" className="cta wide" onClick={() => { setPlaying(open); setOpen(null); }}>Start puzzle <Arrow /></button>
              <button type="button" className="ghost" onClick={() => setOpen(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
