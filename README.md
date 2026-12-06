# pieceful

Great paintings from the world's museums, turned into jigsaw puzzles.
React 19 + Vite + TypeScript. Rebuilt from the Figma Make prototype, minus Figma's hosting plugins.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
```

## Build for production

```bash
npm run build      # outputs static files to dist/
npm run preview    # serve dist/ locally to check
```

`dist/` is a plain static site. Upload it to any static host (Netlify, Vercel, Cloudflare Pages,
GitHub Pages, or any server running nginx/Apache) and point your domain at it.

## Project layout

- `src/App.tsx`: home page: category spines, gallery wall, artwork data
- `src/PuzzlePage.tsx`: the jigsaw game (piece generation, drag & snap, toolbar)
- `src/PencilArrow.tsx`: hand-drawn arrow used for paging / "Next puzzle"
- `src/index.css`: all styles and light/dark theme tokens
- `public/favicon.svg`: site icon

## Artworks

All 54 paintings are public domain and are served directly by the museums' open-access image services.
The list lives in `src/artworks.ts`. Each entry has the title, artist, date, museum, a link to the painting's
page in the museum's online collection, and three image sizes:

| Museum | Puzzle image (`image`) | Wall tile (`thumb`) | Spine (`small`) |
| --- | --- | --- | --- |
| Art Institute of Chicago | IIIF, 1686px wide | IIIF, 843px | IIIF, 400px |
| Cleveland Museum of Art | open-access web JPEG (~1000px) | same | same |
| The Metropolitan Museum of Art | original (2–5 MB) | web-large | web-large |

Notes:
- AIC's IIIF server caches only certain widths (200, 400, 843, 1686). Stick to those; other sizes can fail under load.
- The Met's web-large files are too small for a puzzle, so the puzzle loads the original. To make puzzles load faster,
  resize those originals and host them yourself in `public/art/`.

To add a painting: copy an entry in `src/artworks.ts` and fill in the fields from the museum's collection page or API
(AIC: api.artic.edu, Cleveland: openaccess-api.clevelandart.org, Met: collectionapi.metmuseum.org).
