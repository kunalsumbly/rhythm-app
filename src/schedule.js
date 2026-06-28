import { Brain, Headphones, Target, Wind, Moon } from 'lucide-react';

export const PRACTICE_DEFS = [
  { id: 'deep', icon: Brain, accent: 'amber',
    office: { label: 'Guard the night deep block', detail: 'One problem only, ~1.5–2 hrs after dinner. Not three tasks crammed in — one. Stop by ~10:45 so the mind can come down.' },
    home: { label: 'Guard the morning deep block', detail: '9:00–11:30 with no commute eating the day — your one genuinely unbroken window. Phone away, hardest thing first.' } },
  { id: 'commute', icon: Headphones, accent: 'sage',
    office: { label: 'Make the commute count', detail: "Study or audio learning on the way in; decompress on the way out. Don't carry work home in your head." },
    home: { label: 'Bank the reclaimed hours', detail: 'No commute today. Spend the saved 2–3 hrs on the study slot and a real break — not on backfilling meetings.' } },
  { id: 'one', icon: Target, accent: 'amber',
    both: { label: 'Name the one outcome first', detail: 'Before Slack or email, write the single thing that must be true by tonight. Intent before the inbox sets it for you.' } },
  { id: 'recover', icon: Wind, accent: 'sage',
    office: { label: 'Take the lunch walk', detail: 'Your only daylight reset on an office day. Step out at noon — a walk and a few rounds of breathwork.' },
    home: { label: 'Keep the recovery block', detail: 'You already move morning and evening — protect it. A midday walk plus breathwork keeps the afternoon from sagging.' } },
  { id: 'winddown', icon: Moon, accent: 'sage',
    both: { label: 'Wind down before bed', detail: 'Stop deep work ~30 min before lights out. The 7–7.5 hours of sleep is the floor everything compounds on.' } },
];
export const practicesFor = (m) => PRACTICE_DEFS.map((p) => ({ id: p.id, icon: p.icon, accent: p.accent, ...(p.both || p[m]) }));

export const BLOCKS = {
  office: [
    { t: '7:00', label: 'Ritual', sub: 'Exercise + routine', kind: 'sage' },
    { t: '7:45', label: 'Commute in', sub: 'Study slot', kind: 'amber' },
    { t: '10:30', label: 'Meetings', sub: 'Syncs, stand-ups', kind: 'plain' },
    { t: '12:00', label: 'Lunch + walk', sub: 'Daylight reset', kind: 'sage' },
    { t: '13:00', label: 'Focus pocket', sub: '~1 hr, reviews', kind: 'amber' },
    { t: '15:30', label: 'Office block', sub: 'Collab + comms', kind: 'plain' },
    { t: '17:30', label: 'Commute home', sub: 'Decompress', kind: 'sage' },
    { t: '21:00', label: 'Night deep block', sub: 'One problem', kind: 'amber' },
    { t: '23:00', label: 'Wind-down', sub: 'Protect sleep', kind: 'sage' },
  ],
  home: [
    { t: '7:00', label: 'Ritual', sub: 'Exercise + routine', kind: 'sage' },
    { t: '8:00', label: 'Triage', sub: 'Light admin', kind: 'plain' },
    { t: '9:00', label: 'Deep block', sub: 'Peak, ~2.5 hrs', kind: 'amber' },
    { t: '11:30', label: 'Comms batch', sub: 'Slack + email', kind: 'plain' },
    { t: '12:30', label: 'Lunch + walk', sub: 'Reset', kind: 'sage' },
    { t: '14:00', label: 'Second focus', sub: 'Or meetings', kind: 'amber' },
    { t: '16:00', label: 'Plan / review', sub: 'Mon plan · Fri review', kind: 'plain' },
    { t: '18:30', label: 'Exercise + dinner', sub: 'Ease the day down', kind: 'sage' },
    { t: '22:30', label: 'Earlier night', sub: 'Bank the sleep', kind: 'sage' },
  ],
};
export const HERO_BLOCK = {
  office: { t: '21:00', label: 'Night deep block', sub: 'One problem only — stop by 10:45', start: 21, end: 22.75 },
  home: { t: '9:00', label: 'Morning deep block', sub: 'Your one unbroken window', start: 9, end: 11.5 },
};

