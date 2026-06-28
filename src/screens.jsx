import { useState } from 'react';
import {
  Home as HomeIcon, CalendarRange, Compass, Shield, Brain,
  Check, Building2, Sparkles, Target, ArrowRight,
} from 'lucide-react';
import {
  HERO_BLOCK, heroPhase, pickNudge, ARC, VX, VY, TICKS, smoothPath, toMin, CHECKS, todayKey, lastNDates,
} from './schedule.js';

/* The greeting name. Change this to personalise the app. */
const USER_NAME = 'Kunal';

/* ---------- shared helpers ---------- */
function ChargeRing({ charge, size }) {
  const ringC = 2 * Math.PI * 22;
  return (
    <svg viewBox="0 0 56 56" width={size} height={size} aria-hidden="true">
      <circle cx="28" cy="28" r="22" className="ring-bg" />
      <circle cx="28" cy="28" r="22" className="ring-fg" strokeDasharray={ringC} strokeDashoffset={ringC * (1 - charge)} transform="rotate(-90 28 28)" />
    </svg>
  );
}

function TrendStrip({ feels, dayScore, days = 14 }) {
  return lastNDates(days).map((d) => {
    const e = feels[d]; const has = e && (e.agenda !== undefined || e.energy !== undefined);
    const sc = dayScore(e); const lvl = !has ? 'none' : sc >= 4 ? 'good' : sc >= 2 ? 'mid' : 'low';
    return <span key={d} className={`tr-dot tr-${lvl}${d === todayKey() ? ' now' : ''}`} title={`${d}: ${has ? sc + '/4' : '—'}`} />;
  });
}

function BlockEditor({ blocks, seedBlocks, onSave, onCancel }) {
  const [draft, setDraft] = useState(blocks);
  const upd = (i, key, val) => setDraft(draft.map((b, j) => (j === i ? { ...b, [key]: val } : b)));
  const del = (i) => setDraft(draft.filter((_, j) => j !== i));
  const add = () => setDraft([...draft, { t: '12:00', label: 'New block', sub: '', kind: 'plain' }]);
  return (
    <div className="sched-edit">
      {draft.map((b, i) => (
        <div className="sched-row" key={i}>
          <input className="sched-t" value={b.t} onChange={(e) => upd(i, 't', e.target.value)} placeholder="9:00" aria-label="Time" />
          <div className="sched-fields">
            <input value={b.label} onChange={(e) => upd(i, 'label', e.target.value)} placeholder="Label" aria-label="Label" />
            <input value={b.sub} onChange={(e) => upd(i, 'sub', e.target.value)} placeholder="Detail (optional)" aria-label="Detail" />
          </div>
          <button className="sched-del" onClick={() => del(i)} aria-label="Delete block">×</button>
        </div>
      ))}
      <div className="sched-actions">
        <button className="sched-add" onClick={add}>+ Add block</button>
        <button className="sched-reset" onClick={() => setDraft(seedBlocks)}>Reset to default</button>
      </div>
      <div className="sched-save-row">
        <button className="sched-cancel" onClick={onCancel}>Cancel</button>
        <button className="sched-save" onClick={() => onSave([...draft].sort((a, b) => toMin(a.t) - toMin(b.t)))}>Save schedule</button>
      </div>
    </div>
  );
}

