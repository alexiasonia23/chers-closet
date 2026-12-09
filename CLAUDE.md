# CLAUDE.md — Cher's Closet

This file is the persistent briefing for every Cursor session. Read this before doing anything else.

---

## What This App Is

A personal digital wardrobe app inspired by the *Clueless* virtual closet scene. Built for one person (Sophia) to browse her illustrated wardrobe, build outfits manually or with AI, save looks, plan packing lists for trips, and admire her clothes in screensaver mode. It runs entirely in the browser with no backend.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React + Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Data storage | localStorage (migrating to Supabase in Phase 7) |
| AI | Anthropic API (Magic Build feature) |
| Hosting | Vercel |
| Dev environment | Cursor |

---

## Project Structure

```
chers-closet/
├── public/
├── src/
│   ├── assets/
│   │   └── illustrations/       # all 267 clothing PNGs
│   ├── components/              # reusable UI pieces
│   ├── data/
│   │   ├── demoData.js          # pre-bundled data for public demo mode
│   │   ├── illustrations.js     # illustrationMap lookup via import.meta.glob
│   │   └── importCSV.js         # one-time CSV import utility (already used)
│   ├── hooks/
│   │   └── useCloset.js         # single source of truth for all data
│   └── pages/
│       ├── ClosetPage.jsx
│       ├── OutfitCreatorPage.jsx
│       ├── OutfitsPage.jsx
│       └── PackingPage.jsx
├── CLAUDE.md                    # this file
├── magic-build-system-prompt.md # system prompt for Magic Build AI feature
└── chers-closet-master-inventory.csv
```

---

## Routing

| URL | Page |
|---|---|
| `/` | ClosetPage |
| `/outfits` | OutfitsPage |
| `/create` | OutfitCreatorPage |
| `/packing` | PackingPage |

---

## Data Model

All data lives in localStorage under these keys: `closet_items`, `closet_outfits`, `closet_trips`.

### Clothing Item
```js
{
  id: "001",
  name: "Red Floral Midi Dress",
  category: "dress",        // dress | top | bottom | outerwear | shoes | accessory | swimwear | jumpsuit
  subcategory: "dress",     // blouse | tank | tshirt | top | leggings | shorts | jeans | trousers |
                            // sweatpants | skirt | coat | trench | blazer | jacket | shearling |
                            // sweater | cardigan | sweatshirt | sports-bra | vest | one-piece | dress |
                            // two-piece | jumpsuit | romper | boilersuit | sandal | heels | flats |
                            // sneakers | boots | hat | belt | sunglasses | bag
  colors: ["red", "pink"],
  seasons: ["spring", "summer"],
  workout: false,           // true = activewear, hidden from outfit builder by default
  maternity: false,         // true = maternity, hidden from outfit builder by default
  archived: false,          // true = soft-deleted, hidden everywhere but restorable
  declutter: false,         // true = flagged as donation candidate
  fit: "fitted",            // fitted | relaxed | oversized
  tags: ["floral", "cottagecore", "date-night"],
  notes: "Red with pink floral print, tiered hem",
  imageURL: "001-dress-red-floral-midi.png",
  createdAt: "2026-02-27"
}
```

### Outfit
```js
{
  id: "outfit-001",
  name: "Farmer's Market Sunday",
  occasion: "brunch",
  season: "spring",
  itemIds: ["128", "068", "080"],
  formulaType: "A",         // A | B | C | D | E | F
  aiExplanation: "This works because...",
  notes: "",
  createdAt: "2026-02-27"
}
```

### Trip
```js
{
  id: "trip-001",
  tripName: "Tokyo",
  destination: "Tokyo, Japan",
  destinationVibe: "Urban, smart dressing, layering-friendly",
  startDate: "2026-04-10",
  endDate: "2026-04-20",
  itemIds: ["001", "058", "098"],
  outfitIds: ["outfit-001"],
  packed: ["001"]
}
```