// Where 'now' sits relative to today's hero block. Pure → testable, and the seam the
// time-aware Home hero + later live nudges both build on. hoursUntil is only meaningful 'before'.
export function heroPhase(now, mode) {
  const h = now.getHours() + now.getMinutes() / 60;
  const { start, end } = HERO_BLOCK[mode];
  if (h < start) return { phase: 'before', hoursUntil: start - h };
  if (h < end) return { phase: 'during', hoursUntil: 0 };
  return { phase: 'after', hoursUntil: 0 };
}

export const ARC = {
  office: { pts: [[7, .30], [8, .55], [8.75, .40], [10, .55], [10.75, .62], [12, .45], [13, .52], [14, .50], [15.5, .60], [17, .42], [18.25, .30], [19.5, .50], [21, .74], [22.5, .50], [23.75, .25]],
    markers: [{ t: 21, e: .74, label: 'Night peak — deep work', accent: 'amber', dy: -12 }, { t: 12, e: .45, label: 'Lunch reset', accent: 'sage', dy: 20 }] },
  home: { pts: [[7, .35], [8, .60], [9.25, .88], [10.25, .96], [11.5, .74], [12.5, .55], [14, .60], [15.5, .55], [17, .45], [18.5, .40], [20.5, .50], [22.5, .30]],
    markers: [{ t: 10.25, e: .96, label: 'Peak — deep work', accent: 'amber', dy: -12 }, { t: 12.5, e: .55, label: 'Lunch reset', accent: 'sage', dy: 20 }] },
};
export const toMin = (t) => { const [h, m] = String(t).split(':').map(Number); return (h || 0) * 60 + (m || 0); };

export const VX = (t) => 44 + ((t - 7) / 17) * 712;
export const VY = (e) => 168 - e * 132;
export const TICKS = [[7, '7a'], [10, '10a'], [13, '1p'], [16, '4p'], [19, '7p'], [22, '10p']];
export function smoothPath(pts) {
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`;
  }
  return d;
}

// One calm, contextual nudge for the top of Today, or null. Pure → testable.
// Emotional low-run cue wins (routes to Coach); else a late wind-down reminder; else nothing.
// Deep-block timing is the hero's job — not duplicated here. Never pings, never guilt.
const WINDDOWN = { office: 23, home: 22.5 };
export function pickNudge(now, mode, feels) {
  const recent = lastNDates(4).map((d) => feels[d]).filter((e) => e && (e.agenda !== undefined || e.energy !== undefined));
  if (recent.length >= 2 && recent.filter((e) => dayScore(e) < 2).length >= 2)
    return { text: 'The last few days have felt heavy. Be kind to yourself — Coach can help if it lingers.', to: 'coach', accent: 'clay' };
  const h = now.getHours() + now.getMinutes() / 60;
  if (h >= WINDDOWN[mode])
    return { text: 'Wind-down time — ease off deep work and protect the sleep.', to: null, accent: 'sage' };
  return null;
}

export const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const todayKey = () => fmt(new Date());
export const lastNDates = (n) => { const o = []; for (let i = n - 1; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); o.push(fmt(d)); } return o; };
export const isOfficeDay = (date) => [2, 3, 4].includes(date.getDay());

export const CHECKS = [
  { field: 'agenda', q: 'Whose agenda ran today?', opts: ['I drove it', 'Mixed', 'It drove me'] },
  { field: 'energy', q: 'The tank, right now?', opts: ['Charged', 'Okay', 'Running low'] },
];

export const dayScore = (e) => CHECKS.reduce((s, c) => s + (e && e[c.field] !== undefined ? 2 - e[c.field] : 0), 0);