/* ---------- TODAY (the one "today" surface: now → do → shutdown) ---------- */
export function TodayScreen({ greeting, mode, setMode, dateLabel, charge, done, practices, toggle, curFeel, setFeel, setNote, feels, setTab, blocks, saveBlocks, seedBlocks }) {
  const hero = HERO_BLOCK[mode];
  const heroDone = done.includes('deep');
  const { phase, hoursUntil } = heroPhase(new Date(), mode);
  const nudge = pickNudge(new Date(), mode, feels);
  const [declined, setDeclined] = useState(false);
  const [editing, setEditing] = useState(false);
  const until = hoursUntil >= 1 ? `${Math.round(hoursUntil)}h` : `${Math.max(1, Math.round(hoursUntil * 60))}m`;
  const arc = ARC[mode];
  const vpts = arc.pts.map(([t, e]) => [VX(t), VY(e)]);
  const linePath = smoothPath(vpts);
  const areaPath = `${linePath} L ${vpts[vpts.length - 1][0]},186 L ${vpts[0][0]},186 Z`;
  const bothAnswered = curFeel.agenda !== undefined && curFeel.energy !== undefined;
  const cueLive = curFeel.agenda === 2 || curFeel.energy === 2;
  const checkMsg = !bothAnswered ? 'Two taps at shutdown. Naming the day is how the cue becomes something you can act on.'
    : cueLive ? 'Cue’s live. Don’t fix the whole week tonight — just protect tomorrow’s one block.'
    : (curFeel.agenda === 0 && curFeel.energy === 0) ? 'Good day — you drove it and the tank held. Note what made it land.'
    : 'Solid enough. Pick the one thing below that would make tomorrow lighter.';

  return (
    <div className="pad">
      <div className="hm-top">
        <div>
          <div className="hm-eyebrow">{dateLabel}</div>
          <h1 className="hm-greet">{greeting}, {USER_NAME}</h1>
        </div>
        <span className={`hm-badge ${mode}`}>{mode === 'office' ? <Building2 size={13} /> : <HomeIcon size={13} />}{mode === 'office' ? 'Office day' : 'Home day'}</span>
      </div>

      {nudge && (nudge.to
        ? <button className={`tday-nudge acc-${nudge.accent}`} onClick={() => setTab(nudge.to)}>{nudge.text} <ArrowRight size={14} /></button>
        : <div className={`tday-nudge acc-${nudge.accent}`}>{nudge.text}</div>)}

      <div className="hm-hero">
        <div className="hm-hero-tag"><Brain size={13} /> Today’s one block to protect</div>
        <div className="hm-hero-main">
          <span className="hm-hero-time">{hero.t}</span>
          <span className="hm-hero-label">{hero.label}</span>
        </div>
        <div className="hm-hero-sub">{hero.sub}</div>
        {heroDone ? (
          <div className="hm-hero-state done"><Check size={13} strokeWidth={3} /> protected today</div>
        ) : phase === 'before' ? (
          <div className="hm-hero-state">in {until} — clear the runway</div>
        ) : phase === 'during' ? (
          <div className="hm-hero-state live">now — phone away, start</div>
        ) : declined ? (
          <div className="hm-hero-state">never miss twice — protect tomorrow’s</div>
        ) : (
          <div className="hm-hero-confirm">
            <span>Did you get your deep block?</span>
            <div className="hm-hero-confirm-btns">
              <button className="hm-confirm yes" onClick={() => toggle('deep')}><Check size={13} strokeWidth={3} /> Protected it</button>
              <button className="hm-confirm no" onClick={() => setDeclined(true)}>Not today</button>
            </div>
          </div>
        )}
      </div>

      <div className="rh-toggle">
        <button className={mode === 'office' ? 'on' : ''} onClick={() => setMode('office')}><Building2 size={15} /> Office <em>Tue–Thu</em></button>
        <button className={mode === 'home' ? 'on' : ''} onClick={() => setMode('home')}><HomeIcon size={15} /> Home <em>Mon · Fri</em></button>
      </div>

      <div className="rh-card">
        <div className="rh-card-head"><span className="rh-label">The day’s arc</span>
          <span className="rh-head-right">
            {!editing && <button className="rh-edit" onClick={() => setEditing(true)}>Edit</button>}
            <span className="hm-charge sm">
              <ChargeRing charge={charge} size={34} />
              <strong>{done.length}/{practices.length}</strong>
            </span>
          </span>
        </div>
        <svg viewBox="0 0 800 210" className="arc-svg" preserveAspectRatio="xMidYMid meet" key={mode} aria-hidden="true">
          <defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--amber)" stopOpacity="0.30" /><stop offset="100%" stopColor="var(--amber)" stopOpacity="0" /></linearGradient></defs>
          <line x1="44" y1="186" x2="756" y2="186" className="axis" />
          {TICKS.map(([t, lab]) => (<g key={t}><line x1={VX(t)} y1="186" x2={VX(t)} y2="191" className="axis" /><text x={VX(t)} y="204" className="tick">{lab}</text></g>))}
          <path d={areaPath} fill="url(#fill)" className="arc-area" />
          <path d={linePath} className="arc-line" pathLength="1" fill="none" />
          {arc.markers.map((m, i) => (<g key={i}><circle cx={VX(m.t)} cy={VY(m.e)} r="4.5" className={`dot dot-${m.accent}`} /><text x={VX(m.t)} y={VY(m.e) + m.dy} className={`mark mark-${m.accent}`}>{m.label}</text></g>))}
        </svg>
        {editing
          ? <BlockEditor blocks={blocks} seedBlocks={seedBlocks} onSave={(list) => { saveBlocks(list); setEditing(false); }} onCancel={() => setEditing(false)} />
          : <div className="rh-blocks">{blocks.map((b, i) => (<div key={i} className={`block block-${b.kind}`}><span className="block-t">{b.t}</span><span className="block-l">{b.label}</span><span className="block-s">{b.sub}</span></div>))}</div>}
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
        <div className="ci-note"><label htmlFor="nt">One thing you’ll protect tomorrow</label>
          <input id="nt" type="text" value={curFeel.note || ''} onChange={(e) => setNote(e.target.value)} placeholder="e.g. the 9am deep block, no matter what" maxLength={120} /></div>
      </div>
    </div>
  );
}

/* ---------- WEEK ---------- */
export function WeekScreen({ feels, dayScore }) {
  const week = lastNDates(7).map((d) => feels[d]).filter((e) => e && (e.agenda !== undefined || e.energy !== undefined));
  const good = week.filter((e) => dayScore(e) >= 4).length;
  const low = week.filter((e) => dayScore(e) < 2).length;
  const reflect = week.length === 0 ? 'No check-ins yet this week — two taps each evening is all it takes.'
    : low > good ? 'A heavy stretch. Be gentle with yourself — if it lingers, Coach can point you to real support.'
    : good >= week.length - 1 ? 'A good week — the rhythm mostly held.'
    : 'A mixed week. That’s normal — protect the next block, not the whole week.';
  const wd = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-AU', { weekday: 'short' });
  const notes = lastNDates(7).map((d) => ({ d, note: feels[d]?.note })).filter((x) => x.note);
  return (
    <div className="pad">
      <div className="sc-head"><h2 className="sc-title">Reflect</h2><span className="sc-date">looking back</span></div>
      <div className="rh-card">
        <div className="rh-card-head"><span className="rh-label"><CalendarRange size={14} /> How it’s felt</span><span className="rh-sub">14 days</span></div>
        <div className="ci-trend"><TrendStrip feels={feels} dayScore={dayScore} /></div>
        <p className="ci-msg">{reflect}</p>
      </div>
      <div className="rh-card">
        <div className="rh-card-head"><span className="rh-label"><Target size={14} /> What you said you’d protect</span><span className="rh-sub">this week</span></div>
        {notes.length ? (
          <ul className="wk-notes">{notes.map(({ d, note }) => (<li key={d}><span className="wk-note-day">{wd(d)}</span><span>{note}</span></li>))}</ul>
        ) : <p className="ci-msg">Your tomorrow-notes show up here as you write them on the check-in.</p>}
      </div>
      <div className="wk-ref-head">Your rhythm — reference</div>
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