### Boolean Flags
| Flag | Default | Behavior |
|---|---|---|
| `workout` | false | Hidden from closet and outfit builder by default. Shown in packing. |
| `maternity` | false | Hidden from closet and outfit builder by default. Shown in packing. |
| `archived` | false | Hidden everywhere. Restorable via settings. |
| `declutter` | false | Visible in closet but filterable as donation candidates. |

---

## useCloset Hook

Located at `/src/hooks/useCloset.js`. This is the single source of truth for all data. Every page and component imports this hook — nothing reads from localStorage directly.

```js
const {
  items,           // all clothing items
  outfits,         // all saved outfits
  trips,           // all trips

  addItem,         // adds new item to localStorage
  updateItem,      // updates existing item by id
  deleteItem,      // sets archived: true (never permanently deletes)

  saveOutfit,      // adds or updates an outfit
  deleteOutfit,    // removes an outfit by id

  saveTrip,        // adds or updates a trip
  deleteTrip,      // removes a trip by id

  exportJSON,      // downloads all data as a JSON file
} = useCloset();
```

---

## Illustrations

All 267 clothing PNGs live in `/src/assets/illustrations/`.

Naming convention: `[id]-[category]-[short-name].png`
- All lowercase, hyphens not spaces, IDs zero-padded to 3 digits
- Example: `001-dress-red-floral-midi.png`
- All PNGs have transparent backgrounds

The `illustrationMap` in `/src/data/illustrations.js` maps filenames to resolved Vite asset URLs using `import.meta.glob`. Always use this map to resolve image paths — never hardcode paths directly.

```js
import { illustrationMap } from '../data/illustrations';
<img src={illustrationMap[item.imageURL]} alt={item.name} />
```

---

## Sophia's 6 Outfit Formulas

These are built into Magic Build as named structural templates. Always respect these when generating outfit suggestions.

| Formula | Name | Description |
|---|---|---|
| A | A-Line | Top tucked into midi skirt. Sandals (summer), boots (winter). |
| B | Bootleg / Flares | Blouse or fitted top + wide-leg or flared trousers. 70s-inspired. |
| C | Cigarette / Straight | Straight-leg pant + blazer or simple top. Parisian, preppy. |
| D | Mini Skirt | A-line mini + boots + modest top + longer coat or blazer. |
| E | Jumpsuit | Jumpsuit as statement. Shoes do the styling work. |
| F | Dress | Midi/maxi dress cinched at waist, often with a hat. Bohemian. |

---

## Magic Build — AI Feature

When Magic Build runs it calls the Anthropic API. The full system prompt lives in `/magic-build-system-prompt.md` — always read that file when building or modifying the Magic Build feature.

Key rules:
- Model: `claude-sonnet-4-6`
- API key stored in `.env` as `VITE_ANTHROPIC_API_KEY` — never hardcode it
- Pass item metadata (not images) to the API
- Filter out `workout: true`, `maternity: true`, and `archived: true` items before passing to API
- Return format: `{ itemIds: [], explanation: "" }`

---

## Key Body & Styling Rules for Magic Build

- Always define the waist — tucked top, belted coat, or wrap silhouette
- Fitted top + loose bottom OR loose top + slim bottom — never both fitted or both loose
- All bottoms are high-waisted
- Prefer midi lengths for skirts and dresses
- Pointed-toe shoes lengthen the leg — prefer over round toe
- Avoid empire waists and babydoll silhouettes entirely
- Asymmetry and square necklines are flattering for her figure

---

## Filter Logic — Closet Page

Default view hides: `workout: true`, `maternity: true`, `archived: true`

Toggle chips allow showing:
- Workout items
- Maternity items
- Archived items
- Declutter candidates only

Filterable by: category, subcategory, season, color, fit, occasion tags, free text search (name + tags + notes)

---

## Git & Version Control

The project is tracked with Git. Git takes snapshots of your code over time so you can roll back if something breaks.

