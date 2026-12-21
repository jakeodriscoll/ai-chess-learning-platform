// App shell: navigation, header stats, onboarding, boot.
import { $, $$, esc, ICON, modal, toast } from './ui.js';
import { store, S, R, level, dailyVisit, ensurePlan, checkBadges, today } from './core.js';
import { renderToday, renderLearn, renderLesson } from './v-learn.js';
import { renderPuzzles } from './v-puzzles.js';
import { renderOpenings } from './v-openings.js';
import { renderPlay, renderReview } from './v-play.js';
import { renderCoach, renderProfile } from './v-coach.js';

const NAV = [['today', 'Today'], ['learn', 'Learn'], ['puzzles', 'Puzzles'], ['openings', 'Openings'], ['play', 'Play'], ['coach', 'Coach'], ['profile', 'Profile']];
const VIEWS = { today: renderToday, learn: renderLearn, lesson: renderLesson, puzzles: renderPuzzles, openings: renderOpenings, play: renderPlay, review: renderReview, coach: renderCoach, profile: renderProfile };
const PARENT = { lesson: 'learn', review: 'play' };
let cur = null, cleanup = null, skipHash = false;

function navHtml(mobile) {
  const due = S().rep.filter(r => r.due <= today()).length;
  const p = S().plan.date === today() ? S().plan.done : {};
  const left = 5 - [p.lesson, (p.puzzles || 0) >= 10, p.opening, p.game, p.review].filter(Boolean).length;
  const badge = { today: left, openings: due };
  return NAV.map(([k, t]) => `<a href="#${k}" data-v="${k}" class="${(PARENT[cur] || cur) === k ? 'on' : ''}">${ICON[k]}<span>${t}</span>${badge[k] ? `<span class="badge">${badge[k]}</span>` : ''}</a>`).join('');
}
function chrome() {
  const s = S();
  $('#navlinks').innerHTML = navHtml(); $('#mobnav').innerHTML = navHtml(true);
  $$('[data-v]').forEach(a => a.onclick = e => { e.preventDefault(); go(a.dataset.v); });
  const xp = s.daily[today()] || 0;
  $('#tb-streak').innerHTML = `${s.streak.cur ? ICON.flame : ICON.flameOff}${s.streak.cur}${s.streak.freezes ? `<span title="Streak freezes">${ICON.ice}</span>` : ''}`;
  $('#tb-xp').innerHTML = `${ICON.bolt}${xp}<span class="mute small" style="font-weight:500">/${s.goal}</span>`;
  $('#tb-elo').innerHTML = `${ICON.crown}${level()}`;
  $('#sidefoot').innerHTML = `Streak freezes protect your streak if you miss a day. You earn one every 7 days (max 2).`;
}
R.chrome = chrome;

export function go(v, arg) {
  if (!VIEWS[v]) v = 'today';
  if (PARENT[v] && !arg) v = PARENT[v];
  try { cleanup && cleanup(); } catch (e) { }
  cleanup = null;
  cur = v;
  $$('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
  const top = PARENT[v] || v;
  if (location.hash !== '#' + top) { skipHash = true; location.hash = top; }
  chrome();
  const el = $('#v-' + v);
  try { const c = VIEWS[v](el, arg); if (typeof c === 'function') cleanup = c; }
  catch (e) { console.error(e); el.innerHTML = `<div class="feedback bad">Something went wrong loading this page. ${esc(e.message || '')}</div>`; }
  window.scrollTo(0, 0);
}
R.go = go;
addEventListener('hashchange', () => { if (skipHash) { skipHash = false; return; } const h = location.hash.slice(1); if (h !== (PARENT[cur] || cur)) go(h); });

function onboard() {
  const box = $('#modal'); box.dataset.lock = '1';
  let elo = 600, goal = 50;
  modal(`<h2>Welcome to your chess coach</h2><p>Lessons, puzzles, openings and games, organised into one short session a day. Your coach adapts as your rating grows.</p>
  <label for="ob-elo"><b>Your current rating</b> <span class="small mute">(chess.com 10-minute, or your best guess)</span></label>
  <div class="seg" id="ob-e" style="margin:8px 0;flex-wrap:wrap">${[400, 600, 800, 1000, 1200, 1500].map(v => `<button data-e="${v}" class="${v === 600 ? 'on' : ''}">${v === 1500 ? '1500+' : v}</button>`).join('')}</div>
  <input type="text" inputmode="numeric" id="ob-elo" value="600" aria-label="Exact rating">
  <p style="margin:16px 0 6px"><b>Daily goal</b></p>
  <div class="seg" id="ob-g" style="flex-wrap:wrap">${[[20, 'Casual'], [50, 'Regular'], [100, 'Serious'], [150, 'Intense']].map(([v, t]) => `<button data-g="${v}" class="${v === 50 ? 'on' : ''}">${t} · ${v} XP</button>`).join('')}</div>
  <p class="small mute" style="margin-top:8px">Regular is about 20–30 minutes a day.</p>
  <button class="btn pri" id="ob-go" style="width:100%;margin-top:14px">Start training</button>`, (b, close) => {
    $$('#ob-e button', b).forEach(x => x.onclick = () => { elo = +x.dataset.e; $('#ob-elo', b).value = elo; $$('#ob-e button', b).forEach(y => y.classList.toggle('on', y === x)); });
    $$('#ob-g button', b).forEach(x => x.onclick = () => { goal = +x.dataset.g; $$('#ob-g button', b).forEach(y => y.classList.toggle('on', y === x)); });
    $('#ob-go', b).onclick = () => {
      if (S().onboarded) { delete box.dataset.lock; close(); go('today'); return; }
      const v = parseInt($('#ob-elo', b).value, 10); if (v >= 100 && v <= 3000) elo = v;
      const s = S(); s.startElo = elo; s.play = elo; s.puzzle = elo; s.goal = goal; s.onboarded = true;
      const bots = [400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000, 2400]; s.settings.bot = bots.reduce((a, c) => Math.abs(c - elo) < Math.abs(a - elo) ? c : a);
      s.plan = { date: null, done: {} }; ensurePlan();
      dailyVisit(); store.save(); delete box.dataset.lock; close(); go('today');
    };
  });
}
R.onboard = onboard;

store.on(() => { const m = $('#modal'); if (S().onboarded && m.dataset.lock) { delete m.dataset.lock; m.hidden = true; } chrome(); if (cur && !['lesson', 'review', 'play', 'puzzles'].includes(cur)) go(cur); });
const start = (location.hash.slice(1) || 'today');
if (S().onboarded) dailyVisit();
go(VIEWS[start] ? start : 'today');
store.connect().then(() => {
  if (!S().onboarded) { if ($('#modal').hidden) onboard(); } else { dailyVisit(); checkBadges(); chrome(); }
});
// Show onboarding quickly for brand-new local users even if the account check is slow.
setTimeout(() => { if (!S().onboarded && $('#modal').hidden) onboard(); }, 4000);
