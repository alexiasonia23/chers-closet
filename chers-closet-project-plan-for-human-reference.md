# 👗 Cher's Closet — Project Plan

> A personal digital wardrobe app inspired by *Clueless*, built for one person who takes her style seriously.

---

## What This App Is

A browser-based closet app where you can browse your illustrated wardrobe, build outfits (manually or with AI), save looks, plan packing lists for trips, and admire your clothes in screensaver mode. It lives entirely in your browser — no server, no account, no backend. Just you and your closet.

---

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **React + Vite** | Fast, modern, great for component-based UI |
| Styling | **Tailwind CSS** | Utility-first, pairs well with Cursor/AI coding |
| Routing | **React Router** | Clean URL-based navigation between screens |
| Data storage | **localStorage** | No backend needed; data lives in your browser |
| AI feature | **Anthropic API** | Powers Magic Build outfit explanations |
| AI images (Phase 5+) | **Replicate API** | Powers photorealistic virtual try-on (future) |
| Dev environment | **Cursor** | Your existing setup; great for vibecoding |

**First command to run in Cursor:**
```
Set up a new React + Vite + Tailwind CSS + React Router project called chers-closet
```

---

## Data Model

Every clothing item, outfit, and trip is stored as a JavaScript object in localStorage. Here is the complete shape of each.

### Clothing Item
```js
{
  id: "001",
  name: "Red Floral Midi Dress",
  category: "dress",         // dress | top | bottom | outerwear | shoes | accessory | swimwear | jumpsuit
  subcategory: "dress",      // e.g. blouse, tank, leggings, sports-bra, coat, blazer...
  colors: ["red", "pink"],
  seasons: ["spring", "summer"],
  tags: ["floral", "cottagecore", "date-night", "garden-party"],
  notes: "Red with pink floral print, tiered hem",
  imageUrl: "001-dress-red-floral-midi.png",
  source: "thrifted",        // thrifted | new | gifted | borrowed | rented
  fabric: "cotton",          // cotton | linen | silk | wool | denim | synthetic | knit
  fit: "fitted",             // fitted | relaxed | oversized
  workout: false,            // true = activewear, hidden from outfit builder by default
  pregnant: false,           // true = maternity, hidden from outfit builder by default
  archived: false,           // true = soft-deleted, hidden everywhere but restorable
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
  formulaType: "A",          // A | B | C | D | E | F  (your 6 personal formulas)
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
  packed: ["001"]            // IDs that have been physically packed
}
```

### Flags Summary
| Field | Default | Purpose |
|---|---|---|
| `workout` | false | Hides from outfit builder; shows in packing |
| `pregnant` | false | Hides from outfit builder; shows in packing |
| `archived` | false | Hidden everywhere; restorable later |

---

## Your 6 Outfit Formulas

These come directly from your style philosophy and will be built into Magic Build as named templates.

| Formula | Name | Description |
|---|---|---|
| A | A-Line | Top tucked into midi skirt. Sandals (summer) or boots (winter). |
| B | Bootleg / Flares | Blouse or fitted top + flared/wide-leg pant. 70s-inspired. |
| C | Cigarette / Straight | Straight-leg pant + blazer or simple top. Parisian, preppy. |
| D | Mini Skirt | A-line mini + boots + modest top + longer coat or blazer. |
| E | Jumpsuit | Jumpsuit as statement piece; swap shoes to dress up or down. |
| F | Dress | Midi/maxi dress cinched at waist, often with a hat. Bohemian. |

Magic Build will let you say *"surprise me"* or *"build me a Formula A for brunch"* and the AI will apply your personal formulas and silhouette rules when selecting pieces.

---

## Features to Build

### 1. Closet View *(core)*
Your full illustrated wardrobe in a browsable grid. Activewear and archived items hidden by default.

- Filter by: category, color, season, occasion tag, source (thrifted etc.), fit, fabric
- Toggle to show/hide workout items, maternity items, archived items
- Search by keyword across name, tags, notes
- Click any item to open edit view

### 2. Add / Edit Item *(core)*
A form to add new clothing items or edit existing ones.

