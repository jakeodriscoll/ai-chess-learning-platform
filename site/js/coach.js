// AI coach: asks Claude (via the page's `sample` capability) with the player's profile as context.
import { themeName } from './ui.js';
import { myLevel } from './store.js';
import { UNITS, LESSONS } from './lessons.js';

let SAMPLE = null, tried = false;
export async function getSample() {
  if (SAMPLE || tried) return SAMPLE;
  tried = true;
  try { SAMPLE = window.claude && window.claude.use ? await window.claude.use('sample') : null; } catch (e) { SAMPLE = null; }
  return SAMPLE;
}
export const aiReady = () => !!SAMPLE;

export const COACH_RULES = `You are a warm, direct chess coach inside a daily training app. Your student is an adult improver.
Rules:
- Pitch every explanation at the student's current level (given below). Below 1000: plain language, one idea at a time, name the pattern (fork, pin, hanging piece…). Above 1400: you may use more technical terms.
- When engine lines or solutions are provided, treat them as the truth. Never invent moves, evaluations or variations that are not in the data you were given. If you are not sure about a concrete move, talk about the idea instead.
- Use standard algebraic notation (Nf3, exd5, O-O).
- Be concise: at most about 160 words unless asked for more. Short paragraphs or a few "- " bullet points. No headings, no tables, no emoji.
- End with one concrete thing to practise, when it fits.`;

export function profileSummary(s, extra = {}) {
  const lvl = myLevel(s);
  const th = Object.entries(s.themes).filter(([, v]) => v[0] >= 3).map(([k, v]) => [k, v[1] / v[0], v[0]]);
  th.sort((a, b) => a[1] - b[1]);
  const weak = th.slice(0, 3).map(([k, a, n]) => `${themeName(k)} ${Math.round(a * 100)}% of ${n}`).join('; ') || 'not enough data yet';
  const strong = th.slice(-3).reverse().map(([k, a, n]) => `${themeName(k)} ${Math.round(a * 100)}%`).join('; ') || 'not enough data yet';
  const done = LESSONS.filter(l => s.lessons[l.id]).map(l => l.title);
  const next = LESSONS.find(l => !s.lessons[l.id]);
  const games = s.games.slice(-5).map(g => `${g.res === 1 ? 'won' : g.res === 0 ? 'lost' : g.res === .5 ? 'drew' : 'played'} ${g.imported ? 'an imported online game' : 'vs ' + g.bot + ' bot'} as ${g.col === 'w' ? 'White' : 'Black'}${g.acc ? ` (accuracy ${g.acc}%)` : ''}${g.note ? ', ' + g.note : ''}`).join('; ') || 'none yet';
  const rep = s.rep.map(r => `${r.side === 'w' ? 'White' : 'Black'}: ${r.name}`).slice(0, 8).join('; ') || 'none yet';
  return `STUDENT PROFILE
- Level estimate: ${lvl} (started at ${s.startElo}, which they gave as their chess.com 10-minute rating). Game rating vs bots: ${s.play} over ${s.nGames} games. Puzzle rating: ${s.puzzle} over ${s.nPuzzles} puzzles.
- Weakest puzzle themes: ${weak}. Strongest: ${strong}.
- Lessons completed (${done.length}/${LESSONS.length}): ${done.slice(-6).join(', ') || 'none yet'}. Next lesson in the path: ${next ? next.title : 'path complete'}.
- Recent games: ${games}.
- Opening repertoire: ${rep}.
- Streak: ${s.streak.cur} days (best ${s.streak.best}).`;
}

export async function ask(prompt, { onText, signal, json, tier = 'default' } = {}) {
  const sm = await getSample();
  if (!sm) throw { code: 'not_granted', message: 'The AI coach is not available here.' };
  if (json) return sm.json(prompt, { modelTier: tier, signal });
  const r = await sm(prompt, { onText, signal, modelTier: tier, cache: false });
  return r.text;
}

// Rule-based tip used when the AI is unavailable, and as the instant default.
export function offlineTip(s) {
  const lvl = myLevel(s);
  const th = Object.entries(s.themes).filter(([, v]) => v[0] >= 4).map(([k, v]) => [k, v[1] / v[0]]).sort((a, b) => a[1] - b[1]);
  const lastGame = s.games[s.games.length - 1];
  if (!s.nPuzzles && !s.nGames) return 'Welcome! At around ' + lvl + ', the fastest way to improve is to stop losing pieces. Start with the first lesson, “The blunder check”, then solve ten puzzles. Before every move in your games, ask: what are the checks, captures and threats?';
  if (lastGame && lastGame.blunders >= 2) return `Your last game had ${lastGame.blunders} blunders. That is normal at this stage, and it is the biggest thing to fix. In today’s game, turn on blunder alerts and pause on every move to run Checks, Captures, Threats for your opponent first.`;
  if (th.length && th[0][1] < .6) return `Your weakest pattern right now is ${themeName(th[0][0]).toLowerCase()} (${Math.round(th[0][1] * 100)}% solved). Today’s puzzle set focuses on it. Slow down, and before you move, name the pattern you’re using out loud.`;
  if (s.rep.length < 2) return 'You don’t have an opening repertoire yet. Add the coach’s starter lines in Openings: one plan as White and one answer each to 1.e4 and 1.d4 is all you need below 1200.';
  return `Good momentum: ${s.streak.cur} day${s.streak.cur === 1 ? '' : 's'} in a row. Keep the routine: one lesson, ten puzzles, one slow game you review afterwards. Reviewing your own games is where most improvement happens.`;
}
