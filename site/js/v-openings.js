// Openings: explorer over the full named-openings database, repertoire, spaced-repetition drill.
import { Chess } from './chess.js';
import { Board } from './board.js';
import { $, $$, esc, toast, sound, legalMap, show, moveUci, moveSound, numbered } from './ui.js';
import { store, S, R, D, gain, snd, markPlan, posKey, checkBadges, today, addDays, level } from './core.js';

const INT = [0, 1, 3, 7, 14, 30, 60, 120];
let tab = 'explore';
let exMoves = []; // uci list for explorer

export const STARTER = [
  { side: 'w', m: 'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3', why: 'Italian Game (Giuoco Pianissimo): calm development, easy plans.' },
  { side: 'w', m: 'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8c5 e1g1', why: 'Italian vs Two Knights: d3 avoids all the sharp theory.' },
  { side: 'w', m: 'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3', why: 'Open Sicilian: grab space and develop fast.' },
  { side: 'w', m: 'e2e4 e7e6 d2d4 d7d5 b1c3 g8f6 c1g5', why: 'French Defence: classical development with pressure on f6.' },
  { side: 'w', m: 'e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 c8f5 e4g3', why: 'Caro-Kann Classical: kick the bishop and develop.' },
  { side: 'b', m: 'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5', why: 'Answer 1.e4 with 1...e5: mirror the centre and develop.' },
  { side: 'b', m: 'e2e4 e7e5 g1f3 b8c6 f1b5 a6 b5a4 g8f6', why: 'Ruy Lopez Morphy Defence: the main line, sound and natural.' },
  { side: 'b', m: 'e2e4 e7e5 d2d4 e5d4 d1d4 b8c6', why: 'Centre Game: develop with tempo on the early queen.' },
  { side: 'b', m: 'd2d4 d7d5 c2c4 e7e6 b1c3 g8f6', why: 'Queen’s Gambit Declined: rock solid against 1.d4.' },
  { side: 'b', m: 'd2d4 d7d5 c1f4 g8f6 e2e3 c7c5', why: 'Against the London: hit the centre with ...c5.' },
];

export function nameFor(ucis) {
  const ch = new Chess(); let best = null;
  const k0 = D.MAP.get(posKey(ch.fen())); if (k0) best = k0[0];
  for (const u of ucis) { if (!moveUci(ch, u)) break; const l = D.MAP.get(posKey(ch.fen())); if (l) best = l[0]; }
  return best;
}
function sansOf(ucis) { const ch = new Chess(); const out = []; for (const u of ucis) { const m = moveUci(ch, u); if (!m) break; out.push(m.san); } return out; }

export function addRep(side, ucis, quiet) {
  const s = S(); const m = ucis.join(' ');
  if (ucis.length < 2) { toast('Play a few moves first.'); return false; }
  if (s.rep.some(r => r.m === m && r.side === side)) { if (!quiet) toast('Already in your repertoire.'); return false; }
  if (s.rep.length >= 80) { toast('Repertoire is full (80 lines). Delete some first.'); return false; }
  const o = nameFor(ucis);
  s.rep.push({ id: 'r' + Date.now() + Math.random().toString(36).slice(2, 6), side, m, name: o ? o.n : 'Custom line', eco: o ? o.e : '', box: 0, due: today(), added: today() });
  checkBadges(); store.save();
  if (!quiet) toast('Added to your repertoire as ' + (side === 'w' ? 'White' : 'Black'), 'acc');
  return true;
}

export function renderOpenings(el, arg = {}) {
  if (arg.tab) tab = arg.tab;
  if (arg.moves) { exMoves = arg.moves; tab = 'explore'; }
  const due = S().rep.filter(r => r.due <= today()).length;
  el.innerHTML = `<div class="sectionhead" style="margin-top:0"><div><h1>Openings</h1><p class="mute" style="margin:0">All 3,865 named openings, plus a trainer that drills your own lines until they stick.</p></div></div>
  <div class="tabs">${[['explore', 'Explorer'], ['rep', `My repertoire · ${S().rep.length}`], ['drill', `Drill${due ? ' · ' + due + ' due' : ''}`]].map(([k, t]) => `<button class="${tab === k ? 'on' : ''}" data-t="${k}">${t}</button>`).join('')}</div><div id="oh"><p class="mute">Loading the openings database…</p></div>`;
  $$('[data-t]', el).forEach(b => b.onclick = () => { stop(); tab = b.dataset.t; renderOpenings(el); });
  const host = $('#oh', el); let stopFn = null; const stop = () => { stopFn && stopFn(); stopFn = null; };
  D.opsReady.then(() => {
    if (!host.isConnected) return;
    if (tab === 'rep') rep(host, el); else if (tab === 'drill') stopFn = drill(host, el); else explore(host, el);
  }).catch(() => host.innerHTML = '<p class="feedback bad">The openings database could not load. Reload the page to try again.</p>');
  return () => stop();
}

