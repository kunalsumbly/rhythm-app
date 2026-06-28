# Rhythm — project context for Claude Code

> This file is the knowledge base for the project. Read it fully before doing anything.
> It captures every decision already made so you don't relitigate them. The companion
> file `rhythm-app.jsx` is the single source of truth for the UI and logic.
>
> **Read `PHILOSOPHY.md` too — it is the *why* and the bright lines.** This file says
> *how* to build; `PHILOSOPHY.md` says *what the app is for* and what it must never become
> (e.g. it is a time/procrastination coach, NOT a psychologist). When `how` and `why`
> conflict, `why` wins. Check every feature against `PHILOSOPHY.md` before building it.

---

## 1. What this is

**Rhythm** is a personal, mobile-first React app: time-management reframed as self-care.
It is for one user (a senior engineer with a demanding schedule) but is shareable.
No backend, no accounts, no analytics — all data lives locally on the device.

The goal of this build: turn the existing single component into a runnable **Vite + React**
project, then (second pass) make it an installable **PWA** for iPhone via Add to Home Screen.

---

## 2. Current state

- `rhythm-app.jsx` exists and works. It is **one component**, `export default function App()`,
  with all sub-screens, data, and an inline `<style>` block. It is the source of truth.
- It currently runs inside a Claude artifact, so it calls a `window.storage` API that does
  **not** exist in a normal browser. The only real code change needed is a `localStorage`
  shim that implements the same interface (see §7). The component itself should not change.

---

## 3. Tech decisions (already made — do not change without asking)

