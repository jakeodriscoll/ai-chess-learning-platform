// Shared app state: store, engine, data, XP/badge logic, puzzle helpers.
import { Store, today, addDays, addXp, eloUpdate, myLevel, BADGES, touchStreak } from './store.js';
import { Engine } from './engine.js';
import { toast, sound, THEMES, TIERS, themeName } from './ui.js';
import { UNITS, LESSONS } from './lessons.js';

export const store = new Store();
export const engine = new Engine();
export const S = () => store.s;
export const R = { go: null, chrome: null, view: null };
export const snd = () => store.s.settings.sound;
export const level = () => myLevel(store.s);

// ---------- data ----------
export const D = { PUZ: [], OPS: [], MAP: new Map(), puzReady: null, opsReady: null };
const key = fen => fen.split(' ').slice(0, 3).join(' ');
export const posKey = key;
async function getJson(url, label) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(label + ' failed to load');
  return r.json();
}
D.puzReady = getJson('data/puzzles.json', 'Puzzles').then(a => { D.PUZ = a; return a; });
D.opsReady = getJson('data/openings.json', 'Openings').then(a => {
  D.OPS = a;
  for (const o of a) { const k = key(o.f); if (!D.MAP.has(k)) D.MAP.set(k, []); D.MAP.get(k).push(o); }
  return a;
});

// ---------- XP / streak / badges ----------
export function gain(n, why) {
  const s = store.s;
  const hit = addXp(s, n);
  toast(`+${n} XP${why ? ' · ' + why : ''}`);
  if (hit) { sound('end', snd()); setTimeout(() => toast(`Daily goal reached! ${s.streak.cur}-day streak`, 'acc'), 400); }
  checkBadges();
  store.save();
  R.chrome && R.chrome();
}
export const unitDone = id => LESSONS.filter(l => l.unit === id).every(l => store.s.lessons[l.id]);
export function checkBadges() {
  const s = store.s, x = { level: level(), unitDone };
  for (const [id, name, , test] of BADGES) {
    if (!s.badges[id] && test(s, x)) { s.badges[id] = today(); setTimeout(() => toast('Badge unlocked: ' + name, 'acc'), 800); }
  }
}
export function dailyVisit() {
  const s = store.s, d = today();
  touchStreak(s, d);
  if (s.lastVisit !== d) { s.lastVisit = d; gain(5, 'Daily check-in'); }
}
export function snapshotHist() {
  const s = store.s, d = today();
  const last = s.hist[s.hist.length - 1];
  const e = { d, p: s.puzzle, g: s.play, l: level() };
  if (last && last.d === d) s.hist[s.hist.length - 1] = e; else s.hist.push(e);
  if (s.hist.length > 365) s.hist.shift();
}

// ---------- daily plan ----------
export function focusTheme() {
  const s = store.s;
  const th = Object.entries(s.themes).filter(([k, v]) => v[0] >= 4 && THEMES[k] && !['middlegame', 'endgame', 'crushing', 'advantage', 'long', 'veryLong', 'opening'].includes(k)).map(([k, v]) => [k, v[1] / v[0]]).sort((a, b) => a[1] - b[1]);
  if (th.length && th[0][1] < .75) return th[0][0];
  const lv = level();
  const tier = TIERS.find(t => lv < t[0]) || TIERS[TIERS.length - 1];
  const n = +today().replace(/-/g, '');
  return tier[1][n % tier[1].length];
}
export function ensurePlan() {
  const s = store.s, d = today();
  if (s.plan.date !== d) { s.plan = { date: d, done: {}, bonus: false, focus: focusTheme() }; store.save(); }
  return s.plan;
}
export function markPlan(k, v = true) {
  const p = ensurePlan();
  if (k === 'puzzles') p.done.puzzles = (p.done.puzzles || 0) + 1; else p.done[k] = v;
  const d = p.done;
  if (!p.bonus && d.lesson && (d.puzzles || 0) >= 10 && d.opening && d.game && d.review) {
    p.bonus = true; store.s.badges.perfect = store.s.badges.perfect || today();
    setTimeout(() => { toast('Perfect day! Every task done', 'acc'); gain(50, 'Perfect day bonus'); }, 900);
  }
  store.save();
}
export function nextLesson() {
  const s = store.s;
  for (let i = 0; i < UNITS.length; i++) {
    if (!unitOpen(i)) break;
    const l = LESSONS.find(l => l.unit === UNITS[i].id && !s.lessons[l.id]);
    if (l) return l;
  }
  return null;
}
export function unitOpen(i) { return i === 0 || level() >= UNITS[i].elo - 100 || unitDone(UNITS[i - 1].id); }

