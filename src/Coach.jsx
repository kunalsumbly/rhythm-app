import { useState } from 'react';
import {
  PlayCircle, Zap, BatteryLow, Layers, Compass, Heart,
  BookOpen, Headphones, Lightbulb, CloudRain, ArrowLeft, RotateCcw,
} from 'lucide-react';

const CATS = {
  start: { label: "I can't get started", icon: PlayCircle, accent: 'amber',
    probe: { q: 'When you sit down to start, it’s mostly…', opts: [{ t: "I don't know where to begin", to: null }, { t: 'It feels heavy or unpleasant', to: null }, { t: 'I get distracted within minutes', to: 'distract' }] },
    root: 'Avoidance, not laziness',
    reframe: 'The task is vague, aversive, or too big, so starting feels like a cliff. Avoidance is information about the task, not a verdict on you.',
    tryNow: 'Shrink the on-ramp. Commit to 10 minutes on the smallest first slice — open the file, write the signature. Starting is the whole fight.',
    resources: [{ type: 'Book', icon: BookOpen, title: 'Atomic Habits', by: 'James Clear — frictionless first steps' }, { type: 'Listen', icon: Headphones, title: 'Deep Questions', by: 'Cal Newport’s podcast' }, { type: 'Idea', icon: Lightbulb, title: '“Resistance”', by: 'Pressfield, The War of Art' }],
    fit: 'Decide the one problem on your commute home, so 9pm is start, never decide.' },
  distract: { label: 'I start, then get pulled away', icon: Zap, accent: 'amber',
    probe: { q: 'What pulls you, most often?', opts: [{ t: 'Slack / notifications', to: null }, { t: 'My own wandering mind', to: null }, { t: 'People interrupting', to: null }] },
    root: 'Your environment is winning',
    reframe: 'Attention leaks faster than you can refill it. Every interruption costs ~20 minutes of re-entry, so a quick check is never quick.',
    tryNow: 'One tab, phone in another room, Focus mode on. Protect the re-entry cost, not just the minutes.',
    resources: [{ type: 'Book', icon: BookOpen, title: 'Deep Work', by: 'Cal Newport' }, { type: 'Listen', icon: Headphones, title: 'Huberman Lab', by: 'focus, dopamine & attention' }, { type: 'Idea', icon: Lightbulb, title: '“Attention residue”', by: 'Sophie Leroy' }],
    fit: 'This is what your Deep Work Focus automation is for — the night block needs it too.' },
  drained: { label: "I'm just too drained", icon: BatteryLow, accent: 'sage',
    probe: { q: 'The drain feels mostly…', opts: [{ t: 'Physical — tired, foggy', to: null }, { t: 'Mental — fried from switching', to: null }, { t: 'Both, most days', to: 'low' }] },
    root: 'A fuel problem, not a time problem',
    reframe: 'You can’t out-discipline under-recovery. When the tank is empty, willpower just borrows against tomorrow.',
    tryNow: 'Protect sleep first — tighten the wind-down boundary. Put the hardest task in your real peak, not the leftover hours.',
    resources: [{ type: 'Book', icon: BookOpen, title: 'Why We Sleep', by: 'Matthew Walker' }, { type: 'Listen', icon: Headphones, title: 'Huberman Lab', by: 'the sleep toolkit episodes' }, { type: 'Idea', icon: Lightbulb, title: 'Chronotypes', by: '“When” by Daniel Pink' }],
    fit: 'Your night block ends before bed by design. If drained, tighten that guardrail first.' },
  overloaded: { label: 'Too much on my plate', icon: Layers, accent: 'sage',
    probe: { q: 'Where’s the volume coming from?', opts: [{ t: 'I keep saying yes', to: null }, { t: 'Work keeps expanding', to: null }, { t: "Can't tell what matters most", to: null }] },
    root: 'Volume, not focus',
    reframe: 'No system survives an over-full plate. The issue isn’t how you work, it’s how much. Something has to visibly come off.',
    tryNow: 'Name the one outcome that matters this week. Let the rest be openly “not now,” not silently dropped.',
    resources: [{ type: 'Book', icon: BookOpen, title: 'Essentialism', by: 'Greg McKeown' }, { type: 'Listen', icon: Headphones, title: 'Deep Dive', by: 'Ali Abdaal on prioritisation' }, { type: 'Idea', icon: Lightbulb, title: 'Four Thousand Weeks', by: 'Oliver Burkeman' }],
    fit: 'Your Friday review is the place to cut, not only to plan.' },
  meaning: { label: "I don't see the point", icon: Compass, accent: 'amber',
    probe: { q: 'The flatness is about…', opts: [{ t: 'This project specifically', to: null }, { t: 'Work in general lately', to: null }, { t: 'Hard to say — just grey', to: 'low' }] },
    root: 'A why-gap',
    reframe: 'Motivation follows clarity of why. When work feels cut off from what you value, the tank reads empty even when rested.',
    tryNow: 'Reconnect the task to its one-step-removed why — this migration builds the skills, the skills build the path you want.',
    resources: [{ type: 'Book', icon: BookOpen, title: 'Drive', by: 'Daniel Pink' }, { type: 'Listen', icon: Headphones, title: 'The Tim Ferriss Show', by: 'building a life’s work' }, { type: 'Idea', icon: Lightbulb, title: "Man's Search for Meaning", by: 'Viktor Frankl' }],
    fit: 'Tie your study slot to where you want to be, not just the job in front of you.' },
  perfect: { label: 'I keep beating myself up', icon: Heart, accent: 'sage',
    probe: { q: 'The harsh voice shows up when…', opts: [{ t: 'I miss a block or a day', to: null }, { t: 'The work isn’t good enough', to: null }, { t: 'I compare to others', to: null }] },
    root: 'All-or-nothing thinking',
    reframe: 'One missed block becomes “I’ve blown it,” so you abandon the week. The harsh voice acts like a saboteur, not a standard-keeper.',
    tryNow: 'Never miss twice. One miss is noise. Skip the guilt loop and protect the next block — that’s the whole repair.',
    resources: [{ type: 'Book', icon: BookOpen, title: 'Self-Compassion', by: 'Kristin Neff' }, { type: 'Listen', icon: Headphones, title: 'Ten Percent Happier', by: 'Dan Harris on the inner critic' }, { type: 'Idea', icon: Lightbulb, title: '“Never miss twice”', by: 'James Clear' }],
    fit: 'This is why the check-in says: don’t redesign the week, just keep one promise.' },
};
const LOW = { label: 'Honestly, I just feel low', icon: CloudRain, accent: 'clay',
  probe: { q: 'Has this been around a while?', opts: [{ t: 'Just today / this week', k: 'recent' }, { t: 'A couple of weeks or more', k: 'ongoing' }, { t: 'Things I enjoy feel grey too', k: 'ongoing' }] } };

