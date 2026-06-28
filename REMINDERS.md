# Reminders & cues

How Rhythm gets *adhered to* — the layer that lives outside the app, on iOS and in your
calendar. The app holds the structure; this holds the nudges.

## Principle: two different tools for two different jobs

- **Reminders** fire at a *time or place* to trigger an *action*. Keep them few — every
  reminder you routinely dismiss trains you to ignore all of them.
- **Cues** are felt, not scheduled. You can't set an alarm for "I feel reactive." A cue needs
  a recurring moment of *noticing* (the daily check-in at shutdown), a body signal you learn to
  read (jaw, shoulders, doom-scroll, short fuse), and a *pre-decided* response so noticing leads
  to action instead of guilt.

The scaffolding should **fade**: the aim is to build your own internal cue, not a permanent
dependence on the app pinging you.

---

## 1. Calendar holds — `rhythm.ics`

Import `rhythm.ics` into Apple Calendar to drop in the recurring blocks that vanish if you don't
defend them. Times are Sydney time; daylight saving is handled.

- **iPhone/iPad:** tap the file → open from Files (or AirDrop/email it to yourself) → choose an
  **iCloud** calendar (not "On My iPhone") → Add All. iCloud is what syncs it to all devices.
- **Mac:** Calendar → File → Import → pick an iCloud calendar.
- **Tip:** make a calendar called "Rhythm" and import into it, so the whole rhythm is one
  toggle you can show/hide/recolour — and delete cleanly if you ever start over.

What's inside: morning deep block (Mon/Fri), night deep block + study slot (Tue–Thu), both lunch
walks, Monday plan, Friday review, and the office-day wind-down. The deep blocks and wind-down
carry a 5-minute reminder.

---

## 2. The three iOS setups worth doing

**Focus mode = environment as reminder (the strongest one).**
Create a "Deep Work" Focus and automate it to turn on during your calendar deep blocks. It
silences Slack and notifications on its own, so the schedule enforces itself — a block that goes
quiet beats any nag.

**Location reminder leaving work (the highest-leverage nudge).**
In Apple Reminders: "when I leave Work, remind me — *name tomorrow's one problem*." The night
block dies most often from a blank start; deciding the one problem on the commute home means 9pm
is "start," not "decide." A location trigger fits this better than a clock alarm.

**Sleep Schedule + Wind Down (the bed boundary).**
Set this in the Health app rather than a wind-down alarm. It dims the phone and shifts to night
mode at ~10:45, protecting the edge between deep work and sleep — an environmental cue, not a
beep you swipe away.

That's it. The calendar handles block start-times; resist adding more.

---

## 3. The daily cue — anchor it to shutdown

The app's daily check-in *is* the felt cue's home. Anchor it to a transition you never skip:
open Rhythm at shutdown → two taps (whose agenda ran today / the tank right now) → one line
(what you'll protect tomorrow) → close the laptop. That sequence becomes the edge between work
and home.

Write your **if-then** into the Monday-plan event's notes, e.g.:
> *If the check-ins go clay — the inbox drove me, or my own practices were first to go — then
> next week I protect [the one block that matters most] and nothing else has to be perfect.*

---

## Why not nudge every 25 minutes

A notification every 25 minutes *is itself an interruption* — and interruptions are exactly what
the deep blocks exist to keep out (≈20 min to regain focus each time). Pomodoro works because
breaks land at boundaries you chose, not as surprise check-ins. So nudges belong at
**transitions and unstructured time**, never inside a deep block. During focus, the app stays
silent and Focus mode silences everything else.

Real recurring push needs native notifications, which a PWA can't reliably do in the background.
That's a **Capacitor wrapper** decision for later — and only if, after weeks of real use,
notification-driven engagement proves to be the thing that keeps you on track.
