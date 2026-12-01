# FineLife — Gamify Your Real Life

**FineLife** is a personal real-life RPG web app styled like a calm retro-paper desktop OS. You define daily tasks, assign XP points, verify completion at the end of the day with proof images or short notes, build GitHub-style daily streaks, and evolve your character across **22 levels for December**.

---

## Privacy & GitHub-Ready Local Storage (`user-data/`)

All of your personal progress—tasks, XP, levels, daily streak archives, written proof descriptions, and uploaded proof images—is saved locally inside the **`user-data/`** folder:

- `user-data/state.json` — Your tasks, XP, level progress, streak logs, and written descriptions
- `user-data/proofs/<YYYY-MM-DD>/` — Real image files (`.jpg` / `.png` / `.webp`) uploaded as task proof

Because **`user-data/` is listed in `.gitignore`**, pushing this repository to GitHub **never exposes your personal progress or proof photos**. Anyone who clones the repo starts fresh from **Level 1 (0 XP)** on their own machine and gets their own private `user-data/` directory automatically.

---

## Features

### 1. Retro-Paper Desktop Web UI (`index.html`, `styles.css`)
- **Theme & Aesthetic**: Warm cream (`#EFE8D5` / `#F7F2E6`) and pastel aqua wave wallpaper (`#B6D8D8`), crisp `#1F2020` ink borders, hard offset drop shadows, `IBM Plex Mono` typography, and OS-style window frames with a live clock.
- **Progress Protection**: No destructive reset button in the UI so accumulated XP, levels, streaks, and proof archives cannot be cleared accidentally.

### 2. 22-Level December Character System (`app.js`)
- **Level 1 → Level 22 Progression**:
  - Starts at **Level 1 (Novice)** with `0 XP`, a baseline silhouette, and **zero abilities unlocked**.
  - XP required to advance from level $L$ to $L+1$: $40 + (L - 1) \times 12$ (reaching **Level 22 · December Sovereign** at `3,360 XP`).
  - Every level from **1 to 22** progressively upgrades physique proportions, attire, bracers, blades, armor plates, cape, helm/crown, shield orb, aura rings, and mythic wings.
- **December Roadmap Preview**: Click any level `1–22` in `/character/avatar` to inspect its form and abilities.

### 3. GitHub-Style Daily Streaks & Day-Wrapped Proof Archive
- **Activity Heatmap (`/life/streaks`)**: 24-week GitHub-style contribution grid covering recent months through December.
- **1 Streak Point per Active Day**: Completing at least one task on a calendar day awards **+1 Streak Point** and colors that day's block based on task count.
- **Day-Wrapped Proof Logs & Daily Reset**:
  - `/life/today-proof-log` shows only **today's** completed tasks and proofs.
  - Every proof submitted today is wrapped into that date's streak block (`dayArchives["YYYY-MM-DD"]`).
  - On the next calendar day, Today's Proof Log and Today's XP reset cleanly, while clicking any past streak block (e.g., `27 November`) opens `/streaks/YYYY-MM-DD` with all tasks, descriptions, and proof images from that day.

---

## Project Structure

```text
FineLife/
├── .gitignore     # Excludes user-data/ so personal proofs & progress stay private
├── package.json   # Project scripts (zero external dependencies)
├── server.js      # Built-in Node.js server storing JSON & images in user-data/
├── index.html     # Retro OS desktop layout, streak grid, task windows, modals
├── styles.css     # Warm cream/aqua wave aesthetic and responsive layout
├── app.js         # 22-level progression, SVG renderer, streaks, disk API sync
├── README.md      # Setup and documentation
└── user-data/     # Auto-created on first run (gitignored)
    ├── state.json
    └── proofs/
```

---

## How to Run Locally (Recommended — Saves to `user-data/`)

Requires **Node.js 18+** (no `npm install` needed):

```bash
node server.js
```
*(Or `npm start`)*

Then open **http://127.0.0.1:3000** in your browser.
- The top bar will show **`disk: user-data/`**, confirming all descriptions and images are being written to `user-data/`.
- If you previously saved tasks or proofs in `localStorage`, starting `node server.js` automatically migrates them into `user-data/state.json` and `user-data/proofs/`.