export function CoachScreen() {
  const [step, setStep] = useState('pick');
  const [catId, setCatId] = useState(null);
  const [probe, setProbe] = useState(null);
  const reset = () => { setStep('pick'); setCatId(null); setProbe(null); };
  const pick = (id) => { setCatId(id); setProbe(null); setStep('probe'); };
  const onProbe = (opt) => { if (catId !== 'low' && opt.to) { setCatId(opt.to); setProbe(null); setStep('probe'); return; } setProbe(opt); setStep('result'); };
  const cat = catId === 'low' ? LOW : CATS[catId];

  return (
    <div className="pad">
      <div className="sc-head"><h2 className="sc-title">Coach</h2><span className="sc-date">what’s in the way?</span></div>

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
            <p className="dg-low-lead">A low stretch that’s hung around for a couple of weeks — or that’s draining the colour out of things you used to enjoy — is worth taking seriously, and it’s genuinely not something a schedule is built to fix. That’s not a failure of yours.</p>
            <p className="dg-low-body">The most useful next step isn’t a productivity tweak — it’s talking it through with someone: a GP, a counsellor, or a person you trust. You don’t have to push through it alone.</p>
            <div className="dg-low-cta">If it would help, ask Claude to find current support options near you in Australia.</div>
          </>) : (<>
            <p className="dg-low-lead">Some days just sit heavy, and that’s allowed. A flat day isn’t a broken rhythm — pushing harder is usually the wrong answer.</p>
            <p className="dg-low-body">Lighten the load on purpose today: do the one thing that matters, take the walk, let the rest wait. If the heaviness keeps showing up over the next couple of weeks, that’s worth talking through with someone you trust or a GP.</p>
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
