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

128 paintings, served directly by the museums' own image services. Most are public domain; the National Gallery's
images are licensed CC BY-NC-ND 4.0 (© The National Gallery, London), so the site must stay non-commercial and
show the paintings unaltered, crediting the gallery (each entry links back to its page).
The list lives in `src/artworks.ts`. Each entry has the title, artist, date, museum, a link to the painting's
page in the museum's online collection, the puzzle image and the preview path (`thumb`, `small`):

| Museum | Puzzle image (`image`), loaded from the museum |
| --- | --- |
| Art Institute of Chicago | IIIF, 1686px wide |
| Cleveland Museum of Art | open-access web JPEG (~1000px) |
| The Metropolitan Museum of Art | original (2–5 MB) |
| The National Gallery, London | page image `?width=1600` |
| Yale Center for British Art | IIIF, 1686px wide |
| Rijksmuseum, via Europeana | the Rijksmuseum's own image (`=w1686`); the link goes to the Europeana record |

Wall tiles and category strips don't load from the museums: they use small WebP copies (720px, ~35 KB each) in
`public/art/`, so the wall stays fast and never waits on a museum server. To make previews for new paintings, run
`python3 scripts/make-previews.py`. Only the puzzle itself loads the full image from the museum.

Notes:
- AIC's IIIF server caches only certain widths (200, 400, 843, 1686). Stick to those; other sizes can fail under load.
- The Met's web-large files are too small for a puzzle, so the puzzle loads the original. To make puzzles load faster,
  resize those originals and host them yourself in `public/art/`.

To add a painting: copy an entry in `src/artworks.ts` and fill in the fields from the museum's collection page or API
(AIC: api.artic.edu, Cleveland: openaccess-api.clevelandart.org, Met: collectionapi.metmuseum.org,
National Gallery: data.ng.ac.uk, YCBA: manifests.collections.yale.edu/ycba/obj/<id>,
Europeana: api.europeana.eu, free API key from pro.europeana.eu).
