# Joulle – Lunch Roulette 🎰🍜

> *"Stop arguing. Spin the wheel."*

## 1. Problem Statement

Choosing where to eat lunch with officemates is a daily source of decision fatigue and wasted time. Everyone has different preferences, nobody wants to decide, and the group often defaults to the same few places.

## 2. Product Overview

**Joulle** is a lightweight, fun food roulette / randomizer web app that picks a restaurant for you from a curated list of nearby restaurants. It also provides full CRUD (Create, Read, Update, Delete) management for the restaurant list so users can keep it up-to-date.

## 3. Target Users

- Office workers / small teams who eat lunch together regularly
- Anyone who experiences "where should we eat?" fatigue

## 4. Data Model

Each restaurant record contains the following fields (based on existing `resto.json`):

| Field         | Type       | Required | Description                                    |
|---------------|------------|----------|------------------------------------------------|
| `name`        | `string`   | ✅       | Restaurant name                                |
| `location`    | `string`   | ✅       | Address or general location                    |
| `tags`        | `string[]` | ✅       | Cuisine type, food specialties, attributes     |
| `description` | `string`   | ✅       | Short description of the restaurant            |
| `ratings`     | `object[]` | ❌       | Array of `{ raterName: string, score: number }` entries (see FR-4) |

## 5. Functional Requirements

### FR-1: Roulette / Randomizer (Core Feature)

| ID     | Requirement                                                                                         | Priority |
|--------|------------------------------------------------------------------------------------------------------|----------|
| FR-1.1 | User can spin a roulette to randomly select one restaurant from the list                             | Must     |
| FR-1.2 | The spin must include a visual roulette / slot-machine animation before revealing the result          | Must     |
| FR-1.3 | The selected restaurant's full details (name, location, tags, description) are displayed after spin   | Must     |
| FR-1.4 | User can re-spin if they want a different result                                                     | Must     |
| FR-1.5 | User can filter restaurants by tag before spinning (e.g., only "halal", only "chinese")              | Should   |
| FR-1.6 | App prevents the same restaurant from being picked twice in a row (unless only one exists)            | Should   |
| FR-1.7 | User can toggle between **uniform random** (default) and **weighted random** mode before spinning     | Should   |
| FR-1.8 | In weighted mode, restaurants with higher average ratings have a proportionally higher chance of being picked | Should |

### FR-2: Restaurant CRUD

| ID     | Requirement                                                                                          | Priority |
|--------|-------------------------------------------------------------------------------------------------------|----------|
| FR-2.1 | User can view the full list of restaurants with name, location, and tags visible                       | Must     |
| FR-2.2 | User can add a new restaurant by filling in name, location, tags, and description                      | Must     |
| FR-2.3 | User can edit an existing restaurant's details                                                         | Must     |
| FR-2.4 | User can delete a restaurant from the list (with confirmation prompt)                                  | Must     |
| FR-2.5 | User can search / filter the restaurant list by name or tag                                            | Should   |
| FR-2.6 | Form validation: all fields are required; tags must have at least one entry                            | Must     |

### FR-3: Data Persistence & Import

| ID     | Requirement                                                                                           | Priority |
|--------|--------------------------------------------------------------------------------------------------------|----------|
| FR-3.1 | Restaurant data is persisted in the browser's `localStorage` so it survives page refreshes              | Must     |
| FR-3.2 | On first load, the app seeds data from the bundled `resto.json`                                        | Must     |
| FR-3.3 | User can reset the list back to the original `resto.json` defaults                                     | Should   |

### FR-4: Team Ratings (Optional Feature)

| ID     | Requirement                                                                                           | Priority |
|--------|--------------------------------------------------------------------------------------------------------|----------|
| FR-4.1 | Any user can rate a restaurant on a scale of 1–5 stars                                                 | Should   |
| FR-4.2 | Before rating, the user enters their name (stored locally for convenience)                              | Should   |
| FR-4.3 | Each person can only submit one rating per restaurant; re-rating updates their previous score           | Should   |
| FR-4.4 | The restaurant list/detail displays the average rating and number of raters                             | Should   |
| FR-4.5 | Ratings are stored alongside restaurant data in `localStorage`                                         | Should   |
| FR-4.6 | Restaurants with no ratings are treated as neutral (equal weight) in weighted mode                      | Should   |
| FR-4.7 | Weighted probability formula: each restaurant's weight = its average rating (unrated restaurants get the global average, or 3.0 if no ratings exist anywhere) | Should |

