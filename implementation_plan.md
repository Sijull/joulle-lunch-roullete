# Joulle Lunch Roulette – Implementation Plan

Phased implementation plan for the Joulle Lunch Roulette app, based on [prd.md](./prd.md).

## Technology Choice

| Layer      | Choice                                                                 |
|------------|------------------------------------------------------------------------|
| Framework  | **Vite + vanilla JS** (fast builds, static output, zero framework overhead) |
| Styling    | **Vanilla CSS** with CSS custom properties for theming                 |
| Data       | `localStorage` with `resto.json` as seed data                          |
| Deploy     | Netlify (static build via `npm run build` → `dist/`)                   |

> **Note:** No React/Vue/Svelte — keeps the bundle tiny, build fast, and avoids framework lock-in. Vite gives us module bundling, dev server, and a clean static output for Netlify.

---

## Phased Development

The build is split into **3 phases**, each producing a fully working, deployable app. This lets us get value early and iterate.

### Phase 1 — Roulette Core + Data Layer

**Goal:** A working roulette spinner that loads from `resto.json` and persists to `localStorage`. The app is usable end-to-end after this phase.

**PRD coverage:** FR-1.1 – FR-1.4, FR-3.1 – FR-3.2, NFR-1 – NFR-6

#### Proposed Changes

##### Project Scaffolding

###### [NEW] Vite project scaffold
- `npx -y create-vite@latest ./` with vanilla JS template
- Configure `vite.config.js` if needed for static JSON import
- Move existing `resto.json` into `public/` so it's available at `/resto.json`

##### Data Layer

###### [NEW] `src/data.js`
- `loadRestos()` — reads from `localStorage`, falls back to fetching `/resto.json` and seeding
- `saveRestos(list)` — writes to `localStorage`
- `getRestos()` — returns current list (from memory cache)

##### Roulette Logic

###### [NEW] `src/roulette.js`
- `pickRandom(restos, previousPick)` — uniform random, avoids repeating the previous pick (FR-1.6)

##### UI — Roulette Screen

###### [NEW] `index.html`
- Single page layout with nav bar, roulette area, and result card
- Spin button, animation container, result card section

###### [NEW] `src/style.css`
- Design system: color palette, typography (Google Font), spacing tokens
- Dark/vibrant theme with gradient accents
- Roulette animation keyframes (slot-machine-style card shuffle)
- Responsive layout (mobile-first)

###### [NEW] `src/main.js`
- App entry point, initializes data layer
- Wires up Spin button → animation → result display
- Page routing (hash-based: `#roulette`, `#restaurants`)

##### Deliverable
A polished, animated roulette page that loads 10 restaurants and picks one at random. Deployable to Netlify.

---

### Phase 2 — Restaurant CRUD + Search/Filter

**Goal:** Full restaurant management — view list, add, edit, delete, search. Tag filter on roulette.

**PRD coverage:** FR-2.1 – FR-2.6, FR-2.5 (search), FR-1.5 (tag filter), FR-3.3 (reset to defaults)

#### Proposed Changes

##### Data Layer Additions

###### [MODIFY] `src/data.js`
- `addResto(resto)` — validates and appends
- `updateResto(index, resto)` — validates and replaces
- `deleteResto(index)` — removes entry
- `resetToDefaults()` — re-fetches seed `resto.json` and overwrites `localStorage`
- `getAllTags()` — returns deduplicated tag list from all restaurants

##### Restaurant List Screen

###### [MODIFY] `index.html`
- Add `#restaurants` section: search bar, card grid, "+ Add" FAB
- Add/Edit modal markup (name, location, description fields + tag input)
- Delete confirmation dialog

###### [NEW] `src/crud.js`
- Renders restaurant card list with Edit / Delete buttons
- Opens modal for Add / Edit with form validation
- Delete with confirmation prompt
- Search/filter logic (by name or tag substring)

##### Roulette Tag Filter

