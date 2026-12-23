# Running the site locally

See `README.md` for the full handoff. Short version:

```bash
npm install
npm run build     # regenerate the HTML pages in the repo root from src/
npm run dev       # http://localhost:8080  (or use the VS Code "Serve Site" task)
npm run check     # verify links/ids/assets/payloads before committing
```

Editing rules:

- Contact details / programs / gallery → `src/site-data.mjs`, then `npm run build`
- Page copy → `src/pages/<page>.body.html`, then `npm run build`
- Styling → `css/style.css` · Behaviour → `js/script.js`
- New photos → drop original in `originals/`, add slug to `scripts/optimize-images.mjs`, run `npm run optimize:images`