### First-time setup (run once in terminal if not done yet)
```
git init
git add .
git commit -m "Initial commit — Phase 1 complete"
```

### Habit after each working session
```
git add .
git commit -m "Brief description of what you built"
```

### Connecting to GitHub (recommended)
1. Create a free account at github.com
2. Create a new private repository called `chers-closet`
3. Follow GitHub's instructions to push an existing repository
4. Run `git push` after each commit to back up code to the cloud

### Important
- `.env` is in `.gitignore` by default in Vite projects — the Anthropic API key will never be committed
- Never force-add `.env` to git under any circumstances

---

## Current Build Status

### ✅ Phase 1 — Complete
- Project scaffolded: React + Vite + Tailwind + React Router
- Folder structure set up
- Routing working across all four pages + `/screensaver`
- `useCloset` hook built with full data model (items, outfits, trips + all CRUD methods + `exportJSON`)
- `illustrationMap` built and resolving PNGs correctly via `import.meta.glob`
- 267 items imported from master CSV into localStorage
- `HomePage` built: startup jingle, hanger loading screen, pixel dissolve transition, draggable welcome dialog with typewriter effect + keyboard click sounds, dynamic welcome messages (season/day/closet stats/trips), nav sidebar, CSV import UI, export JSON dialog

### ✅ Phase 2 — Complete
- `ClosetPage` built: carousel view organized by category sections + filtered grid view
- Filter bar: category pill, subcategory pill, color multi-select, season multi-select, More... toggles (workout / maternity / archived / declutter), free-text search, clear button
- `ItemModal` built: full add/edit form with all metadata fields, image upload, dependent subcategory dropdown, multi-select seasons, boolean toggles, unsaved-changes detection, soft delete with confirmation
- `ItemCard`: 200×300px cards with hover effects, declutter badge
- `ConfirmModal`: reusable confirmation dialog used across the app

### 🟡 Phase 3 — In Progress
**Built:**
- `OutfitCreatorPage` structure: two-panel layout with item picker + flat-lay canvas
- Canvas slot system: items positioned by category/subcategory via percentage-based slots
- `FlatLayItem`: draggable + resizable clothing layers, z-index stacking, right-click context menu
- Filter/category UI on the item picker side
- Full Magic Build system prompt written and embedded in the component
- Formula buttons (A–F), occasion and season selectors

**Not yet built:**
- Actual Anthropic API call (Magic Build not wired up)
- Save outfit flow (name, occasion, season, formula → write to localStorage)
- `OutfitsPage` is a stub — needs the saved outfits gallery

### 🟡 Phase 5 — Partially Complete
**Built:**
- `ScreensaverPage`: full-screen helix animation at 60fps, depth sorting (painter's algorithm), color-ordered items, excludes shoes/accessories/archived

**Not yet built:**
- Try-On / Paper Doll screen (illustrated figure + layered clothing PNGs)

### 🔲 Phase 4 — Not Started
`PackingPage` is a stub. Needs: trip creation form, packing list view, pack/unpack toggles, activewear included.

### 🔲 Phase 6 — Not Started
`demoData.js` does not exist yet. First-time visitors (empty localStorage) should see all 267 items pre-loaded as a read-only demo. A banner indicates demo mode. Personal mode accessible via settings toggle.

### 🔲 Phase 7 — Not Started
Replace localStorage with Supabase for personal data. Demo visitors still use bundled `demoData.js`. Requires Supabase account, three tables (items, outfits, trips), and email/password auth for personal mode.

---

## Important Rules

- **Never permanently delete items** — always set `archived: true`
- **Never hardcode image paths** — always use `illustrationMap`
- **Never commit `.env`** — API key must stay in `.env` only
- **Always use `useCloset` hook** — no component should read from localStorage directly
- **Workout and maternity items** are excluded from outfit builder but included in packing planner
- **The CSV import was a one-time operation** — do not re-run or rebuild it
