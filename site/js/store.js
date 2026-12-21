// Progress store: account-backed (claude db, private per person) with a local backup.
const LS_KEY = 'chesscoach.v1';

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return today(new Date(y, m - 1, d + n)); };
export const dayDiff = (a, b) => { const p = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }; return Math.round((p(b) - p(a)) / 864e5); };

export function freshState() {
  return {
    v: 1, created: Date.now(), updated: 0, onboarded: false,
    startElo: 600, play: 600, puzzle: 600, nPuzzles: 0, nGames: 0,
    xp: 0, daily: {}, goal: 50,
    streak: { cur: 0, best: 0, last: null, freezes: 0, usedFreeze: null },
    lessons: {}, coachLessons: [], themes: {}, seen: [],
    hist: [], rush: { best: 0, runs: 0 }, coords: { best: 0 },
    games: [], mistakes: [], rep: [], badges: {},
    plan: { date: null, done: {} }, dp: { date: null, solved: false },
    reviews: 0, drills: 0, solvedTotal: 0,
    settings: { sound: true, alert: true, coords: true, tc: '600+0', bot: 600, color: 'w' },
    chat: [], coachNote: null,
  };
}

export class Store {
  constructor() {
    this.s = freshState();
    this.listeners = [];
    this.mode = 'local';
    this.saving = false; this.dirty = false;
    try { const raw = localStorage.getItem(LS_KEY); if (raw) this.s = { ...freshState(), ...JSON.parse(raw) }; } catch (e) { }
    this.s.settings = { ...freshState().settings, ...(this.s.settings || {}) };
  }
  on(fn) { this.listeners.push(fn); }
  emit() { for (const f of this.listeners) f(this.s); }
  status(t) { const el = document.getElementById('sync'); if (el) el.textContent = t; }

  async connect() {
    const timer = setTimeout(() => { if (this.mode === 'local') this.status('Saved on this device'); }, 10000);
    try {
      const c = window.claude;
      if (!c || !c.use) { clearTimeout(timer); this.status('Saved on this device'); return; }
      const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
      if (!db || !user) { clearTimeout(timer); this.status('Saved on this device'); return; }
      const id = await user.id();
      if (!id) { clearTimeout(timer); this.status('Saved on this device'); return; }
      this.ref = db.doc('data/users/' + id + '/profile');
      const snap = await this.ref.get();
      clearTimeout(timer);
      this.mode = 'db';
      if (snap.exists) {
        const remote = snap.data();
        const r = remote && remote.state ? JSON.parse(remote.state) : null;
        if (r && (r.updated || 0) > (this.s.updated || 0)) {
          this.s = { ...freshState(), ...r }; this.s.settings = { ...freshState().settings, ...(r.settings || {}) };
          this._local(); this.emit();
        } else if ((this.s.updated || 0) > (r?.updated || 0)) this.save();
      } else if (this.s.updated) this.save();
      this.status('Saved to your account');
    } catch (e) {
      clearTimeout(timer);
      this.mode = 'local'; this.status('Saved on this device');
    }
  }
  _local() { try { localStorage.setItem(LS_KEY, JSON.stringify(this.s)); } catch (e) { } }
  save() {
    this.s.updated = Date.now();
    this._local();
    if (this.mode !== 'db' || !this.ref) return;
    this.dirty = true;
    clearTimeout(this._t);
    this._t = setTimeout(() => this._flush(), 1200);
  }
  async _flush() {
    if (this.saving || !this.dirty) return;
    this.saving = true; this.dirty = false;
    this.status('Saving…');
    try { await this.ref.set({ state: JSON.stringify(this.s), updated: this.s.updated }); this.status('Saved to your account'); }
    catch (e) { this.status(e && e.code === 'quota_exceeded' ? 'Account storage full: saved on this device' : 'Saved on this device (sync paused)'); }
    this.saving = false;
    if (this.dirty) this._flush();
  }
  replace(obj) { this.s = { ...freshState(), ...obj }; this.save(); this.emit(); }
}

// ---------- gamification ----------
export function levelFromXp(xp) {
  let lvl = 1, need = 100, acc = 0;
  while (xp >= acc + need) { acc += need; lvl++; need = 100 + (lvl - 1) * 50; }
  return { lvl, into: xp - acc, need };
}
export function myLevel(s) {
  const p = s.play, z = s.puzzle;
  const wp = Math.min(s.nGames, 10), wz = Math.min(s.nPuzzles, 30) / 3;
  if (wp + wz === 0) return s.startElo;
  return Math.round((p * wp + z * wz + s.startElo * 2) / (wp + wz + 2));
}

