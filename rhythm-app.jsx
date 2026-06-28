import React, { useState, useEffect, useMemo } from 'react';
import {
  Home as HomeIcon, Sun, CalendarRange, Compass, Shield, Brain, Headphones, Target, Wind, Moon,
  Check, Building2, ArrowRight, ArrowLeft, RotateCcw, BookOpen, Lightbulb, Sparkles,
  PlayCircle, Zap, BatteryLow, Layers, Heart, CloudRain,
} from 'lucide-react';

/* ============================== DATA ============================== */
const PRACTICE_DEFS = [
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
const practicesFor = (m) => PRACTICE_DEFS.map((p) => ({ id: p.id, icon: p.icon, accent: p.accent, ...(p.both || p[m]) }));

const BLOCKS = {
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
const HERO_BLOCK = {
  office: { t: '21:00', label: 'Night deep block', sub: 'One problem only — stop by 10:45' },
  home: { t: '9:00', label: 'Morning deep block', sub: 'Your one unbroken window' },
};

const ARC = {
  office: { pts: [[7, .30], [8, .55], [8.75, .40], [10, .55], [10.75, .62], [12, .45], [13, .52], [14, .50], [15.5, .60], [17, .42], [18.25, .30], [19.5, .50], [21, .74], [22.5, .50], [23.75, .25]],
    markers: [{ t: 21, e: .74, label: 'Night peak — deep work', accent: 'amber', dy: -12 }, { t: 12, e: .45, label: 'Lunch reset', accent: 'sage', dy: 20 }] },
  home: { pts: [[7, .35], [8, .60], [9.25, .88], [10.25, .96], [11.5, .74], [12.5, .55], [14, .60], [15.5, .55], [17, .45], [18.5, .40], [20.5, .50], [22.5, .30]],
    markers: [{ t: 10.25, e: .96, label: 'Peak — deep work', accent: 'amber', dy: -12 }, { t: 12.5, e: .55, label: 'Lunch reset', accent: 'sage', dy: 20 }] },
};
const VX = (t) => 44 + ((t - 7) / 17) * 712;
const VY = (e) => 168 - e * 132;
const TICKS = [[7, '7a'], [10, '10a'], [13, '1p'], [16, '4p'], [19, '7p'], [22, '10p']];
function smoothPath(pts) {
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

const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const todayKey = () => fmt(new Date());
const lastNDates = (n) => { const o = []; for (let i = n - 1; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); o.push(fmt(d)); } return o; };
const isOfficeDay = (date) => [2, 3, 4].includes(date.getDay());

const CHECKS = [
  { field: 'agenda', q: 'Whose agenda ran today?', opts: ['I drove it', 'Mixed', 'It drove me'] },
  { field: 'energy', q: 'The tank, right now?', opts: ['Charged', 'Okay', 'Running low'] },
];

const CATS = {
  start: { label: "I can't get started", icon: PlayCircle, accent: 'amber',
    probe: { q: 'When you sit down to start, it\u2019s mostly\u2026', opts: [{ t: "I don't know where to begin", to: null }, { t: 'It feels heavy or unpleasant', to: null }, { t: 'I get distracted within minutes', to: 'distract' }] },
    root: 'Avoidance, not laziness',
    reframe: 'The task is vague, aversive, or too big, so starting feels like a cliff. Avoidance is information about the task, not a verdict on you.',
    tryNow: 'Shrink the on-ramp. Commit to 10 minutes on the smallest first slice — open the file, write the signature. Starting is the whole fight.',
    resources: [{ type: 'Book', icon: BookOpen, title: 'Atomic Habits', by: 'James Clear — frictionless first steps' }, { type: 'Listen', icon: Headphones, title: 'Deep Questions', by: 'Cal Newport\u2019s podcast' }, { type: 'Idea', icon: Lightbulb, title: '\u201CResistance\u201D', by: 'Pressfield, The War of Art' }],
    fit: 'Decide the one problem on your commute home, so 9pm is start, never decide.' },
  distract: { label: 'I start, then get pulled away', icon: Zap, accent: 'amber',
    probe: { q: 'What pulls you, most often?', opts: [{ t: 'Slack / notifications', to: null }, { t: 'My own wandering mind', to: null }, { t: 'People interrupting', to: null }] },
    root: 'Your environment is winning',
    reframe: 'Attention leaks faster than you can refill it. Every interruption costs ~20 minutes of re-entry, so a quick check is never quick.',
    tryNow: 'One tab, phone in another room, Focus mode on. Protect the re-entry cost, not just the minutes.',
    resources: [{ type: 'Book', icon: BookOpen, title: 'Deep Work', by: 'Cal Newport' }, { type: 'Listen', icon: Headphones, title: 'Huberman Lab', by: 'focus, dopamine & attention' }, { type: 'Idea', icon: Lightbulb, title: '\u201CAttention residue\u201D', by: 'Sophie Leroy' }],
    fit: 'This is what your Deep Work Focus automation is for — the night block needs it too.' },
  drained: { label: "I'm just too drained", icon: BatteryLow, accent: 'sage',
    probe: { q: 'The drain feels mostly\u2026', opts: [{ t: 'Physical — tired, foggy', to: null }, { t: 'Mental — fried from switching', to: null }, { t: 'Both, most days', to: 'low' }] },
    root: 'A fuel problem, not a time problem',
    reframe: 'You can\u2019t out-discipline under-recovery. When the tank is empty, willpower just borrows against tomorrow.',
    tryNow: 'Protect sleep first — tighten the wind-down boundary. Put the hardest task in your real peak, not the leftover hours.',
    resources: [{ type: 'Book', icon: BookOpen, title: 'Why We Sleep', by: 'Matthew Walker' }, { type: 'Listen', icon: Headphones, title: 'Huberman Lab', by: 'the sleep toolkit episodes' }, { type: 'Idea', icon: Lightbulb, title: 'Chronotypes', by: '\u201CWhen\u201D by Daniel Pink' }],
    fit: 'Your night block ends before bed by design. If drained, tighten that guardrail first.' },
  overloaded: { label: 'Too much on my plate', icon: Layers, accent: 'sage',
    probe: { q: 'Where\u2019s the volume coming from?', opts: [{ t: 'I keep saying yes', to: null }, { t: 'Work keeps expanding', to: null }, { t: "Can't tell what matters most", to: null }] },
    root: 'Volume, not focus',
    reframe: 'No system survives an over-full plate. The issue isn\u2019t how you work, it\u2019s how much. Something has to visibly come off.',
    tryNow: 'Name the one outcome that matters this week. Let the rest be openly \u201Cnot now,\u201D not silently dropped.',
    resources: [{ type: 'Book', icon: BookOpen, title: 'Essentialism', by: 'Greg McKeown' }, { type: 'Listen', icon: Headphones, title: 'Deep Dive', by: 'Ali Abdaal on prioritisation' }, { type: 'Idea', icon: Lightbulb, title: 'Four Thousand Weeks', by: 'Oliver Burkeman' }],
    fit: 'Your Friday review is the place to cut, not only to plan.' },
  meaning: { label: "I don't see the point", icon: Compass, accent: 'amber',
    probe: { q: 'The flatness is about\u2026', opts: [{ t: 'This project specifically', to: null }, { t: 'Work in general lately', to: null }, { t: 'Hard to say — just grey', to: 'low' }] },
    root: 'A why-gap',
    reframe: 'Motivation follows clarity of why. When work feels cut off from what you value, the tank reads empty even when rested.',
    tryNow: 'Reconnect the task to its one-step-removed why — this migration builds the skills, the skills build the path you want.',
    resources: [{ type: 'Book', icon: BookOpen, title: 'Drive', by: 'Daniel Pink' }, { type: 'Listen', icon: Headphones, title: 'The Tim Ferriss Show', by: 'building a life\u2019s work' }, { type: 'Idea', icon: Lightbulb, title: "Man's Search for Meaning", by: 'Viktor Frankl' }],
    fit: 'Tie your study slot to where you want to be, not just the job in front of you.' },
  perfect: { label: 'I keep beating myself up', icon: Heart, accent: 'sage',
    probe: { q: 'The harsh voice shows up when\u2026', opts: [{ t: 'I miss a block or a day', to: null }, { t: 'The work isn\u2019t good enough', to: null }, { t: 'I compare to others', to: null }] },
    root: 'All-or-nothing thinking',
    reframe: 'One missed block becomes \u201CI\u2019ve blown it,\u201D so you abandon the week. The harsh voice acts like a saboteur, not a standard-keeper.',
    tryNow: 'Never miss twice. One miss is noise. Skip the guilt loop and protect the next block — that\u2019s the whole repair.',
    resources: [{ type: 'Book', icon: BookOpen, title: 'Self-Compassion', by: 'Kristin Neff' }, { type: 'Listen', icon: Headphones, title: 'Ten Percent Happier', by: 'Dan Harris on the inner critic' }, { type: 'Idea', icon: Lightbulb, title: '\u201CNever miss twice\u201D', by: 'James Clear' }],
    fit: 'This is why the check-in says: don\u2019t redesign the week, just keep one promise.' },
};
const LOW = { label: 'Honestly, I just feel low', icon: CloudRain, accent: 'clay',
  probe: { q: 'Has this been around a while?', opts: [{ t: 'Just today / this week', k: 'recent' }, { t: 'A couple of weeks or more', k: 'ongoing' }, { t: 'Things I enjoy feel grey too', k: 'ongoing' }] } };

/* ============================== APP ============================== */
export default function App() {
  const [tab, setTab] = useState('home');
  const [mode, setMode] = useState(isOfficeDay(new Date()) ? 'office' : 'home');
  const [done, setDone] = useState([]);
  const [history, setHistory] = useState({});
  const [feels, setFeels] = useState({});

  useEffect(() => {
    (async () => {
      try { const r = await window.storage.get(`rhythm:day:${todayKey()}`); if (r && r.value) setDone(JSON.parse(r.value)); } catch (_) {}
      try { const h = await window.storage.get('rhythm:history'); if (h && h.value) setHistory(JSON.parse(h.value)); } catch (_) {}
      try { const w = await window.storage.get('rhythm:feels'); if (w && w.value) setFeels(JSON.parse(w.value)); } catch (_) {}
    })();
  }, []);

  const toggle = async (id) => {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id];
    setDone(next);
    const nh = { ...history, [todayKey()]: next.length }; setHistory(nh);
    try { await window.storage.set(`rhythm:day:${todayKey()}`, JSON.stringify(next)); } catch (_) {}
    try { await window.storage.set('rhythm:history', JSON.stringify(nh)); } catch (_) {}
  };
  const setFeel = async (field, val) => {
    const k = todayKey(); const cur = feels[k] || {};
    const v = cur[field] === val ? undefined : val;
    const next = { ...feels, [k]: { ...cur, [field]: v } }; setFeels(next);
    try { await window.storage.set('rhythm:feels', JSON.stringify(next)); } catch (_) {}
  };
  const setNote = async (text) => {
    const k = todayKey(); const cur = feels[k] || {};
    const next = { ...feels, [k]: { ...cur, note: text } }; setFeels(next);
    try { await window.storage.set('rhythm:feels', JSON.stringify(next)); } catch (_) {}
  };

  const practices = useMemo(() => practicesFor(mode), [mode]);
  const charge = done.length / practices.length;
  const curFeel = feels[todayKey()] || {};
  const dayScore = (e) => CHECKS.reduce((s, c) => s + (e && e[c.field] !== undefined ? 2 - e[c.field] : 0), 0);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const dateLabel = new Date().toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="app">
      <style>{CSS}</style>
      <div className="screen">
        {tab === 'home' && <HomeScreen {...{ greeting, dateLabel, mode, charge, done, practices, feels, dayScore, setTab, curFeel }} />}
        {tab === 'today' && <TodayScreen {...{ mode, setMode, dateLabel, charge, done, practices, toggle, curFeel, setFeel, setNote, feels, dayScore }} />}
        {tab === 'week' && <WeekScreen />}
        {tab === 'coach' && <CoachScreen />}
      </div>
      <nav className="tabbar">
        {[['home', HomeIcon, 'Home'], ['today', Sun, 'Today'], ['week', CalendarRange, 'Week'], ['coach', Compass, 'Coach']].map(([id, Icon, label]) => (
          <button key={id} className={`tab ${tab === id ? 'on' : ''}`} onClick={() => setTab(id)} aria-label={label}>
            <Icon size={20} strokeWidth={tab === id ? 2.2 : 1.7} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

/* ---------- HOME ---------- */
function HomeScreen({ greeting, dateLabel, mode, charge, done, practices, feels, dayScore, setTab, curFeel }) {
  const ringC = 2 * Math.PI * 22;
  const hero = HERO_BLOCK[mode];
  const heroDone = done.includes('deep');
  return (
    <div className="pad">
      <div className="hm-top">
        <div>
          <div className="hm-eyebrow">{dateLabel}</div>
          <h1 className="hm-greet">{greeting}, Kunal</h1>
        </div>
        <span className={`hm-badge ${mode}`}>{mode === 'office' ? <Building2 size={13} /> : <HomeIcon size={13} />}{mode === 'office' ? 'Office day' : 'Home day'}</span>
      </div>

      <div className="hm-hero" onClick={() => setTab('today')}>
        <div className="hm-hero-tag"><Brain size={13} /> Today\u2019s one block to protect</div>
        <div className="hm-hero-main">
          <span className="hm-hero-time">{hero.t}</span>
          <span className="hm-hero-label">{hero.label}</span>
        </div>
        <div className="hm-hero-sub">{hero.sub}</div>
        <div className={`hm-hero-state ${heroDone ? 'done' : ''}`}>{heroDone ? <><Check size={13} strokeWidth={3} /> protected today</> : 'not yet — open Today'}</div>
      </div>

      <div className="hm-row">
        <div className="hm-charge">
          <svg viewBox="0 0 56 56" width="58" height="58">
            <circle cx="28" cy="28" r="22" className="ring-bg" />
            <circle cx="28" cy="28" r="22" className="ring-fg" strokeDasharray={ringC} strokeDashoffset={ringC * (1 - charge)} transform="rotate(-90 28 28)" />
          </svg>
          <div className="hm-charge-tx"><strong>{done.length}/{practices.length}</strong><span>protected</span></div>
        </div>
        <button className="hm-quick" onClick={() => setTab('coach')}>
          <Compass size={17} /><span>Something\u2019s off?</span><ArrowRight size={14} className="hm-quick-arrow" />
        </button>
      </div>

      <div className="hm-trend-card">
        <div className="hm-trend-head"><span>How the last two weeks felt</span></div>
        <div className="ci-trend">
          {lastNDates(14).map((d) => {
            const e = feels[d]; const has = e && (e.agenda !== undefined || e.energy !== undefined);
            const sc = dayScore(e); const lvl = !has ? 'none' : sc >= 4 ? 'good' : sc >= 2 ? 'mid' : 'low';
            return <span key={d} className={`tr-dot tr-${lvl}${d === todayKey() ? ' now' : ''}`} title={`${d}: ${has ? sc + '/4' : '—'}`} />;
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------- TODAY ---------- */
function TodayScreen({ mode, setMode, dateLabel, charge, done, practices, toggle, curFeel, setFeel, setNote, feels, dayScore }) {
  const arc = ARC[mode];
  const vpts = arc.pts.map(([t, e]) => [VX(t), VY(e)]);
  const linePath = smoothPath(vpts);
  const areaPath = `${linePath} L ${vpts[vpts.length - 1][0]},186 L ${vpts[0][0]},186 Z`;
  const ringC = 2 * Math.PI * 22;
  const bothAnswered = curFeel.agenda !== undefined && curFeel.energy !== undefined;
  const cueLive = curFeel.agenda === 2 || curFeel.energy === 2;
  const checkMsg = !bothAnswered ? 'Two taps at shutdown. Naming the day is how the cue becomes something you can act on.'
    : cueLive ? 'Cue\u2019s live. Don\u2019t fix the whole week tonight — just protect tomorrow\u2019s one block.'
    : (curFeel.agenda === 0 && curFeel.energy === 0) ? 'Good day — you drove it and the tank held. Note what made it land.'
    : 'Solid enough. Pick the one thing below that would make tomorrow lighter.';

  return (
    <div className="pad">
      <div className="sc-head"><h2 className="sc-title">Today</h2><span className="sc-date">{dateLabel}</span></div>

      <div className="rh-toggle">
        <button className={mode === 'office' ? 'on' : ''} onClick={() => setMode('office')}><Building2 size={15} /> Office <em>Tue–Thu</em></button>
        <button className={mode === 'home' ? 'on' : ''} onClick={() => setMode('home')}><HomeIcon size={15} /> Home <em>Mon · Fri</em></button>
      </div>

      <div className="rh-card">
        <div className="rh-card-head"><span className="rh-label">The day\u2019s arc</span>
          <span className="hm-charge sm">
            <svg viewBox="0 0 56 56" width="34" height="34"><circle cx="28" cy="28" r="22" className="ring-bg" /><circle cx="28" cy="28" r="22" className="ring-fg" strokeDasharray={ringC} strokeDashoffset={ringC * (1 - charge)} transform="rotate(-90 28 28)" /></svg>
            <strong>{done.length}/{practices.length}</strong>
          </span>
        </div>
        <svg viewBox="0 0 800 210" className="arc-svg" preserveAspectRatio="xMidYMid meet" key={mode}>
          <defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--amber)" stopOpacity="0.30" /><stop offset="100%" stopColor="var(--amber)" stopOpacity="0" /></linearGradient></defs>
          <line x1="44" y1="186" x2="756" y2="186" className="axis" />
          {TICKS.map(([t, lab]) => (<g key={t}><line x1={VX(t)} y1="186" x2={VX(t)} y2="191" className="axis" /><text x={VX(t)} y="204" className="tick">{lab}</text></g>))}
          <path d={areaPath} fill="url(#fill)" className="arc-area" />
          <path d={linePath} className="arc-line" pathLength="1" fill="none" />
          {arc.markers.map((m, i) => (<g key={i}><circle cx={VX(m.t)} cy={VY(m.e)} r="4.5" className={`dot dot-${m.accent}`} /><text x={VX(m.t)} y={VY(m.e) + m.dy} className={`mark mark-${m.accent}`}>{m.label}</text></g>))}
        </svg>
        <div className="rh-blocks">{BLOCKS[mode].map((b) => (<div key={b.t} className={`block block-${b.kind}`}><span className="block-t">{b.t}</span><span className="block-l">{b.label}</span><span className="block-s">{b.sub}</span></div>))}</div>
      </div>

      <div className="rh-card">
        <div className="rh-card-head"><span className="rh-label">Keystone practices</span><span className="rh-sub">check as you go</span></div>
        <ul className="rh-list">
          {practices.map((p) => { const Icon = p.icon; const on = done.includes(p.id); return (
            <li key={p.id}><button className={`practice ${on ? 'on' : ''} acc-${p.accent}`} onClick={() => toggle(p.id)} aria-pressed={on}>
              <span className="pr-box"><Check size={15} strokeWidth={3} /></span>
              <span className="pr-icon"><Icon size={18} strokeWidth={1.75} /></span>
              <span className="pr-text"><span className="pr-label">{p.label}</span><span className="pr-detail">{p.detail}</span></span>
            </button></li>); })}
        </ul>
      </div>

      <div className="rh-card checkin">
        <div className="rh-card-head"><span className="rh-label"><Compass size={14} /> Daily check-in</span><span className="rh-sub">at shutdown</span></div>
        {CHECKS.map((c) => (
          <div className="ci-q" key={c.field}><span className="ci-prompt">{c.q}</span>
            <div className="seg">{c.opts.map((o, i) => (<button key={i} className={`seg-b lvl${i} ${curFeel[c.field] === i ? 'on' : ''}`} aria-pressed={curFeel[c.field] === i} onClick={() => setFeel(c.field, i)}>{o}</button>))}</div>
          </div>))}
        <p className={`ci-msg ${cueLive ? 'live' : ''}`}>{checkMsg}</p>
        <div className="ci-note"><label htmlFor="nt">One thing you\u2019ll protect tomorrow</label>
          <input id="nt" type="text" value={curFeel.note || ''} onChange={(e) => setNote(e.target.value)} placeholder="e.g. the 9am deep block, no matter what" maxLength={120} /></div>
        <div className="ci-trend">{lastNDates(14).map((d) => { const e = feels[d]; const has = e && (e.agenda !== undefined || e.energy !== undefined); const sc = dayScore(e); const lvl = !has ? 'none' : sc >= 4 ? 'good' : sc >= 2 ? 'mid' : 'low'; return <span key={d} className={`tr-dot tr-${lvl}${d === todayKey() ? ' now' : ''}`} title={`${d}: ${has ? sc + '/4' : '—'}`} />; })}<span className="tr-cap">14 days</span></div>
      </div>
    </div>
  );
}

/* ---------- WEEK ---------- */
function WeekScreen() {
  return (
    <div className="pad">
      <div className="sc-head"><h2 className="sc-title">The week</h2><span className="sc-date">two shapes</span></div>
      <div className="rh-card">
        <div className="rh-card-head"><span className="rh-label"><CalendarRange size={14} /> Cadence</span></div>
        <div className="cadence">
          <div className="cad"><span className="cad-day"><HomeIcon size={12} /> Mon &amp; Fri — home</span><p>Your deep-work days. Unbroken mornings, no commute — stack the heavy thinking here. Monday (fast day) opens with planning; Friday closes with review.</p></div>
          <div className="cad"><span className="cad-day"><Building2 size={12} /> Tue–Thu — office</span><p>Collaboration days. Let meetings own the middle. One focused night block carries your deep task; the commute carries your study.</p></div>
        </div>
      </div>
      <div className="rh-card">
        <div className="rh-card-head"><span className="rh-label"><Shield size={14} /> Guardrails</span></div>
        <ul className="rails">
          {["Stack heavy deep work on Mon & Fri — don't fight the office for four hours it won't give you.",
            'On office days, let the afternoon be collaboration; let the night block carry one deep task, not three.',
            'Commute in is for input — study, audio. Commute home is for decompression.',
            'Stop deep work ~30 min before bed. The 7–7.5 hours of sleep is the floor everything compounds on.',
            'The lunch walk is non-negotiable on office days — your only daylight reset.'].map((g, i) => (<li key={i}><span className="rail-i" /><span>{g}</span></li>))}
        </ul>
      </div>
      <div className="rh-foot"><Sparkles size={14} /><span>Aim for charged, not full. A day where your one deep block and your recovery both happen is a good day.</span></div>
    </div>
  );
}

/* ---------- COACH ---------- */
function CoachScreen() {
  const [step, setStep] = useState('pick');
  const [catId, setCatId] = useState(null);
  const [probe, setProbe] = useState(null);
  const reset = () => { setStep('pick'); setCatId(null); setProbe(null); };
  const pick = (id) => { setCatId(id); setProbe(null); setStep('probe'); };
  const onProbe = (opt) => { if (catId !== 'low' && opt.to) { setCatId(opt.to); setProbe(null); setStep('probe'); return; } setProbe(opt); setStep('result'); };
  const cat = catId === 'low' ? LOW : CATS[catId];

  return (
    <div className="pad">
      <div className="sc-head"><h2 className="sc-title">Coach</h2><span className="sc-date">what\u2019s in the way?</span></div>

      {step === 'pick' && (
        <>
          <p className="co-intro">When a block keeps slipping, the reason matters more than the willpower. Name it, and the help gets specific.</p>
          <div className="dg-grid">
            {[...Object.keys(CATS), 'low'].map((id) => { const c = id === 'low' ? LOW : CATS[id]; const Icon = c.icon; return (
              <button key={id} className={`dg-opt acc-${c.accent}`} onClick={() => pick(id)}><span className="dg-opt-i"><Icon size={18} strokeWidth={1.75} /></span><span className="dg-opt-l">{c.label}</span></button>); })}
          </div>
        </>
      )}

      {step === 'probe' && cat && (
        <div className="dg-card">
          <button className="dg-back" onClick={reset}><ArrowLeft size={14} /> back</button>
          <div className={`dg-chip acc-${cat.accent}`}><cat.icon size={14} /> {cat.label}</div>
          <p className="dg-probe-q">{cat.probe.q}</p>
          <div className="dg-probe-opts">{cat.probe.opts.map((o, i) => (<button key={i} className="dg-probe-b" onClick={() => onProbe(o)}>{o.t}</button>))}</div>
        </div>
      )}

      {step === 'result' && catId === 'low' && (
        <div className="dg-card dg-low">
          <button className="dg-back" onClick={reset}><ArrowLeft size={14} /> back</button>
          <div className="dg-chip clay"><CloudRain size={14} /> Feeling low</div>
          {probe && probe.k === 'ongoing' ? (<>
            <p className="dg-low-lead">A low stretch that\u2019s hung around for a couple of weeks — or that\u2019s draining the colour out of things you used to enjoy — is worth taking seriously, and it\u2019s genuinely not something a schedule is built to fix. That\u2019s not a failure of yours.</p>
            <p className="dg-low-body">The most useful next step isn\u2019t a productivity tweak — it\u2019s talking it through with someone: a GP, a counsellor, or a person you trust. You don\u2019t have to push through it alone.</p>
            <div className="dg-low-cta">If it would help, ask Claude to find current support options near you in Australia.</div>
          </>) : (<>
            <p className="dg-low-lead">Some days just sit heavy, and that\u2019s allowed. A flat day isn\u2019t a broken rhythm — pushing harder is usually the wrong answer.</p>
            <p className="dg-low-body">Lighten the load on purpose today: do the one thing that matters, take the walk, let the rest wait. If the heaviness keeps showing up over the next couple of weeks, that\u2019s worth talking through with someone you trust or a GP.</p>
            <div className="dg-low-cta">No streak to protect today. Just be a bit kind to yourself.</div>
          </>)}
        </div>
      )}

      {step === 'result' && catId !== 'low' && cat && (
        <div className="dg-card">
          <button className="dg-back" onClick={reset}><ArrowLeft size={14} /> back</button>
          <div className={`dg-chip acc-${cat.accent}`}><cat.icon size={14} /> {cat.label}</div>
          <div className="dg-root-name">Likely root: <strong>{cat.root}</strong></div>
          <p className="dg-reframe">{cat.reframe}</p>
          <div className="dg-try"><span className="dg-try-tag">Try now</span><p>{cat.tryNow}</p></div>
          <div className="dg-res">{cat.resources.map((r, i) => { const RI = r.icon; return (<div key={i} className="dg-res-row"><span className="dg-res-i"><RI size={15} strokeWidth={1.9} /></span><span className="dg-res-tx"><span className="dg-res-type">{r.type}</span><span className="dg-res-title">{r.title}</span><span className="dg-res-by">{r.by}</span></span></div>); })}</div>
          <div className="dg-fit"><span>In your rhythm</span>{cat.fit}</div>
          <button className="dg-restart" onClick={reset}><RotateCcw size={13} /> Something else is in the way</button>
        </div>
      )}
    </div>
  );
}

/* ============================== STYLES ============================== */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');
.app{
  --bg:#131D1B; --surface:#1B2926; --surface2:#213430; --line:#2C413C;
  --ink:#ECE7DA; --muted:#93A69E; --amber:#E2A65A; --sage:#84B6A1; --clay:#CC7A53;
  --display:'Space Grotesk',sans-serif; --body:'IBM Plex Sans',sans-serif; --mono:'IBM Plex Mono',monospace;
  font-family:var(--body); color:var(--ink); background:var(--bg); line-height:1.5;
  max-width:430px; margin:0 auto; height:min(820px,90vh); display:flex; flex-direction:column;
  border:1px solid var(--line); border-radius:28px; overflow:hidden; position:relative;
}
.app *{box-sizing:border-box;}
.screen{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;}
.screen::-webkit-scrollbar{width:0;}
.pad{padding:26px 20px 28px;}

/* tabbar */
.tabbar{flex:0 0 auto;display:flex;background:rgba(19,29,27,.92);backdrop-filter:blur(12px);border-top:1px solid var(--line);padding:8px 6px calc(8px + env(safe-area-inset-bottom));}
.tab{flex:1;background:none;border:none;color:var(--muted);display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px 0;cursor:pointer;font-family:var(--body);transition:color .18s;}
.tab span{font-size:10.5px;letter-spacing:.02em;}
.tab.on{color:var(--amber);}
.tab:focus-visible{outline:2px solid var(--sage);outline-offset:-2px;border-radius:8px;}

/* home */
.hm-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:20px;}
.hm-eyebrow{font-family:var(--mono);font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--sage);margin-bottom:6px;}
.hm-greet{font-family:var(--display);font-weight:600;font-size:27px;letter-spacing:-.02em;margin:0;line-height:1.05;}
.hm-badge{flex:0 0 auto;display:inline-flex;align-items:center;gap:5px;font-family:var(--mono);font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;border:1px solid var(--line);border-radius:999px;padding:6px 11px;color:var(--amber);}
.hm-badge.home{color:var(--sage);}

.hm-hero{background:linear-gradient(135deg,var(--surface2),var(--surface));border:1px solid var(--line);border-top:2px solid var(--amber);border-radius:16px;padding:18px 20px;margin-bottom:14px;cursor:pointer;transition:transform .15s;}
.hm-hero:active{transform:scale(.99);}
.hm-hero-tag{display:inline-flex;align-items:center;gap:6px;font-family:var(--mono);font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--amber);margin-bottom:12px;}
.hm-hero-main{display:flex;align-items:baseline;gap:12px;}
.hm-hero-time{font-family:var(--mono);font-size:15px;color:var(--muted);}
.hm-hero-label{font-family:var(--display);font-weight:600;font-size:21px;}
.hm-hero-sub{color:var(--muted);font-size:13px;margin-top:4px;}
.hm-hero-state{margin-top:12px;display:inline-flex;align-items:center;gap:6px;font-size:12px;font-family:var(--mono);color:var(--muted);}
.hm-hero-state.done{color:var(--sage);}

.hm-row{display:flex;gap:12px;margin-bottom:14px;}
.hm-charge{display:flex;align-items:center;gap:12px;background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:12px 16px;}
.hm-charge.sm{padding:0;border:none;background:none;gap:7px;}
.ring-bg{fill:none;stroke:var(--line);stroke-width:5;}
.ring-fg{fill:none;stroke:var(--amber);stroke-width:5;stroke-linecap:round;transition:stroke-dashoffset .6s cubic-bezier(.4,0,.2,1);}
.hm-charge-tx{display:flex;flex-direction:column;}
.hm-charge-tx strong{font-family:var(--display);font-size:18px;font-weight:600;}
.hm-charge-tx span{font-size:11px;color:var(--muted);}
.hm-charge.sm strong{font-family:var(--mono);font-size:13px;color:var(--muted);}
.hm-quick{flex:1;display:flex;align-items:center;gap:10px;background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:12px 16px;color:var(--ink);font-family:var(--display);font-weight:500;font-size:14px;cursor:pointer;transition:border-color .18s;}
.hm-quick:hover{border-color:var(--sage);}
.hm-quick svg:first-child{color:var(--sage);}
.hm-quick-arrow{margin-left:auto;color:var(--muted);}

.hm-trend-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:15px 16px;}
.hm-trend-head span{font-family:var(--mono);font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);}
.hm-trend-card .ci-trend{margin-top:12px;padding-top:0;border-top:none;gap:6px;}

/* screen headers */
.sc-head{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:18px;}
.sc-title{font-family:var(--display);font-weight:600;font-size:26px;letter-spacing:-.02em;margin:0;}
.sc-date{font-family:var(--mono);font-size:11px;color:var(--muted);letter-spacing:.04em;}
.co-intro{color:var(--muted);font-size:14px;margin:0 0 18px;}

/* toggle */
.rh-toggle{display:flex;gap:8px;margin-bottom:16px;}
.rh-toggle button{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;background:var(--surface);border:1px solid var(--line);border-radius:11px;padding:10px;color:var(--muted);font-family:var(--display);font-weight:500;font-size:13.5px;cursor:pointer;transition:all .2s;}
.rh-toggle button em{font-style:normal;font-family:var(--mono);font-size:9.5px;opacity:.7;}
.rh-toggle button.on{background:var(--surface2);border-color:var(--amber);color:var(--ink);}
.rh-toggle button.on svg{color:var(--amber);}

/* cards */
.rh-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:18px;margin-bottom:14px;}
.rh-card-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;gap:10px;}
.rh-label{font-family:var(--mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink);display:inline-flex;align-items:center;gap:7px;}
.rh-sub{font-family:var(--mono);font-size:10.5px;color:var(--muted);}

.arc-svg{width:100%;height:auto;display:block;}
.axis{stroke:var(--line);stroke-width:1;}
.tick{fill:var(--muted);font-family:var(--mono);font-size:11px;text-anchor:middle;}
.arc-line{stroke:var(--amber);stroke-width:2.5;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;animation:draw 1.4s cubic-bezier(.4,0,.2,1) .1s forwards;}
.arc-area{opacity:0;animation:fade 1s ease .8s forwards;}
@keyframes draw{to{stroke-dashoffset:0;}}@keyframes fade{to{opacity:1;}}
.dot{stroke:var(--bg);stroke-width:2;}.dot-amber{fill:var(--amber);}.dot-sage{fill:var(--sage);}
.mark{font-family:var(--mono);font-size:10.5px;text-anchor:middle;}.mark-amber{fill:var(--amber);}.mark-sage{fill:var(--sage);}
.rh-blocks{display:flex;gap:7px;margin-top:16px;flex-wrap:wrap;}
.block{flex:1 1 calc(33.33% - 5px);min-width:84px;background:var(--surface2);border:1px solid var(--line);border-radius:10px;padding:9px 10px;display:flex;flex-direction:column;gap:2px;border-top-width:2px;}
.block-amber{border-top-color:var(--amber);}.block-sage{border-top-color:var(--sage);}.block-plain{border-top-color:var(--line);}
.block-t{font-family:var(--mono);font-size:10.5px;color:var(--muted);}
.block-l{font-family:var(--display);font-weight:500;font-size:13px;}
.block-s{font-size:10.5px;color:var(--muted);}

.rh-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px;}
.practice{width:100%;text-align:left;display:flex;align-items:flex-start;gap:12px;background:var(--surface2);border:1px solid var(--line);border-radius:11px;padding:13px 14px;color:var(--ink);cursor:pointer;transition:all .18s;font-family:var(--body);}
.practice:active{transform:scale(.99);}
.pr-box{flex:0 0 auto;width:22px;height:22px;border-radius:7px;border:1.5px solid var(--line);display:grid;place-items:center;margin-top:1px;transition:all .2s;}
.pr-box svg{opacity:0;transform:scale(.6);transition:all .2s;color:var(--bg);}
.practice.on .pr-box{background:var(--amber);border-color:var(--amber);}
.practice.acc-sage.on .pr-box{background:var(--sage);border-color:var(--sage);}
.practice.on .pr-box svg{opacity:1;transform:scale(1);}
.pr-icon{flex:0 0 auto;color:var(--sage);margin-top:1px;}.practice.acc-amber .pr-icon{color:var(--amber);}
.pr-text{display:flex;flex-direction:column;gap:3px;}
.pr-label{font-family:var(--display);font-weight:500;font-size:14.5px;}
.pr-detail{color:var(--muted);font-size:12.5px;line-height:1.45;}
.practice.on .pr-label{color:var(--muted);}

.ci-q{margin-bottom:13px;}
.ci-prompt{display:block;font-family:var(--display);font-weight:500;font-size:14px;margin-bottom:8px;}
.seg{display:flex;gap:6px;}
.seg-b{flex:1;background:var(--surface2);border:1px solid var(--line);border-radius:9px;padding:9px 6px;color:var(--muted);font-family:var(--body);font-size:12px;cursor:pointer;transition:all .18s;line-height:1.25;}
.seg-b.lvl0.on{background:rgba(132,182,161,.18);border-color:var(--sage);color:var(--ink);}
.seg-b.lvl1.on{background:rgba(226,166,90,.18);border-color:var(--amber);color:var(--ink);}
.seg-b.lvl2.on{background:rgba(204,122,83,.18);border-color:var(--clay);color:var(--ink);}
.ci-msg{margin:6px 0 14px;font-size:12.5px;color:var(--muted);line-height:1.5;}
.ci-msg.live{color:var(--ink);}
.ci-note{margin:0 0 16px;}
.ci-note label{display:block;font-family:var(--mono);font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:7px;}
.ci-note input{width:100%;background:var(--surface2);border:1px solid var(--line);border-radius:9px;padding:11px 13px;color:var(--ink);font-family:var(--body);font-size:13px;}
.ci-note input::placeholder{color:var(--muted);opacity:.7;}
.ci-note input:focus{outline:none;border-color:var(--amber);}
.ci-trend{display:flex;align-items:center;gap:7px;padding-top:14px;border-top:1px solid var(--line);flex-wrap:wrap;}
.tr-dot{width:14px;height:14px;border-radius:5px;background:var(--surface2);border:1px solid var(--line);}
.tr-none{opacity:.5;}.tr-low{background:var(--clay);border-color:var(--clay);}
.tr-mid{background:rgba(226,166,90,.7);border-color:var(--amber);}.tr-good{background:var(--sage);border-color:var(--sage);}
.tr-dot.now{box-shadow:0 0 0 2px var(--bg),0 0 0 3px var(--ink);}
.tr-cap{margin-left:auto;font-family:var(--mono);font-size:10px;color:var(--muted);}

.cadence{display:flex;flex-direction:column;gap:14px;}
.cad-day{font-family:var(--mono);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--amber);display:inline-flex;align-items:center;gap:6px;}
.cad p{margin:5px 0 0;font-size:13px;color:var(--muted);}
.rails{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:11px;}
.rails li{display:flex;gap:11px;font-size:13px;color:var(--muted);}
.rail-i{flex:0 0 auto;width:6px;height:6px;border-radius:50%;background:var(--sage);margin-top:6px;}
.rh-foot{display:flex;align-items:center;gap:9px;padding:14px 16px;background:var(--surface);border:1px solid var(--line);border-radius:12px;color:var(--muted);font-size:12.5px;}
.rh-foot svg{color:var(--amber);flex:0 0 auto;}