###### [MODIFY] `src/main.js`
- Render tag filter chips on roulette screen (from `getAllTags()`)
- Pass filtered list to `pickRandom()`

###### [MODIFY] `src/style.css`
- Restaurant list card styles, modal styles, FAB, search bar
- Tag chip styles (filter + input)
- Form validation error states

##### Deliverable
Full CRUD management screen + tag-filtered roulette. All Must-priority items complete.

---

### Phase 3 — Team Ratings + Weighted Roulette

**Goal:** Teammates can rate restaurants; roulette supports weighted mode.

**PRD coverage:** FR-4.1 – FR-4.7, FR-1.7 – FR-1.8

#### Proposed Changes

##### Data Layer Additions

###### [MODIFY] `src/data.js`
- `addRating(restoIndex, raterName, score)` — upserts a rating entry
- `getAverageRating(resto)` — returns average score or `null`
- `getRaterName()` / `setRaterName(name)` — remembers user's name in `localStorage`

##### Weighted Roulette

###### [MODIFY] `src/roulette.js`
- `pickWeighted(restos, previousPick)` — weighted random using average ratings as weights
- Unrated restaurants get global average (or 3.0 fallback)

##### Rating UI

###### [MODIFY] `index.html`
- Rating modal: name input, 1–5 star selector, existing ratings list
- Uniform/Weighted toggle on roulette screen

###### [NEW] `src/ratings.js`
- Opens rating modal, pre-fills rater name
- Star selector interaction (hover preview, click to set)
- Renders average stars + rater count on restaurant cards

###### [MODIFY] `src/style.css`
- Star rating component styles (filled/empty/hover states)
- Toggle switch styles for Uniform/Weighted
- Rating badge on restaurant cards

###### [MODIFY] `src/main.js`
- Wire toggle switch to choose between `pickRandom()` and `pickWeighted()`
- Default to uniform mode

##### Deliverable
Complete app with all PRD features. Ready for final polish and Netlify deploy.

---

## File Structure (Final)

```
joulle-lunch-roullete/
├── public/
│   └── resto.json              ← seed data (original 10 restaurants)
├── src/
│   ├── main.js                 ← app entry, routing, event wiring
│   ├── data.js                 ← localStorage CRUD, seeding, tag helpers
│   ├── roulette.js             ← uniform + weighted random logic
│   ├── crud.js                 ← restaurant list rendering, modal, search
│   ├── ratings.js              ← rating modal, star component
│   └── style.css               ← full design system + all component styles
├── index.html                  ← single HTML page (all screens via hash routing)
├── vite.config.js              ← Vite config (if needed)
├── package.json
├── prd.md
├── implementation_plan.md
└── README.md
```

## Verification Plan

### Automated (Browser-based)

After each phase, the following checks will be performed using the browser tool:

| Phase | Verification                                                                                     |
|-------|--------------------------------------------------------------------------------------------------|
| 1     | Open app → click Spin → verify animation plays → verify result card shows valid restaurant data  |
| 1     | Refresh page → verify data persists (same restaurant list from `localStorage`)                   |
| 2     | Add a restaurant → verify it appears in the list and is spinnable                                |
| 2     | Edit a restaurant → verify changes persist                                                       |
| 2     | Delete a restaurant → verify confirmation prompt → verify removal                                |
| 2     | Search by name/tag → verify list filters correctly                                               |
| 2     | Apply tag filter on roulette → spin → verify result matches filter                               |
| 3     | Rate a restaurant → verify rating appears on list card                                           |
| 3     | Toggle to weighted mode → spin multiple times → verify higher-rated restos appear more often     |
| 3     | Re-rate (same name) → verify old rating is updated, not duplicated                               |

### Manual (User)

After Phase 3 is complete:
1. Deploy to Netlify and verify the site loads at `*.netlify.app`
2. Test on mobile browser to verify responsive layout
3. Have a teammate open the site independently to confirm `localStorage` seeding works on a fresh browser
