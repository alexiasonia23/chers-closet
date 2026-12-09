# Cher's Closet

A digital wardrobe app inspired by the virtual closet scene in *Clueless*. Browse 267 illustrated clothing items, build outfits manually or with AI, plan packing lists for trips, and watch your wardrobe float by in screensaver mode.

**[Live demo →](https://chers-closet-by-sophia.vercel.app/)**

---

## Features

- **Closet** — Browse your wardrobe in carousel or grid view. Filter by category, color, season, fit, and free-text search.
- **Outfit Creator** — Build flat-lay outfits by hand, or use Magic Build to let Claude AI suggest an outfit based on your occasion, weather, and personal style formulas.
- **Packing Planner** — Create trips, assign outfits to days, and track what's packed.
- **Screensaver** — A full-screen helix animation cycling through the entire wardrobe, color-sorted.

---

## Tech Stack

| | |
|---|---|
| Framework | React + Vite |
| Routing | React Router |
| Styling | Inline styles |
| AI | Claude API (Anthropic) |
| Storage | sessionStorage (demo mode) |
| Hosting | Vercel |

No backend. No database. Runs entirely in the browser.

---

## How It Works

**Illustrations**
All 267 clothing items are custom-illustrated PNGs with transparent backgrounds. Vite's `import.meta.glob` resolves them at build time into a single `illustrationMap` lookup — any component can render an item by filename without hardcoding paths.

**AI — Magic Build**
Magic Build calls the Claude API with structured item metadata and a custom system prompt built around six personal outfit formulas (e.g. A-Line, Bootleg, Cigarette). Claude returns a curated selection of items with a stylist's note explaining the choices.

**Demo Mode**
The app is seeded from a bundled JSON snapshot of the real wardrobe. Changes persist across navigation via `sessionStorage` but reset on refresh. Returning visitors can upload a previously exported JSON file to restore their session.

---

## Local Development

```bash
npm install
npm run dev
```

To enable Magic Build, add your Anthropic API key to `.env`:

```
VITE_ANTHROPIC_API_KEY=your-key-here
```

> Note: `VITE_` prefixed variables are bundled into the client and visible in the browser. Use a scoped key with a spend limit for public deployments.

---

## About

Designed and built by [Sophia Liu](http://studiosophy.com) · [Read the case study](http://studiosophy.com/blog/2026/2/25/i-built-chers-closet-from-clueless)