// Update streak state for a visit/xp gain on date d
export function touchStreak(s, d = today()) {
  const st = s.streak;
  if (!st.last) return;
  const gap = dayDiff(st.last, d);
  if (gap <= 1) return;
  const missed = gap - 1;
  if (missed <= st.freezes) { st.freezes -= missed; st.usedFreeze = d; st.last = addDays(d, -1); }
  else { st.cur = 0; }
}

export function addXp(s, n, d = today()) {
  touchStreak(s, d);
  s.xp += n;
  s.daily[d] = (s.daily[d] || 0) + n;
  // prune daily to 400 days
  const keys = Object.keys(s.daily);
  if (keys.length > 400) for (const k of keys.sort().slice(0, keys.length - 400)) delete s.daily[k];
  let goalHit = false;
  if (s.daily[d] >= s.goal && s.streak.last !== d) {
    const gap = s.streak.last ? dayDiff(s.streak.last, d) : 99;
    s.streak.cur = gap === 1 ? s.streak.cur + 1 : 1;
    s.streak.last = d;
    s.streak.best = Math.max(s.streak.best, s.streak.cur);
    if (s.streak.cur % 7 === 0 && s.streak.freezes < 2) s.streak.freezes++;
    goalHit = true;
  }
  return goalHit;
}

export function eloUpdate(r, opp, score, k) {
  const e = 1 / (1 + 10 ** ((opp - r) / 400));
  return Math.round(r + k * (score - e));
}

export const BADGES = [
  ['first-lesson', 'First steps', 'Finish your first lesson', s => Object.keys(s.lessons).length >= 1],
  ['unit-u1', 'Foundations', 'Complete Unit 1', (s, x) => x.unitDone('u1')],
  ['unit-u2', 'Tactician', 'Complete Unit 2', (s, x) => x.unitDone('u2')],
  ['unit-u3', 'Thinker', 'Complete Unit 3', (s, x) => x.unitDone('u3')],
  ['unit-u4', 'Strategist', 'Complete Unit 4', (s, x) => x.unitDone('u4')],
  ['unit-u5', 'Graduate', 'Complete Unit 5', (s, x) => x.unitDone('u5')],
  ['streak-3', 'Warming up', '3-day streak', s => s.streak.best >= 3],
  ['streak-7', 'One week', '7-day streak', s => s.streak.best >= 7],
  ['streak-30', 'Habit formed', '30-day streak', s => s.streak.best >= 30],
  ['streak-100', 'Unstoppable', '100-day streak', s => s.streak.best >= 100],
  ['p10', 'Puzzler', 'Solve 10 puzzles', s => s.solvedTotal >= 10],
  ['p100', 'Tactics machine', 'Solve 100 puzzles', s => s.solvedTotal >= 100],
  ['p500', 'Pattern master', 'Solve 500 puzzles', s => s.solvedTotal >= 500],
  ['rush10', 'Quick eye', 'Score 10 in Puzzle Rush', s => s.rush.best >= 10],
  ['rush25', 'Lightning', 'Score 25 in Puzzle Rush', s => s.rush.best >= 25],
  ['win1', 'First win', 'Beat a bot', s => s.games.some(g => g.res === 1 && !g.imported)],
  ['beat800', 'Giant slayer', 'Beat an 800+ bot', s => s.games.some(g => g.res === 1 && g.bot >= 800)],
  ['beat1200', 'Club strength', 'Beat a 1200+ bot', s => s.games.some(g => g.res === 1 && g.bot >= 1200)],
  ['beat1600', 'Expert slayer', 'Beat a 1600+ bot', s => s.games.some(g => g.res === 1 && g.bot >= 1600)],
  ['lvl800', '800 club', 'Reach level 800', (s, x) => x.level >= 800],
  ['lvl1000', 'Four digits', 'Reach level 1000', (s, x) => x.level >= 1000],
  ['lvl1200', 'Rising star', 'Reach level 1200', (s, x) => x.level >= 1200],
  ['lvl1500', 'Strong club player', 'Reach level 1500', (s, x) => x.level >= 1500],
  ['review5', 'Self-critic', 'Review 5 games', s => s.reviews >= 5],
  ['rep5', 'Repertoire', 'Add 5 opening lines', s => s.rep.length >= 5],
  ['drill20', 'Memory palace', 'Drill 20 opening lines', s => s.drills >= 20],
  ['perfect', 'Perfect day', 'Finish every task in a daily plan', s => !!s.badges.perfect],
  ['coords20', 'Board vision', 'Score 20 in coordinates', s => s.coords.best >= 20],
];