- Upload illustration image
- Fill in all metadata fields (name, category, subcategory, colors, seasons, tags, notes, source, fabric, fit)
- Boolean toggles for workout / pregnant / archived
- Delete button (sets `archived: true`, not permanent)
- One-time CSV import to bootstrap all 267 existing items

### 3. Outfit Creator — Manual Mode *(core)*
Click-to-build an outfit from your closet.

- Select items one by one from a filtered mini-closet panel
- See them assembled together in a flat lay view
- Name the outfit, tag the occasion and season, assign a formula type
- Save to your outfits collection

### 4. Outfit Creator — Magic Build *(AI feature)*
Ask the AI to build an outfit for you.

- Choose an occasion (brunch, date night, workwear, vacation, going out...)
- Choose a season
- Optionally choose a formula (A–F) or leave it open
- AI selects items from your actual inventory using your metadata
- Displays a "why this works" explanation note card
- You can accept, shuffle, or manually tweak before saving

*Technical note: Magic Build calls the Anthropic API, passing your selected items' metadata + your style principles as context. You will need an Anthropic API key.*

### 5. Saved Outfits
A gallery of all your saved looks.

- Browse by occasion, season, formula type
- Tap any outfit to see it in full with the AI explanation
- Edit or delete outfits
- "Wear today" button to log the date (enables wear tracking)

### 6. Packing Planner
Plan what to bring for a trip, outfit by outfit.

- Create a trip (name, destination, destination vibe, dates)
- Add individual items or full saved outfits to the packing list
- Check items off as you physically pack them
- Shows all items including workout / maternity (because you pack those too)
- AI can suggest a packing list based on trip length, destination vibe, and season

### 7. Try-On Screen — Paper Doll Mode *(Clueless feature)*
The digital equivalent of Cher's rotating wardrobe screen.

- A standing illustrated figure of you in your art style
- Clothing illustrations layer on top of the figure
- Click through items to "try them on" the figure
- Browse your full closet this way, category by category
- *Phase 2 upgrade: "AI Render" button generates a photorealistic version via Replicate API*

### 8. Screensaver / Hannah Montana Mode *(delight feature)*
A rotating showcase of your illustrations — your clothes as art.

- Full-screen mode with your illustrations cycling through
- CSS animations: fade, float, shimmer/sparkle effects
- Triggered manually or activates after idle time
- The reward feature — pure joy

### 9. Export & Backup
Your data, always portable.

- Download current closet as CSV
- Download as JSON (for future migrations)
- Accessible from settings at any time

### 10. Demo Mode *(portfolio feature)*
Turns the app into a publicly shareable experience.

- First-time visitors automatically see your 267 items pre-loaded as sample data
- "Demo Mode" banner lets visitors know they're browsing your closet as a demo
- Visitors can browse, filter, build outfits, and use Magic Build freely
- Their changes disappear when they leave — your real data is never touched
- A settings toggle switches you into your personal mode where everything saves normally
- Deployed to a public URL (e.g. Vercel) for sharing in your portfolio and Studio Sophy site

---

## Build Order

Build in this sequence. Each phase produces a working, usable milestone before moving to the next.

### Phase 1 — Foundation
*Goal: App runs, data persists, you can see your closet.*

1. Scaffold project: `React + Vite + Tailwind + React Router`
2. Set up folder structure: `/components`, `/pages`, `/hooks`, `/data`, `/assets/illustrations`
3. Build `useCloset` hook — the single source of truth for all data (read/write to localStorage)
4. Build CSV import script to load all 267 items from your master inventory
5. Drop all illustration PNGs into `/assets/illustrations`

**Milestone: Your 267 items are loaded and readable in the browser console.**

---

### Phase 2 — Closet View + Item Editing
*Goal: You can browse, filter, and edit your whole wardrobe.*

1. Build the Closet page: grid of item cards showing the illustration + name + color chips
2. Build filter sidebar: category, color, season, tags, source, fit
3. Build Item Detail / Edit modal: all fields editable, save writes to localStorage
4. Add workout / maternity / archived toggles to the filter bar
5. Build the Add Item form with image upload

**Milestone: Fully functional digital closet. This alone is already useful.**

---

### Phase 3 — Outfit Creator
*Goal: You can build and save outfits.*

