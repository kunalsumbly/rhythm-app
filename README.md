# Rhythm

A personal, mobile-first React app — time management reframed as self-care. It runs the day
by your *energy*, not your inbox: an energy arc, a small set of keystone practices, a daily
felt check-in, and a coach that names the real blocker when a block keeps slipping.

No backend, no accounts, no tracking. All data is stored locally on the device.

---

## Quick start

Requires **Node.js 18+**.

```bash
npm install
npm run dev
```

Then open the printed local URL (usually `http://localhost:5173`).

> First-time setup from the raw component? See `CLAUDE.md` §8 — or just open this folder in
> Claude Code and paste `kickoff-prompt.txt`; it scaffolds everything.

---

## Project structure

```
.
├── CLAUDE.md           # Full project context + build spec (read this first)
├── kickoff-prompt.txt  # First message to paste into Claude Code
├── README.md           # You are here
├── REMINDERS.md        # The iOS reminders / Focus / calendar strategy
├── rhythm.ics          # Recurring calendar holds (import into Apple Calendar)
└── src/
    ├── App.jsx         # The whole app (4 tabs: Home · Today · Week · Coach)
    ├── storage.js      # localStorage shim implementing the window.storage interface
    └── main.jsx        # imports storage.js before App
```

The entire UI and logic live in `src/App.jsx` as one component with an inline `<style>` block.
Styling is plain CSS variables — no Tailwind, no CSS-in-JS.

---

## Data & storage

Everything persists to `localStorage` on the device. Keys:

| Key | Shape |
|-----|-------|
| `rhythm:day:<YYYY-MM-DD>` | array of completed practice ids |
| `rhythm:history` | `{ date: countCompleted }` |
| `rhythm:feels` | `{ date: { agenda, energy, note } }` |

To wipe all data, clear the site's storage in your browser, or add a reset button (not built in).

---

## Reminders & calendar

The app holds the structure; the nudges live where they work best — your calendar and iOS,
not constant in-app pings. See **`REMINDERS.md`** for the full setup, and import **`rhythm.ics`**
into Apple Calendar for the recurring deep-work, study, walk, and wind-down holds.

---

## Deploy as a PWA (install on iPhone)

```bash
npm install -D vite-plugin-pwa
# configure VitePWA in vite.config.js (manifest in CLAUDE.md §8)
npm run build
```

Host the `dist/` folder (e.g. `npx vercel`, or drag into Netlify). Open the URL in Safari on
iPhone → Share → **Add to Home Screen**. It runs full-screen with its own icon.

---

## Roadmap

- **PWA polish** — bundle fonts locally for true offline; app icons.
- **Adaptive Coach** — model-driven probing that classifies free-text, then pulls from a
  *vetted* resource library (never hallucinated titles).
- **Native push** — only via a Capacitor wrapper, and only if notification-driven engagement
  proves it earns its keep. The every-25-min nudge is intentionally *not* a goal (see
  `REMINDERS.md`).

---

## Working with AI tooling

`CLAUDE.md` is living documentation. Any Claude Code session picks it up automatically, so the
full context — schedule, design tokens, data model, guardrails — travels with the repo. Keep it
current as the app evolves.
