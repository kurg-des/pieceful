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

## Notes

- Paintings are loaded from images.unsplash.com (see the `img()` helper in `src/App.tsx`).
  To self-host them, download them into `public/art/` and change `img()` to return local paths.