1. Build Manual Outfit Creator: item selection panel + flat lay assembly view
2. Build Save Outfit flow: name, occasion, season, formula tag
3. Build Saved Outfits gallery page
4. Add Magic Build: Anthropic API call with outfit metadata + your style formulas as system prompt
5. Build the AI explanation note card UI
6. Add "shuffle" and "tweak" controls to Magic Build results

**Milestone: You can build outfits manually and with AI, save them, and browse your collection.**

---

### Phase 4 — Packing Planner
*Goal: Trip planning is built into your wardrobe.*

1. Build Trip creation form (name, destination, vibe, dates)
2. Build packing list view: add items and saved outfits to a trip
3. Build pack/unpack toggle per item
4. Show all items including activewear and maternity in packing context
5. (Optional) AI-suggested packing list based on destination vibe + season + trip length

**Milestone: You can plan a trip's outfits from your actual closet.**

---

### Phase 5 — Try-On Screen + Screensaver
*Goal: The Clueless experience.*

1. Draw a standing illustrated figure of yourself in your art style
2. Build paper doll layer system: figure as base, clothing PNGs positioned on top
3. Build the Try-On screen UI (inspired by the Clueless wardrobe interface)
4. Build Screensaver / Hannah Montana mode: full-screen rotating illustrations with animations
5. (Future) Integrate Replicate API for photorealistic AI try-on render

**Milestone: The app feels like art, not just a utility.**

---

### Phase 6 — Demo Mode *(portfolio feature)*
*Goal: Anyone can visit the app and experience your full closet, even without your personal data.*

Right now, a new visitor opening the app sees a blank closet — because localStorage is empty for them. Demo Mode solves this by loading your illustrated wardrobe as sample data for any first-time visitor, turning the app into a living portfolio piece that showcases both your illustration work and your coding.

Here's how it works:

1. **Bundle your data into the app** — Your master CSV gets converted into a JavaScript file (`demoData.js`) that ships with the app's code. When the app detects a brand new visitor (empty localStorage), it automatically loads your 267 illustrated items as a read-only starting point.

2. **Add a visible "Demo Mode" banner** — A small notice at the top of the screen lets visitors know they're browsing a demo. Something like *"You're exploring Sophia's closet — changes won't be saved."* This sets expectations clearly.

3. **Let visitors play freely** — They can browse the closet, use filters, build outfits in the creator, and try Magic Build. Any changes they make only affect their own browser session and disappear when they leave. Your real data is never touched.

4. **Give you a clean "My Closet" mode** — A settings toggle (or a separate URL like `/admin`) lets you switch into your real personal mode where everything saves normally. This is the version only you use.

5. **Deploy to Vercel** — Publish the app at a public URL (e.g. `chers-closet.vercel.app`) that you can share in your portfolio, link from your Studio Sophy site, or send to anyone you want to impress.

The end result: your app is a showcase. Visitors experience your illustrated wardrobe, play with the outfit builder, and see Magic Build generate styled looks from your actual clothes — all without needing accounts, logins, or a backend.

**Milestone: The app is publicly shareable as a portfolio piece. Your illustrations are on the internet doing their thing.**

---

### Phase 7 — Migrate Personal Data to Supabase
*Goal: Your real closet is reliable, device-independent, and safe.*

Right now your personal data lives in your browser's localStorage — which means it only exists in one specific browser on one specific computer, and could be wiped if you ever clear your browsing data. Supabase is a free, beginner-friendly database service that gives your personal closet a real permanent home. After this migration, your data is accessible from any device, safe from accidental deletion, and backed up properly.

Here's what changes and what doesn't:

1. **Create a free Supabase account** at supabase.com and set up a new project called `chers-closet`. Supabase gives you a database, an API to talk to it, and a dashboard to inspect your data — all for free at hobby scale.

2. **Create your database tables** — Cursor can generate this for you. You'll need three tables mirroring your data model: `items`, `outfits`, and `trips`, with all the same fields you already have.

3. **Export your current data first** — Before migrating, use the Export feature (built in Phase 1) to download your localStorage data as a CSV or JSON. This is your safety net.