- Build tool: **Vite** + React. (Not Create React App — it's deprecated.)
- Icons: **lucide-react**.
- Styling: a single inline `<style>` tag with **CSS variables**. No Tailwind, no CSS-in-JS
  library, no external stylesheet. Keep this approach.
- Fonts: Space Grotesk / IBM Plex Sans / IBM Plex Mono via Google Fonts `@import` in the CSS.
  Fine for v1. Bundle locally only when doing true-offline PWA.
- State: React `useState` only. No Redux/Zustand.
- **Local-first by default; backend allowed only where accountability needs it.** As of
  2026-06-28 the app is pivoting toward an accountability platform (see PHILOSOPHY.md
  "Direction (2026-06-28)"). A server/accounts may exist for commitment/stakes and sync —
  but **never for analytics or tracking**, and the crown-jewel data (mood / "feeling low" /
  notes) stays **on-device or end-to-end encrypted**. Anything that doesn't need the server
  stays local. **On-device rules before AI** (the `pickNudge`/`heroPhase`/`dayScore` pattern);
  an LLM only for the language layer, and it may *propose* never *silently execute* penalties.

---

## 4. Data model (localStorage keys — preserve exactly)

| Key | Shape |
|-----|-------|
| `rhythm:day:<YYYY-MM-DD>` | JSON array of completed practice ids, e.g. `["deep","one"]` |
| `rhythm:history` | JSON object `{ "<YYYY-MM-DD>": <countCompleted> }` |
| `rhythm:feels` | JSON object `{ "<YYYY-MM-DD>": { agenda:0-2, energy:0-2, note:"" } }` |

Notes: `agenda`/`energy` are indices where **0 = best, 2 = worst**.
`dayScore = sum(2 - value)` across answered fields (0–4). Don't change these shapes —
existing logic depends on them.

---

## 5. App structure — 4 tabs, bottom tab bar

- **Home** — time-of-day greeting + user name (lift to a `USER_NAME` constant at top of file;
  it's currently hardcoded to "Kunal"), office/home day badge, a "today's one block to protect"
  hero, charge ring, a quick jump to Coach, and a 14-day felt-trend strip.
- **Today** — office/home toggle that reshapes everything; an SVG energy arc; the day's time
  blocks; 5 keystone practices (checkable, persisted); the daily check-in (2 segmented
  questions + a forward-looking note + trend).
- **Week** — the two-shapes cadence and the guardrails (static content).
- **Coach** — diagnostic: pick a symptom → one probe → root cause + one thing to try + 3 real
  resources + an "in your rhythm" tie-in. A separate **wellbeing branch** for "I feel low"
  routes to human support (GP / trusted person) instead of resources. **Keep this branch
  intact and never turn it into productivity advice or gamify it.**

---

## 6. The user's real schedule (drives office/home logic — keep accurate)

- **Office days = Tue/Wed/Thu.** Wake 7–7:30, out ~9:15, office ~10:00, meeting 10:30–11:30,
  lunch 12:00, meeting 2:00–3:30, leave 5:30, home ~7:00, ~30-min exercise, dinner 8:30–9:00,
  deep work 1.5–2 hrs after dinner, bed 11:30–12:00. Commute 1–1.5 hrs each way.
- **Home days = Mon/Fri (WFH).** No commute. Protected morning deep block 9:00–11:30.
  Monday is a fast day + week planning; Friday is review.
- `isOfficeDay(date)` returns true when `date.getDay()` is 2, 3, or 4.

---

## 7. The storage shim (create this as `src/storage.js`)

The component expects an async `window.storage` with `get/set/delete/list`. Implement it over
`localStorage`. `get` returns `{ key, value }` or `null`; the component already handles both.

```js
// src/storage.js
const ok = (key, value) => ({ key, value });
window.storage = {
  async get(key) {
    const v = localStorage.getItem(key);
    return v === null ? null : ok(key, v);
  },
  async set(key, value) { localStorage.setItem(key, value); return ok(key, value); },
  async delete(key) { localStorage.removeItem(key); return { key, deleted: true }; },
  async list(prefix = '') {
    return { keys: Object.keys(localStorage).filter((k) => k.startsWith(prefix)), prefix };
  },
};
```

Import it **before** `App` in `src/main.jsx` so `window.storage` exists at mount:
```js
import './storage.js';
```

---

## 8. Build steps (what to do, in order)

1. Scaffold a Vite React app (`npm create vite@latest . -- --template react` in this folder,
   or a subfolder if cleaner — your call, tell me which).
2. Install deps: `lucide-react`. Dev dep for later: `vite-plugin-pwa`.
3. Move the contents of `rhythm-app.jsx` into `src/App.jsx` (it's already the default export).
4. Create `src/storage.js` from §7 and import it first in `src/main.jsx`.
5. Lift the hardcoded greeting name into a `USER_NAME` constant near the top of `App.jsx`.
6. Run `npm run dev` and fix any import/build errors until it loads clean. Report the dev URL.
7. **Stop and show me** the folder structure and the commands you ran before going further.
8. (Second pass, only when I say so) Configure `vite-plugin-pwa` with a Rhythm manifest
   (`name: "Rhythm"`, `theme_color`/`background_color`: `#131D1B`, `display: "standalone"`,
   192 + 512 icons), add placeholder icons in `/public`, and confirm `npm run build` works.

---

## 9. Design tokens (already in the component's CSS — for reference)

```
--bg:#131D1B  --surface:#1B2926  --surface2:#213430  --line:#2C413C
--ink:#ECE7DA --muted:#93A69E    --amber:#E2A65A      --sage:#84B6A1  --clay:#CC7A53
```
Display = Space Grotesk, body = IBM Plex Sans, mono = IBM Plex Mono.
Meaning: amber = peak/focus energy, sage = recovery/calm, clay = depletion/warning (sparingly).

---

## 10. Guardrails for you (Claude Code)

- Never add analytics or tracking. A backend/accounts is now allowed **only** where an
  accountability feature needs it (see §3 and PHILOSOPHY.md "Direction (2026-06-28)") —
  local-first stays the default, and crown-jewel data (mood/"feeling low"/notes) stays
  on-device or E2E-encrypted. Don't add server/accounts speculatively.
- Don't swap the inline-CSS approach for Tailwind or a CSS-in-JS library.
- Don't change the storage keys or data shapes in §4.
- Don't alter or soften the Coach "feeling low" wellbeing branch.
- Preserve the copy and design unless explicitly asked to change them.
- Ask before installing anything beyond `lucide-react` and `vite-plugin-pwa`.
- `README.md`, `REMINDERS.md`, and `rhythm.ics` are documentation/assets — leave them as-is
  (don't rewrite them or treat `rhythm.ics` as code). Keep them at the repo root.

---

## 11. Future / not in this build (context only)

Direction set 2026-06-28 (accountability pivot — see PHILOSOPHY.md "Direction (2026-06-28)").
Tracked as beads epics: `k4o` editable schedule · `pav` accountability signal · `vtm` timely
check-ins · `qbo` user-defined reminders · `l3b` commitment stakes.

- **Editable schedule (`k4o`)** — the hardcoded §6 schedule becomes a default *seed* with a
  per-user override (local-first; `rhythm:schedule` key). Foundational: the day must be the
  user's before adherence/stakes mean anything.
- **Accountability + timely check-ins (`pav`, `vtm`)** — deepen the self-report *confirmation*
  loop (which blocks happened); **no surveillance** (no calendar/location/device tracking).
- **On-device rules before AI.** Escalation matrices, persona routing, nudge selection are
  *rules* (the `pickNudge`/`heroPhase`/`dayScore` pattern) and run on-device. An LLM is only
  for the **language** layer — the adaptive Coach probe (free-text → classify → *vetted*
  resource; empathic phrasing may be model-driven, **resource titles must not be**). Penalty
  *decisions* stay rule-bounded; an LLM may propose/explain, never silently execute.
- **Reminders / notifications (`qbo`)** — user-defined, never constant pings, never fragment
  the deep block. Channel options: iOS Shortcuts/Focus + a calendar `.ics`, or web-push /
  native push once wrapped.
- **PWA → native (Capacitor) fork.** Push notifications, on-device LLM, and deeper device
  integration all converge on this one decision — make it when a real need first requires it.
- **Commitment stakes (`l3b`)** — gated on an explicit philosophy decision. Forfeit goes to a
  charity/anti-charity, **never the developer**; compassion override is mandatory (see
  PHILOSOPHY.md). Needs backend + accounts + payments + a breach-verification model.


<!-- BEGIN BEADS INTEGRATION v:1 profile:minimal hash:6cd5cc61 -->
## Beads Issue Tracker

This project uses **bd (beads)** for issue tracking. Run `bd prime` to see full workflow context and commands.

### Quick Reference

```bash
bd ready              # Find available work
bd show <id>          # View issue details
bd update <id> --claim  # Claim work
bd close <id>         # Complete work
```

### Rules

- Use `bd` for ALL task tracking — do NOT use TodoWrite, TaskCreate, or markdown TODO lists
- Run `bd prime` for detailed command reference and session close protocol
- Use `bd remember` for persistent knowledge — do NOT use MEMORY.md files

**Architecture in one line:** issues live in a local Dolt DB; sync uses `refs/dolt/data` on your git remote; `.beads/issues.jsonl` is a passive export. See https://github.com/gastownhall/beads/blob/main/docs/SYNC_CONCEPTS.md for details and anti-patterns.

## Agent Context Profiles

The managed Beads block is task-tracking guidance, not permission to override repository, user, or orchestrator instructions.

- **Conservative (default)**: Use `bd` for task tracking. Do not run git commits, git pushes, or Dolt remote sync unless explicitly asked. At handoff, report changed files, validation, and suggested next commands.
- **Minimal**: Keep tool instruction files as pointers to `bd prime`; use the same conservative git policy unless active instructions say otherwise.
- **Team-maintainer**: Only when the repository explicitly opts in, agents may close beads, run quality gates, commit, and push as part of session close. A current "do not commit" or "do not push" instruction still wins.

## Session Completion

This protocol applies when ending a Beads implementation workflow. It is subordinate to explicit user, repository, and orchestrator instructions.

1. **File issues for remaining work** - Create beads for anything that needs follow-up
2. **Run quality gates** (if code changed) - Tests, linters, builds
3. **Update issue status** - Close finished work, update in-progress items
4. **Handle git/sync by active profile**:
   ```bash
   # Conservative/minimal/default: report status and proposed commands; wait for approval.
   git status

   # Team-maintainer opt-in only, unless current instructions forbid it:
   git pull --rebase
   git push
   git status
   ```
5. **Hand off** - Summarize changes, validation, issue status, and any blocked sync/commit/push step

**Critical rules:**
- Explicit user or orchestrator instructions override this Beads block.
- Do not commit or push without clear authority from the active profile or the current user request.
- If a required sync or push is blocked, stop and report the exact command and error.
<!-- END BEADS INTEGRATION -->
