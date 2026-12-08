# Air Albania Stadium — Tickets

A 3D ticket-purchasing experience for Air Albania Stadium, built with React, Three.js and Tailwind CSS. Explore a procedurally generated stadium bowl, pick a stand, choose your seats, and check out — all client-side, no backend required.

## Features

- Fully custom, from-scratch 3D stadium (Three.js) — no stock models — with bloom lighting, a procedural pitch, roof canopy, floodlights and VIP suites
- Click-to-focus camera flights into any stand, with hover tooltips showing price and availability
- Interactive seat map with zoom, per-sector pricing, and a running-track-accurate seating layout
- Cart drawer, checkout form and a printable confirmation ticket with a generated QR code
- English / Albanian language toggle
- Fully responsive: bottom-sheet seat map on mobile, floating panel on desktop

## Local development

```bash
npm install
npm run dev
```

Open the printed local URL (typically `http://localhost:5173`).

## Build

```bash
npm run build
```

Outputs a static production build to `dist/`. Preview it locally with:

```bash
npm run preview
```

## Deploying to Netlify

This repo includes a `netlify.toml` with the build command, publish directory, and the SPA redirect rule it needs — no extra configuration required.

**Option A — Netlify UI**
1. Push this repository to GitHub.
2. In Netlify: **Add new site → Import an existing project**, pick this repo.
3. Build command and publish directory are read from `netlify.toml` automatically — just click **Deploy**.

**Option B — Netlify CLI**
```bash
npm install -g netlify-cli
netlify deploy --build --prod
```

## Notes

This is a demo ticketing flow — checkout does not process real payments, and seat availability is deterministic mock data (no backend/database).