4. **Update `useCloset` to talk to Supabase** — The `useCloset` hook currently reads and writes to localStorage. This step rewires it to read and write to Supabase instead. From every screen's perspective, nothing changes — they all still call the same `useCloset` hook. Only the filing cabinet itself is different.

5. **Upload your illustrations to Supabase Storage** — Supabase also has file storage for your PNG illustrations, so they live in the same place as your data rather than being bundled into the app code.

6. **Add login for personal mode** — Since your data now lives in a real database, you need a simple way to protect it. Supabase has built-in authentication. A single email/password login is all you need — you log in once, stay logged in, and your closet loads. Visitors to the demo never see a login prompt.

7. **Keep demo mode unchanged** — Demo visitors still get the pre-bundled data from `demoData.js`. They never touch your Supabase database. The two modes remain cleanly separated.

**A note on timing:** Don't do this on day one. Build the whole app with localStorage first, get it working exactly how you want, and only migrate when you're ready to use it as your real daily closet. The migration is straightforward and Cursor handles most of the heavy lifting — it's more of an afternoon project than a major undertaking.

**Milestone: Your closet is a real, permanent, device-independent personal tool. Open it from your phone in Tokyo. Your wardrobe is there.**

---

## File & Data Conventions

**Illustration naming:** `[id]-[category]-[short-name].png`
- All lowercase, hyphens not spaces, IDs zero-padded to 3 digits
- Example: `001-dress-red-floral-midi.png`
- All PNGs with transparent backgrounds for clean layering

**Updating data going forward:**
- The CSV was a one-time import. After that, edit everything inside the app.
- Export a backup CSV from settings occasionally (monthly is plenty).
- Adding new items: upload illustration → fill in the Add Item form → optionally send the illustration to Claude first to generate metadata.

---

## The `useCloset` Hook

This is the "filing cabinet brain" of the entire app. Every screen imports this one hook to access and update data. It handles all localStorage reads and writes so your data persists across sessions.

```js
const {
  items,           // all clothing items
  outfits,         // all saved outfits
  trips,           // all trips

  addItem,
  updateItem,
  deleteItem,      // sets archived: true

  saveOutfit,
  deleteOutfit,

  saveTrip,
  deleteTrip,

  exportCSV,
  importCSV,
} = useCloset();
```

---

## Magic Build — How It Works

When Magic Build runs, it calls the Anthropic API with a prompt that includes:

1. **Your occasion + season** — what you asked for
2. **Your style formulas** — all 6 of them, as context
3. **Your silhouette rules** — fitted top + loose bottom, or vice versa
4. **Your available items** — the metadata (not the images) of items that match the season and aren't workout/archived
5. **Your personal principles** — from your style philosophy article: waist definition matters, midi lengths are your signature, you love contrast

The AI returns a selected set of item IDs + a "why this works" explanation written in your voice. The app looks up those items from your inventory and displays the outfit.

*You will need an Anthropic API key. Store it in a `.env` file at the root of your project as `VITE_ANTHROPIC_API_KEY`. Never commit this file to git.*

---

## What to Do Right Now

These are your immediate next steps before writing a single line of code:

**Step 1 — Finish the master CSV**
Open `chers-closet-master-inventory.csv` and fill in the `source` and `fabric` columns for items you know off the top of your head. Don't stress about getting every row — leave blanks and fill in later via the app's edit UI.

**Step 2 — Name your illustration files**
Rename all 267 PNG files to match the `filename` column in the CSV. The format is `001-dress-red-floral-midi.png`. This is mechanical work but important — do it before starting to code.

**Step 3 — Draw your paper doll figure**
Sketch a standing front-facing figure of yourself in your illustration style. This becomes the canvas for the Try-On screen. It doesn't need to be perfect for Phase 1 — you can refine it later.

**Step 4 — Scaffold the project in Cursor**
```
Set up a new React + Vite + Tailwind CSS + React Router project called chers-closet
```
Then ask Cursor to create the folder structure and a basic `useCloset` hook.

**Step 5 — Get an Anthropic API key**
Sign up at console.anthropic.com, create an API key, and add it to your `.env` file. You won't need it until Phase 3, but it's good to have ready.

---

*267 items catalogued. 6 personal formulas defined. Time to build.*