/* coach */
.dg-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px;}
.dg-opt{display:flex;align-items:center;gap:10px;text-align:left;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:14px;color:var(--ink);cursor:pointer;font-family:var(--display);font-weight:500;font-size:13px;transition:all .18s;}
.dg-opt:active{transform:scale(.98);}
.dg-opt-i{flex:0 0 auto;color:var(--sage);}.acc-amber .dg-opt-i{color:var(--amber);}
.dg-opt.acc-clay{grid-column:1 / -1;background:var(--surface2);}.dg-opt.acc-clay .dg-opt-i{color:var(--clay);}
.dg-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:20px;animation:rise .35s cubic-bezier(.4,0,.2,1);}
@keyframes rise{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:none;}}
.dg-back{background:none;border:none;color:var(--muted);font-family:var(--mono);font-size:11px;display:inline-flex;align-items:center;gap:5px;cursor:pointer;padding:0;margin-bottom:14px;}
.dg-chip{display:inline-flex;align-items:center;gap:7px;font-family:var(--mono);font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;color:var(--sage);border:1px solid var(--line);border-radius:999px;padding:6px 12px;margin-bottom:15px;}
.dg-chip.acc-amber{color:var(--amber);}.dg-chip.clay{color:var(--clay);}
.dg-probe-q{font-family:var(--display);font-weight:500;font-size:17px;margin:0 0 15px;}
.dg-probe-opts{display:flex;flex-direction:column;gap:8px;}
.dg-probe-b{text-align:left;background:var(--surface2);border:1px solid var(--line);border-radius:10px;padding:12px 14px;color:var(--ink);font-family:var(--body);font-size:13.5px;cursor:pointer;transition:all .16s;}
.dg-probe-b:active{transform:translateX(2px);}
.dg-root-name{font-size:13px;color:var(--muted);margin-bottom:8px;}
.dg-root-name strong{font-family:var(--display);font-size:19px;color:var(--ink);font-weight:600;display:block;margin-top:2px;}
.dg-reframe{margin:0 0 16px;font-size:13.5px;opacity:.92;}
.dg-try{background:var(--surface2);border-left:2px solid var(--amber);border-radius:0 10px 10px 0;padding:12px 15px;margin-bottom:16px;}
.dg-try-tag{font-family:var(--mono);font-size:9.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--amber);}
.dg-try p{margin:5px 0 0;font-size:13.5px;}
.dg-res{display:flex;flex-direction:column;margin-bottom:16px;}
.dg-res-row{display:flex;gap:11px;align-items:flex-start;padding:11px 0;border-bottom:1px solid var(--line);}
.dg-res-row:last-child{border-bottom:none;}
.dg-res-i{flex:0 0 auto;color:var(--sage);margin-top:2px;}
.dg-res-tx{display:flex;flex-direction:column;gap:1px;}
.dg-res-type{font-family:var(--mono);font-size:9px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);}
.dg-res-title{font-family:var(--display);font-weight:600;font-size:14.5px;}
.dg-res-by{font-size:12px;color:var(--muted);}
.dg-fit{background:rgba(132,182,161,.1);border:1px solid var(--line);border-radius:10px;padding:12px 14px;font-size:13px;}
.dg-fit span{display:block;font-family:var(--mono);font-size:9.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--sage);margin-bottom:5px;}
.dg-restart{margin-top:16px;width:100%;background:none;border:1px dashed var(--line);border-radius:10px;padding:11px;color:var(--muted);font-family:var(--mono);font-size:11px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;}
.dg-low{border-color:var(--clay);}
.dg-low-lead{font-family:var(--display);font-weight:500;font-size:15px;line-height:1.45;margin:0 0 12px;}
.dg-low-body{font-size:13.5px;opacity:.9;margin:0 0 16px;}
.dg-low-cta{background:var(--surface2);border-radius:10px;padding:12px 14px;font-size:13px;color:var(--muted);}

@media (prefers-reduced-motion:reduce){.arc-line{animation:none;stroke-dashoffset:0;}.arc-area{animation:none;opacity:1;}.dg-card{animation:none;}}
`;