## 6. Non-Functional Requirements

| ID      | Requirement                                                                        | Priority |
|---------|------------------------------------------------------------------------------------|----------|
| NFR-1   | Single-page web app – fully static, no backend server required                     | Must     |
| NFR-2   | Fully responsive – works well on both desktop and mobile                           | Must     |
| NFR-3   | Visually polished with modern, fun aesthetics (animations, smooth transitions)      | Must     |
| NFR-4   | Fast initial load (< 2 seconds)                                                    | Must     |
| NFR-5   | Works on all modern browsers (Chrome, Firefox, Safari, Edge)                       | Should   |
| NFR-6   | Build output must be a static site (HTML/CSS/JS only) compatible with Netlify free tier | Must |

## 7. Screens / Pages

### 7.1 Home – Roulette Screen
- Hero area with a prominent **"Spin"** button
- Roulette animation area (wheel, slot machine, or card shuffle style)
- Result card showing the picked restaurant details
- Optional tag filter chips above the spin button
- Toggle switch: **Uniform / Weighted** mode (defaults to Uniform)
- When weighted mode is active, show a subtle indicator or label

### 7.2 Restaurant List Screen
- Table or card-based list of all restaurants
- Search / filter bar at the top
- Each entry shows average star rating (if any ratings exist)
- Each entry has **Edit**, **Delete**, and **Rate** action buttons
- Floating **"+ Add Restaurant"** button

### 7.3 Add / Edit Restaurant Form (Modal or dedicated view)
- Input fields: Name, Location, Description
- Tag input: ability to add/remove multiple tags
- Save & Cancel buttons

### 7.4 Rate Restaurant (Modal or inline)
- Prompt for rater's name (pre-filled if previously entered)
- 1–5 star selector
- Shows existing ratings from teammates (name + score)
- Submit & Cancel buttons

## 8. User Flow

```
┌─────────────┐     Spin      ┌───────────────────┐
│  Home Page   │──────────────▶│  Roulette Animates │
│  (Spin Btn)  │               │  → Result Shown    │
└──────┬───────┘               └───────────────────┘
       │
       │  Navigate
       ▼
┌─────────────────┐   Add    ┌──────────────────┐
│  Restaurant     │─────────▶│  Add/Edit Form   │
│  List           │◀─────────│  (Modal)         │
│                 │   Save   └──────────────────┘
│  [Edit][Delete] │
└─────────────────┘
```

## 9. Deployment

| Aspect              | Detail                                                                 |
|---------------------|------------------------------------------------------------------------|
| **Platform**        | Netlify (free tier)                                                    |
| **Build output**    | Static files only (HTML, CSS, JS, JSON) – no server-side functions     |
| **Deploy method**   | Git-based CD from the repo, or manual drag-and-drop of build output    |
| **Custom domain**   | Optional – Netlify provides a free `*.netlify.app` subdomain           |
| **Constraints**     | Free tier limits: 100 GB bandwidth/month, 300 build minutes/month      |

> [!NOTE]
> Since Netlify serves static files only, all data persistence relies on client-side `localStorage`. There is no shared database – each browser has its own restaurant list and ratings.

## 10. Out of Scope (v1)

- User accounts / authentication
- Backend API / database / server-side functions
- Sharing results to social media
- Multi-team or multi-group support
- Restaurant history tracking (past spin results)
- Map / location integration
- Cross-device data sync (each browser maintains its own data)

## 11. Success Criteria

- ✅ Team can spin and get a random restaurant in under 3 seconds
- ✅ Adding, editing, and deleting restaurants works without errors
- ✅ Data persists across browser sessions
- ✅ The experience is fun and visually engaging enough that the team *wants* to use it
