# 📅 Wall Calendar Component

An interactive, responsive wall calendar built with React — inspired by the physical wall calendar aesthetic. Features day range selection, a per-month notes section, holiday markers, and a live theme switcher.

---

## ✨ Features

- **Wall Calendar Aesthetic** — Spiral binding, hero photo per month, and a diagonal month/year badge that mirrors a physical wall calendar
- **Day Range Selector** — Click a start date, hover to preview the range, click an end date. Clear visual states for start, in-range, end, and today
- **Notes Section** — Per-month ruled notepad that auto-saves to `sessionStorage` (persists across page refreshes)
- **5 Color Themes** — Sky, Rose, Emerald, Amber, Violet — switch instantly with theme pills
- **Holiday Markers** — Subtle accent dots on common holidays (New Year, Valentine's, Halloween, Christmas, etc.)
- **Fully Responsive** — Side-by-side layout on desktop, stacked vertically on mobile

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Option A — Standalone React App (Vite)

```bash
# 1. Create a new Vite + React project
npm create vite@latest wall-calendar -- --template react
cd wall-calendar

# 2. Replace src/App.jsx with WallCalendar.jsx
cp /path/to/WallCalendar.jsx src/App.jsx

# 3. Install dependencies & start
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Option B — Next.js

```bash
# 1. Create a new Next.js app
npx create-next-app@latest wall-calendar
cd wall-calendar

# 2. Copy the component
cp /path/to/WallCalendar.jsx components/WallCalendar.jsx

# 3. Use it in a page (app/page.jsx or pages/index.jsx)
# Add: import WallCalendar from '../components/WallCalendar'
# Render: <WallCalendar />

# 4. Start
npm run dev
```

---

## 🗂️ Project Structure

```
wall-calendar/
├── src/
│   └── App.jsx          ← WallCalendar component (self-contained)
├── public/
├── index.html
└── package.json
```

The entire component lives in a **single file** with no external CSS or UI library dependencies.

---

## 🧩 Component Overview

### State

| State | Description |
|-------|-------------|
| `year`, `month` | Currently displayed month |
| `startKey`, `endKey` | Selected date range (ISO string keys) |
| `notes` | Object keyed by `YYYY-MM`, stored in `sessionStorage` |
| `theme` | Active color theme name |

### Key Functions

| Function | Description |
|----------|-------------|
| `handleDayClick(key)` | Toggles start / end of date range |
| `getDayState(key)` | Returns `start`, `end`, `range`, `today`, or `normal` |
| `saveNote(val)` | Updates notes state and persists to `sessionStorage` |
| `prevMonth / nextMonth` | Navigate calendar months |

---

## 📐 Design Decisions

- **No external UI library** — all styling is inline CSS-in-JS for maximum portability
- **Unsplash photos** — free, no-auth nature images keyed to each month for the hero area
- **`sessionStorage` for notes** — keeps things purely client-side with no backend needed; data survives page refresh within the same tab
- **Holiday markers** — hardcoded common US/international holidays as a `Set` per month for zero-cost rendering
- **Clip-path badge** — the month/year overlay uses `clip-path: polygon(...)` to recreate the diagonal tab from the reference image
- **Hover range preview** — `onMouseEnter` / `onMouseLeave` on each cell gives real-time range preview before confirming with a click

---

## 🎨 Theming

Themes are defined as a plain object and require zero external tooling:

```js
const THEMES = {
  Sky:     { accent: "#2563eb", light: "#eff6ff", mid: "#dbeafe", clip: "#1d4ed8" },
  Rose:    { accent: "#e11d48", light: "#fff1f2", mid: "#ffe4e6", clip: "#be123c" },
  Emerald: { accent: "#059669", light: "#ecfdf5", mid: "#d1fae5", clip: "#047857" },
  Amber:   { accent: "#d97706", light: "#fffbeb", mid: "#fef3c7", clip: "#b45309" },
  Violet:  { accent: "#7c3aed", light: "#f5f3ff", mid: "#ede9fe", clip: "#6d28d9" },
};
```

To add a new theme, just add an entry to this object — the UI picks it up automatically.

---

## 📱 Responsive Behaviour

| Breakpoint | Layout |
|------------|--------|
| `> 520px` | Notes column (fixed 150–160px) + calendar side by side |
| `≤ 520px` | Stacked: hero → themes → notes → calendar |

The breakpoint is handled with a `@media` rule injected via a `<style>` tag inside the component — no CSS file needed.

---

## 🗓️ Holiday Markers

Holidays are stored as a month-indexed object of `Set<number>` (day numbers):

```js
const HOLIDAYS = {
  0:  new Set([1, 26]),   // Jan: New Year, Republic Day
  1:  new Set([14]),      // Feb: Valentine's Day
  11: new Set([25, 31]),  // Dec: Christmas, New Year's Eve
  // ...
};
```

A small accent dot appears below the day number on holiday cells.

---

## 🛠️ Extending the Component

**Add more holidays** → extend the `HOLIDAYS` object.

**Add more months' photos** → replace URLs in the `HERO_IMAGES` array (one per month, index 0–11).

**Persist notes across tabs** → swap `sessionStorage` for `localStorage` in the `saveNote` function.

**Add event/appointment labels** → store an `events` object alongside `notes` and render a small label below the day number.

---

## 📦 Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| react | 18+ | Core UI library |
| react-dom | 18+ | DOM rendering |

No other packages required.

---

## 📄 License

MIT — free to use, modify, and distribute.