function explore(host, el) {
  host.innerHTML = `<div class="play"><div><div id="eb"></div><div class="row" style="margin-top:10px"><button class="btn sm" id="eback">← Back</button><button class="btn sm" id="ereset">Reset</button><button class="btn sm" id="eflip">Flip</button></div></div>
  <div class="panel"><div><span class="small mute" id="eeco"></span><h2 id="ename" style="margin:2px 0 6px">Starting position</h2><p id="emoves" class="small mute" style="margin:0"></p></div>
  <div class="row"><button class="btn sm pri" id="aw">Learn as White</button><button class="btn sm pri" id="ab">Learn as Black</button><button class="btn sm" id="eask">Ask the coach</button></div>
  <p id="eai" class="small" style="white-space:pre-wrap;margin:0"></p>
  <div><b>Named continuations</b><div class="list" id="econt" style="max-height:260px;margin-top:6px"></div></div>
  <div><label for="eq"><b>Search all openings</b></label><input type="search" id="eq" placeholder="Name or ECO code, e.g. Sicilian Najdorf, C50" style="margin-top:6px"><div class="list" id="eres" style="max-height:260px;margin-top:6px"></div></div></div></div>`;
  const board = new Board($('#eb', host)); let ch;
  const load = () => {
    ch = new Chess(); for (const u of exMoves) if (!moveUci(ch, u)) break;
    const h = ch.history({ verbose: true }); const l = h[h.length - 1];
    show(board, ch, l ? [l.from, l.to] : null); board.setLegal(legalMap(ch));
    const o = nameFor(exMoves);
    $('#ename', host).textContent = o ? o.n : 'Starting position'; $('#eeco', host).textContent = o ? o.e : '';
    $('#emoves', host).textContent = exMoves.length ? numbered(new Chess().fen(), sansOf(exMoves)) : 'Play a move on the board, pick a continuation, or search.';
    // continuations: group all named lines that extend the current move list
    const pre = exMoves.join(' '); const groups = new Map();
    for (const op of D.OPS) {
      if (pre && !(op.m === pre || op.m.startsWith(pre + ' '))) continue;
      const rest = op.m.split(' ').slice(exMoves.length); if (!rest.length) continue;
      const g = groups.get(rest[0]) || { n: 0, short: null, len: 99 }; g.n++;
      if (rest.length < g.len) { g.len = rest.length; g.short = op; }
      groups.set(rest[0], g);
    }
    const arr = [...groups.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 30);
    const tmp = new Chess(ch.fen());
    $('#econt', host).innerHTML = arr.map(([u, g]) => { const m = tmp.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); const san = m ? m.san : u; if (m) tmp.undo(); return `<button class="li" data-u="${u}"><span class="eco">${esc(san)}</span><span class="nm">${esc(g.short ? g.short.n : '')}</span><span class="small mute">${g.n} line${g.n > 1 ? 's' : ''}</span></button>`; }).join('') || '<p class="small mute">No named lines go deeper from here. You are out of “book”.</p>';
    $$('#econt [data-u]', host).forEach(b => b.onclick = () => { exMoves.push(b.dataset.u); load(); });
  };
  board.opts.onMove = (from, to, promo) => { const m = ch.move({ from, to, promotion: promo || undefined }); if (!m) return load(); moveSound(m, ch, snd()); exMoves.push(from + to + (m.promotion || '')); load(); };
  $('#eback', host).onclick = () => { exMoves.pop(); load(); };
  $('#ereset', host).onclick = () => { exMoves = []; load(); };
  $('#eflip', host).onclick = () => board.flip();
  $('#aw', host).onclick = () => addRep('w', exMoves);
  $('#ab', host).onclick = () => addRep('b', exMoves);
  $('#eq', host).oninput = e => {
    const q = e.target.value.trim().toLowerCase(); const out = $('#eres', host);
    if (q.length < 2) { out.innerHTML = ''; return; }
    const res = D.OPS.filter(o => o.n.toLowerCase().includes(q) || o.e.toLowerCase() === q).slice(0, 60);
    out.innerHTML = res.map((o, k) => `<button class="li" data-k="${k}"><span class="eco">${esc(o.e)}</span><span class="nm">${esc(o.n)}</span><span class="small mute">${o.m.split(' ').length} ply</span></button>`).join('') || '<p class="small mute">No matches.</p>';
    $$('[data-k]', out).forEach(b => b.onclick = () => { exMoves = res[+b.dataset.k].m.split(' '); load(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
  };
  $('#eask', host).onclick = async e => {
    const { ask, COACH_RULES, getSample, profileSummary } = await import('./coach.js');
    const out = $('#eai', host); const o = nameFor(exMoves);
    if (!(await getSample())) { out.textContent = 'The AI coach is not available here.'; return; }
    if (!exMoves.length) { out.textContent = 'Play or pick some moves first.'; return; }
    e.currentTarget.disabled = true; out.textContent = 'Thinking…';
    try { await ask(`${COACH_RULES}\n\n${profileSummary(S())}\n\nOpening: ${o ? o.n + ' (' + o.e + ')' : 'unnamed line'}. Moves: ${numbered(new Chess().fen(), sansOf(exMoves))}.\nExplain the main ideas and typical plans for both sides, the most common trap or mistake at club level, and whether it suits a player at the student's level. Under 170 words.`, { onText: x => { out.textContent = x.text; } }); }
    catch (err) { out.textContent = 'The coach could not answer right now.'; }
    e.currentTarget.disabled = false;
  };
  load();
}

function rep(host, el) {
  const s = S();
  host.innerHTML = `<div class="card" style="margin-bottom:16px"><div class="row" style="justify-content:space-between"><div style="flex:1;min-width:240px"><h3>Coach’s starter repertoire</h3><p class="mute small" style="margin:0">Ten simple, sound lines chosen for players under 1200: the Italian Game as White, 1...e5 against 1.e4 and the Queen’s Gambit Declined against 1.d4. Principled moves, few traps to memorise.</p></div><button class="btn pri" id="starter">Add all ten</button></div></div>
  ${s.rep.length ? `<div class="list" style="max-height:none">${s.rep.map((r, k) => `<div class="li"><span class="eco">${esc(r.eco || '–')}</span><span class="nm"><b>${esc(r.name)}</b><br><span class="small mute">${esc(numbered(new Chess().fen(), sansOf(r.m.split(' '))))}</span></span><span class="tag ${r.side === 'w' ? '' : 'acc'}">${r.side === 'w' ? 'White' : 'Black'}</span><span class="small mute" style="width:92px;text-align:right">${r.due <= today() ? 'Due now' : 'Next ' + r.due.slice(5)}</span><button class="btn sm" data-x="${k}" aria-label="Delete ${esc(r.name)}">Delete</button></div>`).join('')}</div>` : '<p class="mute">Your repertoire is empty. Add the starter lines, or find openings in the Explorer and press “Learn as White/Black”.</p>'}`;
  $('#starter', host).onclick = () => { let n = 0; for (const l of STARTER) if (addRep(l.side, l.m.split(' '), true)) n++; toast(n ? `Added ${n} lines` : 'Already added', 'acc'); renderOpenings(el, { tab: 'rep' }); };
  $$('[data-x]', host).forEach(b => b.onclick = () => { S().rep.splice(+b.dataset.x, 1); store.save(); renderOpenings(el, { tab: 'rep' }); });
}

function drill(host, el) {
  const s = S();
  if (!s.rep.length) { host.innerHTML = '<div class="card"><h2>Nothing to drill yet</h2><p>Add lines to your repertoire first.</p><button class="btn pri" id="gr">Go to repertoire</button></div>'; $('#gr', host).onclick = () => renderOpenings(el, { tab: 'rep' }); return null; }
  const due = s.rep.filter(r => r.due <= today());
  const queue = due.length ? due.slice() : s.rep.slice().sort((a, b) => a.box - b.box || (a.due < b.due ? -1 : 1)).slice(0, 5);
  let cancelled = false, k = 0, tmo;
  host.innerHTML = `<div class="play"><div id="db"></div><div class="panel"><div class="row" style="justify-content:space-between"><span class="tag acc" id="dq"></span><span class="small mute">${due.length ? 'Due today' : 'All caught up: extra practice'}</span></div><h2 id="dn"></h2><p id="dm" class="small mute"></p><div id="df" class="feedback info">Your move.</div><div class="row"><button class="btn" id="dh">Show move</button><button class="btn pri" id="dnext" hidden>Next line</button></div><p class="small mute">Lines you get right come back later (1, 3, 7, 14, 30… days). Misses come back tomorrow.</p></div></div>`;
  const board = new Board($('#db', host));
  const f = (c, t) => { const e = $('#df', host); e.className = 'feedback ' + c; e.textContent = t; };
  const one = () => {
    const r = queue[k];
    if (!r) { host.innerHTML = `<div class="card"><h2>Session complete</h2><p>${queue.length} line${queue.length > 1 ? 's' : ''} drilled.</p><button class="btn pri" id="more">Drill more</button></div>`; $('#more', host).onclick = () => renderOpenings(el, { tab: 'drill' }); return; }
    const mv = r.m.split(' '); const ch = new Chess(); let i = 0, errors = 0;
    $('#dq', host).textContent = `${k + 1} / ${queue.length}`; $('#dn', host).textContent = r.name; $('#dm', host).textContent = `You play ${r.side === 'w' ? 'White' : 'Black'} · ${r.eco || ''}`;
    $('#dnext', host).hidden = true; $('#dh', host).hidden = false;
    board.setOrientation(r.side); show(board, ch); board.setLegal(null); board.setArrows([]);
    const auto = () => {
      if (cancelled) return;
      if (i >= mv.length) return finish();
      const turn = i % 2 === 0 ? 'w' : 'b';
      if (turn !== r.side) { tmo = setTimeout(() => { if (cancelled) return; const m = moveUci(ch, mv[i]); moveSound(m, ch, snd()); show(board, ch, [m.from, m.to]); i++; auto(); }, i === 0 ? 400 : 500); board.setLegal(null); }
      else { board.setLegal(legalMap(ch)); f('info', 'Your move.'); }
    };
    board.opts.onMove = (from, to, promo) => {
      const u = from + to + (promo || ''); const m = ch.move({ from, to, promotion: promo || undefined }); if (!m) { show(board, ch); return auto(); }
      if (u === mv[i] || (mv[i].length === 5 && u === mv[i])) { moveSound(m, ch, snd()); show(board, ch, [m.from, m.to]); board.setArrows([]); i++; f('ok', `${m.san} ✓`); auto(); }
      else { ch.undo(); errors++; sound('bad', snd()); show(board, ch); board.setLegal(legalMap(ch)); board.setArrows([[mv[i].slice(0, 2), mv[i].slice(2, 4), 'g']]); f('bad', `${m.san} isn’t your line. Play the arrow move.`); }
    };
    $('#dh', host).onclick = () => { if (i < mv.length) { errors++; board.setArrows([[mv[i].slice(0, 2), mv[i].slice(2, 4), 'g']]); } };
    const finish = () => {
      board.setLegal(null);
      r.box = errors ? Math.max(0, r.box - 2) : Math.min(7, r.box + 1); r.due = addDays(today(), errors ? 1 : INT[r.box]);
      S().drills++; markPlan('opening');
      f(errors ? 'info' : 'ok', errors ? `Line done with ${errors} slip${errors > 1 ? 's' : ''}. It comes back tomorrow.` : `Perfect! Next review in ${INT[r.box]} day${INT[r.box] > 1 ? 's' : ''}.`);
      gain(errors ? 5 : 10, 'Opening drill');
      $('#dh', host).hidden = true; $('#dnext', host).hidden = false; $('#dnext', host).focus();
    };
    auto();
  };
  $('#dnext', host).onclick = () => { k++; one(); };
  one();
  return () => { cancelled = true; clearTimeout(tmo); };
}
