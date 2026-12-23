# pieceful 🧩

Great paintings from the world's museums, turned into jigsaw puzzles you can take your time with.

**Play it:** https://kurg-des.github.io/pieceful/

![A landscape painting being assembled as a jigsaw puzzle, one piece still to place](docs/screenshot.webp)

128 paintings, curated by a human (Lana Kurg), from the Art Institute of Chicago, the Cleveland Museum of Art,
The Met, the National Gallery in London, the Yale Center for British Art, the Rijksmuseum (via Europeana) and
the Staatliche Museen zu Berlin, plus a few works via Google Arts & Culture (from the Musée d'Orsay, the
Kunsthistorisches Museum in Vienna, Tate, the Museum of Fine Arts, Houston, the Indianapolis Museum of Art and
the J. Paul Getty Museum). Pick a painting, choose 12, 24 or 48 pieces, and put it back together.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 (or 20.19+).

```bash
npm install
npm run dev        # opens on http://localhost:5173
```

## Publish

Every push to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/deploy.yml`).

To host it somewhere else, build it and upload the `dist/` folder to any static host
(Cloudflare Pages, Netlify, Vercel, or your own server):

```bash
npm run build      # static site in dist/
npm run preview    # check the build locally
```

For a custom domain on GitHub Pages, put the domain in `public/CNAME` and point the domain's DNS at GitHub.
The workflow then builds the site for the domain root instead of `/pieceful/`.

## How it's built

React 19, TypeScript and Vite. No backend, no database, no tracking: just static files.

- `src/App.tsx`: home page (category strips, gallery wall, painting sheet)
- `src/PuzzlePage.tsx`: the puzzle (piece shapes, drag and snap, difficulty, preview, edges)
- `src/artworks.ts`: the list of paintings
- `src/index.css`: all styles, including the light and dark themes
- `src/assets/logo.svg`, `public/favicon.svg`: logo and browser-tab icon
- `public/art/`: small previews of every painting for the wall
- `scripts/make-previews.py`: makes those previews

## Adding a painting

1. Copy an entry in `src/artworks.ts` and fill it in from the museum's collection page or API:
   title, artist, date, museum, `url` (the painting's page), `image` (a large image for the puzzle),
   and `thumb` / `small` set to `art/<id>.webp`.
2. Make its preview: `python3 scripts/make-previews.py` (needs `pip install pillow`).

Museum APIs: Art Institute of Chicago (api.artic.edu), Cleveland (openaccess-api.clevelandart.org),
The Met (collectionapi.metmuseum.org), National Gallery (data.ng.ac.uk),
Yale Center for British Art (manifests.collections.yale.edu), Europeana (api.europeana.eu, free key at pro.europeana.eu).

Tips:
- The Art Institute's image server only caches some widths (200, 400, 843, 1686). Use one of those.
- The wall never loads from museum servers, only the puzzle does. If a museum image can't be loaded,
  the puzzle uses the site's own preview instead, so it can always be played.

## Images and licences

The paintings are in the public domain. The photographs of them come from each museum, and every painting links back
to its page there.

- Art Institute of Chicago, Cleveland Museum of Art, The Met, Yale Center for British Art, Rijksmuseum:
  public domain (CC0 or Public Domain Mark).
- Staatliche Museen zu Berlin: most are Public Domain Mark 1.0. Two are not: *The Watzmann* (Caspar David
  Friedrich) is [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) (free to reuse with attribution),
  and *Eurydice* (Maurice Denis) is [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)
  (non-commercial, like the National Gallery images below).
- Works via Google Arts & Culture (Musée d'Orsay, Kunsthistorisches Museum Vienna, Tate, Museum of Fine Arts
  Houston, Indianapolis Museum of Art, J. Paul Getty Museum): the paintings themselves are public domain (the
  artists died more than 70 years ago), but the photographs come from each owning museum and some reserve rights
  in the reproduction. The images load from Google's servers and each links to its Google Arts & Culture page.
- The National Gallery, London: images © The National Gallery, London, licensed
  [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/). They may only be used non-commercially,
  unaltered, and credited to the gallery.
- If pieceful ever becomes paid, the non-commercial images (National Gallery, and *Eurydice*) and any images
  whose museum reserves rights have to be removed or licensed.

pieceful is a non-commercial project.