// ---------- puzzles ----------
export const toP = a => ({ id: a[0], fen: a[1], moves: a[2], rating: a[3], themes: a[4].split(' ') });
export function pickPuzzle({ theme, rating, avoid = [] } = {}) {
  const seen = new Set([...store.s.seen, ...avoid]);
  const r = rating ?? store.s.puzzle;
  for (let w = 75; w <= 3000; w *= 2) {
    const c = D.PUZ.filter(p => Math.abs(p[3] - r) <= w && (!theme || p[4].split(' ').includes(theme)) && !seen.has(p[0]));
    if (c.length) return toP(c[Math.random() * c.length | 0]);
  }
  const c = D.PUZ.filter(p => !theme || p[4].split(' ').includes(theme));
  return c.length ? toP(c[Math.random() * c.length | 0]) : toP(D.PUZ[0]);
}
export function dailyPuzzle() {
  const d = today(); let h = 0; for (const c of d) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const lv = level();
  const c = D.PUZ.filter(p => p[3] >= lv + 50 && p[3] <= lv + 450 && p[2].split(' ').length <= 6);
  return c.length ? toP(c[h % c.length]) : null;
}
export function recordPuzzle(p, solved, { rated = true, xp = true } = {}) {
  const s = store.s;
  for (const t of p.themes) { const v = s.themes[t] || [0, 0]; v[0]++; if (solved) v[1]++; s.themes[t] = v; }
  let delta = 0;
  if (rated) {
    const before = s.puzzle;
    s.puzzle = eloUpdate(s.puzzle, p.rating, solved ? 1 : 0, s.nPuzzles < 30 ? 40 : 20);
    s.puzzle = Math.max(100, s.puzzle);
    delta = s.puzzle - before; s.nPuzzles++;
    s.seen.push(p.id); if (s.seen.length > 4000) s.seen.splice(0, s.seen.length - 4000);
    snapshotHist();
  }
  if (solved) { s.solvedTotal++; markPlan('puzzles'); }
  if (xp) gain(solved ? 10 : 2, solved ? 'Puzzle solved' : 'Puzzle attempted'); else { checkBadges(); store.save(); }
  return delta;
}

// ---------- bots ----------
export const BOTS = [
  [400, 'Ada', 'Brand new. Hangs pieces a lot.', '#22a06b'],
  [600, 'Bo', 'Knows the rules, misses threats.', '#3b82f6'],
  [800, 'Cleo', 'Takes free pieces. Sometimes.', '#a855f7'],
  [1000, 'Dex', 'Spots simple forks and pins.', '#e11d48'],
  [1200, 'Esme', 'Solid club beginner.', '#f97316'],
  [1400, 'Finn', 'Tactically alert club player.', '#0ea5e9'],
  [1600, 'Gus', 'Strong club player.', '#84cc16'],
  [1800, 'Hana', 'Tournament regular.', '#d946ef'],
  [2000, 'Iris', 'Expert. Very few mistakes.', '#475569'],
  [2400, 'Jett', 'Full-strength engine. Good luck.', '#111827'],
].map(([elo, name, desc, color]) => ({ elo, name, desc, color }));
export const botFor = lv => BOTS.reduce((a, b) => Math.abs(b.elo - lv) < Math.abs(a.elo - lv) ? b : a);
export function botCfg(elo) {
  const t = [[400, 3, .25, 220], [600, 4, .16, 150], [800, 5, .1, 100], [1000, 6, .07, 70], [1200, 7, .045, 45], [1400, 8, .03, 30], [1600, 10, .015, 18], [1800, 12, .008, 10], [2000, 13, 0, 5], [2400, 16, 0, 0]];
  const r = t.reduce((a, b) => Math.abs(b[0] - elo) < Math.abs(a[0] - elo) ? b : a);
  return { depth: r[1], blunder: r[2], temp: r[3] };
}
export { today, addDays, themeName, LESSONS, UNITS };
