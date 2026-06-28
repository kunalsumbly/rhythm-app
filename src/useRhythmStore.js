import { useState, useEffect } from 'react';
import { todayKey } from './schedule.js';

// The one place that knows the storage keys + shapes (CLAUDE.md §4).
// ponytail: parse-guarded read — returns fallback on missing key or bad JSON
// (ceiling: silent on corrupt data; upgrade path: surface a reset prompt if that ever matters).
async function readJSON(key, fallback) {
  try {
    const r = await window.storage.get(key);
    return r && r.value ? JSON.parse(r.value) : fallback;
  } catch {
    return fallback;
  }
}
const writeJSON = (key, value) => { try { return window.storage.set(key, JSON.stringify(value)); } catch { /* persist is best-effort */ } };

export function useRhythmStore() {
  const [done, setDone] = useState([]);
  const [history, setHistory] = useState({});
  const [feels, setFeels] = useState({});
  const [schedule, setSchedule] = useState(null); // null = use the in-code seed

  useEffect(() => {
    (async () => {
      setDone(await readJSON(`rhythm:day:${todayKey()}`, []));
      setHistory(await readJSON('rhythm:history', {}));
      setFeels(await readJSON('rhythm:feels', {}));
      setSchedule(await readJSON('rhythm:schedule', null));
    })();
  }, []);

  const saveSchedule = (next) => { setSchedule(next); writeJSON('rhythm:schedule', next); };

  const toggle = (id) => {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id];
    setDone(next);
    const nh = { ...history, [todayKey()]: next.length }; setHistory(nh);
    writeJSON(`rhythm:day:${todayKey()}`, next);
    writeJSON('rhythm:history', nh);
  };
  const setFeel = (field, val) => {
    const k = todayKey(); const cur = feels[k] || {};
    const v = cur[field] === val ? undefined : val;
    const next = { ...feels, [k]: { ...cur, [field]: v } }; setFeels(next);
    writeJSON('rhythm:feels', next);
  };
  const setNote = (text) => {
    const k = todayKey(); const cur = feels[k] || {};
    const next = { ...feels, [k]: { ...cur, note: text } }; setFeels(next);
    writeJSON('rhythm:feels', next);
  };

  return { done, history, feels, schedule, saveSchedule, toggle, setFeel, setNote };
}
