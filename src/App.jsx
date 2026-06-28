import { useState, useMemo } from 'react';
import { Sun, CalendarRange, Compass } from 'lucide-react';
import { CSS } from './styles.js';
import { practicesFor, isOfficeDay, todayKey, dayScore, BLOCKS } from './schedule.js';
import { useRhythmStore } from './useRhythmStore.js';
import { CoachScreen } from './Coach.jsx';
import { TodayScreen, WeekScreen } from './screens.jsx';

/* ============================== APP ============================== */
export default function App() {
  const [tab, setTab] = useState('today');
  const [mode, setMode] = useState(isOfficeDay(new Date()) ? 'office' : 'home');
  const { done, feels, schedule, saveSchedule, toggle, setFeel, setNote } = useRhythmStore();

  const effectiveSchedule = schedule ?? BLOCKS;
  const blocks = effectiveSchedule[mode];
  const saveBlocks = (list) => saveSchedule({ ...effectiveSchedule, [mode]: list });
  const seedBlocks = BLOCKS[mode];

  const practices = useMemo(() => practicesFor(mode), [mode]);
  const charge = done.length / practices.length;
  const curFeel = feels[todayKey()] || {};

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const dateLabel = new Date().toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="app">
      <style>{CSS}</style>
      <div className="screen">
        {tab === 'today' && <TodayScreen {...{ greeting, mode, setMode, dateLabel, charge, done, practices, toggle, curFeel, setFeel, setNote, feels, setTab, blocks, saveBlocks, seedBlocks }} />}
        {tab === 'week' && <WeekScreen {...{ feels, dayScore }} />}
        {tab === 'coach' && <CoachScreen />}
      </div>
      <nav className="tabbar">
        {[['today', Sun, 'Today'], ['week', CalendarRange, 'Reflect'], ['coach', Compass, 'Coach']].map(([id, Icon, label]) => (
          <button key={id} className={`tab ${tab === id ? 'on' : ''}`} onClick={() => setTab(id)} aria-label={label}>
            <Icon size={20} strokeWidth={tab === id ? 2.2 : 1.7} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
