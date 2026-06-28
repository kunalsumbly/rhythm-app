import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isOfficeDay, dayScore, smoothPath, practicesFor, heroPhase, pickNudge, lastNDates } from './schedule.js';

const at = (h, m = 0) => new Date(2026, 5, 27, h, m); // fixed day, vary time

test('isOfficeDay is true only for Tue/Wed/Thu', () => {
  // 2026-06-22 is a Monday; walk the week.
  const sunday = new Date(2026, 5, 21); // Sun
  const expected = [false, false, true, true, true, false, false]; // Sun..Sat
  for (let i = 0; i < 7; i++) {
    const d = new Date(sunday);
    d.setDate(sunday.getDate() + i);
    assert.equal(isOfficeDay(d), expected[i], `day index ${d.getDay()}`);
  }
});

test('dayScore: both best answers => 4, empty => 0', () => {
  assert.equal(dayScore({ agenda: 0, energy: 0 }), 4);
  assert.equal(dayScore({}), 0);
  // sanity on the 2 - value scoring
  assert.equal(dayScore({ agenda: 2, energy: 2 }), 0);
  assert.equal(dayScore({ agenda: 1 }), 1);
});

test('smoothPath of a fixed point set returns its known string', () => {
  const pts = [[0, 0], [10, 10], [20, 0]];
  assert.equal(
    smoothPath(pts),
    'M 0,0 C 1.6666666666666667,1.6666666666666667 6.666666666666666,10 10,10 C 13.333333333333334,10 18.333333333333332,1.6666666666666667 20,0',
  );
  assert.equal(smoothPath([[1, 2]]), ''); // < 2 points
});

test('heroPhase: home block 9:00–11:30', () => {
  assert.deepEqual(heroPhase(at(7), 'home'), { phase: 'before', hoursUntil: 2 });
  assert.equal(heroPhase(at(10), 'home').phase, 'during');
  assert.equal(heroPhase(at(20), 'home').phase, 'after');
  assert.equal(heroPhase(at(11, 30), 'home').phase, 'after'); // end is exclusive
});

test('heroPhase: office block 21:00–22:45', () => {
  assert.equal(heroPhase(at(20), 'office').phase, 'before'); // home would be 'after' at 20:00
  assert.equal(heroPhase(at(21, 30), 'office').phase, 'during');
  assert.equal(heroPhase(at(23), 'office').phase, 'after');
});

test('pickNudge: low run routes to Coach, else wind-down by time, else null', () => {
  const lowRun = Object.fromEntries(lastNDates(4).slice(-2).map((d) => [d, { agenda: 2, energy: 2 }]));
  assert.equal(pickNudge(at(10), 'home', lowRun).to, 'coach'); // emotional cue wins regardless of time
  assert.equal(pickNudge(at(10), 'home', {}), null); // calm daytime, no data → nothing
  assert.match(pickNudge(at(23, 30), 'home', {}).text, /Wind-down/); // late evening reminder
  assert.equal(pickNudge(at(23, 30), 'home', {}).to, null);
});

test('practicesFor selects the right office vs home variant', () => {
  const office = practicesFor('office');
  const home = practicesFor('home');
  const officeDeep = office.find((p) => p.id === 'deep');
  const homeDeep = home.find((p) => p.id === 'deep');
  assert.equal(officeDeep.label, 'Guard the night deep block');
  assert.equal(homeDeep.label, 'Guard the morning deep block');
  // 'both' practices are identical across modes
  const officeOne = office.find((p) => p.id === 'one');
  const homeOne = home.find((p) => p.id === 'one');
  assert.equal(officeOne.label, 'Name the one outcome first');
  assert.equal(officeOne.label, homeOne.label);
});
