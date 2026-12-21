// Puzzles: rated, themes, rush, my mistakes, board vision.
import { Chess } from './chess.js';
import { Board } from './board.js';
import { $, $$, esc, toast, sound, legalMap, show, moveUci, moveSound, themeName, THEMES, numbered } from './ui.js';
import { store, S, R, D, engine, gain, snd, level, pickPuzzle, recordPuzzle, markPlan, checkBadges, today, addDays } from './core.js';
import { puzzleRunner, wait } from './v-learn.js';
import { winPct } from './engine.js';

const INT = [0, 1, 3, 7, 14, 30, 60, 120];
let tab = 'rated', filter = '';

export function renderPuzzles(el, arg = {}) {
  if (arg.theme !== undefined) { filter = arg.theme || ''; tab = 'rated'; }
  if (arg.tab) tab = arg.tab;
  const dueM = S().mistakes.filter(m => m.due <= today()).length;
  el.innerHTML = `<div class="sectionhead" style="margin-top:0"><h1>Puzzles</h1><span class="tag acc">Puzzle rating ${S().puzzle}</span></div>
  <div class="tabs" role="tablist">${[['rated', 'Rated'], ['themes', 'Themes'], ['rush', 'Puzzle Rush'], ['mistakes', `My mistakes${dueM ? ' · ' + dueM : ''}`], ['vision', 'Board vision']].map(([k, t]) => `<button role="tab" class="${tab === k ? 'on' : ''}" data-t="${k}">${t}</button>`).join('')}</div><div id="pz"></div>`;
  $$('[data-t]', el).forEach(b => b.onclick = () => { stop(); tab = b.dataset.t; renderPuzzles(el); });
  const host = $('#pz', el);
  let stopFn = null; const stop = () => { stopFn && stopFn(); stopFn = null; };
  const loading = () => host.innerHTML = '<p class="mute">Loading 9,000 puzzles…</p>';
  if (tab === 'themes') { loading(); D.puzReady.then(() => themes(host, el)); }
  else if (tab === 'rush') { loading(); D.puzReady.then(() => { stopFn = rush(host); }); }
  else if (tab === 'mistakes') stopFn = mistakes(host);
  else if (tab === 'vision') stopFn = vision(host);
  else { loading(); D.puzReady.then(() => { stopFn = rated(host); }).catch(() => host.innerHTML = '<p class="feedback bad">Puzzles could not load. Reload the page to try again.</p>'); }
  return () => stop();
}

function rated(host) {
  host.innerHTML = `<div class="play"><div id="pb"></div><div class="panel">
    <div class="row" style="justify-content:space-between"><b style="font:800 22px Outfit" id="pr">${S().puzzle}</b><span id="pd" class="tag"></span></div>
    <label class="small mute" for="pf">Theme</label>
    <select id="pf"><option value="">All themes (mixed)</option>${Object.entries(THEMES).map(([k, [n]]) => `<option value="${k}" ${k === filter ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
    <div id="pmsg" class="feedback info">Loading…</div>
    <div class="row"><button class="btn" id="ph">Hint</button><button class="btn" id="ps">Solution</button><button class="btn pri" id="pn" hidden>Next puzzle</button></div>
    <div id="pafter" hidden><p class="small mute" id="pthemes"></p><div class="row"><button class="btn sm" id="pask">Ask the coach why</button><a class="btn sm" id="plink" href="#" target="_blank" rel="noopener">See the original game</a></div><p id="pai" class="small" style="white-space:pre-wrap;margin-top:10px"></p></div>
  </div></div>`;
  const board = new Board($('#pb', host)); let run, p, avoid = [];
  const msg = (c, t) => { const m = $('#pmsg', host); m.className = 'feedback ' + c; m.textContent = t; };
  const next = () => {
    run && run.stop();
    p = pickPuzzle({ theme: filter, rating: S().puzzle, avoid }); avoid.push(p.id);
    $('#pn', host).hidden = true; $('#pafter', host).hidden = true; $('#ph', host).hidden = $('#ps', host).hidden = false; $('#pai', host).textContent = ''; $('#pd', host).textContent = '';
    msg('info', 'Watch your opponent’s move…');
    run = puzzleRunner(board, p, {
      ready: () => msg('info', `${run.solver === 'w' ? 'White' : 'Black'} to move. Find the best move.${filter ? ' Theme: ' + themeName(filter) + '.' : ''}`),
      wrong: san => msg('bad', `${san} is not the answer. You can still try again (no rating gain).`),
      right: () => msg('info', 'Best move! Keep going…'),
      solved: first => done(first),
      shown: () => done(false, true),
    });
  };
  let counted = false;
  const done = (ok, shown) => {
    if (!counted) {
      counted = true;
      const d = recordPuzzle(p, ok);
      $('#pr', host).textContent = S().puzzle;
      const t = $('#pd', host); t.textContent = (d >= 0 ? '+' : '') + d; t.className = 'tag ' + (d >= 0 ? 'ok' : 'bad');
    }
    msg(ok ? 'ok' : shown ? 'info' : 'ok', ok ? 'Solved on the first try!' : shown ? 'That was the solution. Look at why it works.' : 'Solved, after a miss.');
    $('#ph', host).hidden = $('#ps', host).hidden = true; $('#pn', host).hidden = false; $('#pn', host).focus();
    $('#pafter', host).hidden = false;
    $('#pthemes', host).textContent = `Rated ${p.rating} · ${p.themes.filter(t => THEMES[t]).map(themeName).join(', ')}`;
    $('#plink', host).href = 'https://lichess.org/training/' + encodeURIComponent(p.id);
  };
  $('#pn', host).onclick = () => { counted = false; next(); };
  $('#ph', host).onclick = () => { run.hint(); msg('info', 'Move the highlighted piece. (Hints count as a miss.)'); };
  $('#ps', host).onclick = () => run.solution();
  $('#pf', host).onchange = e => { filter = e.target.value; counted = false; next(); };
  $('#pask', host).onclick = async e => {
    const b = e.currentTarget, out = $('#pai', host);
    const { ask, COACH_RULES, getSample } = await import('./coach.js');
    if (!(await getSample())) { out.textContent = 'The AI coach is not available here. Tip: replay the solution and name the pattern: ' + p.themes.filter(t => THEMES[t]).map(themeName).join(', ') + '.'; return; }
    b.disabled = true; out.textContent = 'Thinking…';
    const sol = run.solutionSan();
    try {
      await ask(`${COACH_RULES}\n\nStudent level: about ${S().puzzle}.\nPuzzle position (FEN, ${run.solver === 'w' ? 'White' : 'Black'} to move): ${run.startFen()}\nCorrect solution (verified by engine): ${numbered(run.startFen(), sol)}\nThemes: ${p.themes.join(', ')}\n\nExplain in under 120 words why this solution works and what clue in the position should have pointed to it. Don't suggest other moves.`, { onText: x => { out.textContent = x.text; } });
    } catch (err) { out.textContent = 'The coach could not answer right now.'; }
    b.disabled = false;
  };
  next();
  return () => run && run.stop();
}

function themes(host, el) {
  const s = S();
  const counts = {}; for (const p of D.PUZ) for (const t of p[4].split(' ')) counts[t] = (counts[t] || 0) + 1;
  host.innerHTML = `<p class="mute">Pick a pattern to train. Your accuracy shows once you have tried a few.</p><div class="lessons">${Object.entries(THEMES).filter(([k]) => counts[k]).map(([k, [n, d]]) => {
    const v = s.themes[k]; const a = v && v[0] ? Math.round(v[1] / v[0] * 100) : null;
    return `<button class="lesson" data-th="${k}" style="min-height:110px"><div class="top"><b>${esc(n)}</b>${a != null ? `<span class="tag ${a >= 70 ? 'ok' : a >= 45 ? 'acc' : 'bad'}">${a}%</span>` : ''}</div><p>${esc(d)}</p><span class="small mute" style="margin-top:auto">${counts[k]} puzzles${v ? ` · ${v[0]} tried` : ''}</span></button>`;
  }).join('')}</div>`;
  $$('[data-th]', host).forEach(b => b.onclick = () => renderPuzzles(el, { theme: b.dataset.th }));
}

function rush(host) {
  let timer, run, alive = true;
  const intro = () => {
    host.innerHTML = `<div class="play"><div id="rb"></div><div class="panel"><h2>Puzzle Rush</h2><p>Solve as many as you can in <b>3 minutes</b>. They start easy and get harder. Three wrong answers and you are out.</p><div class="kpis"><div class="kpi"><b>${S().rush.best}</b><span>Personal best</span></div><div class="kpi"><b>${S().rush.runs}</b><span>Runs</span></div></div><button class="btn pri" id="go">Start</button></div></div>`;
    const b = new Board($('#rb', host)); b.setPosition('start');
    $('#go', host).onclick = start;
  };
  const start = () => {
    host.innerHTML = `<div class="play"><div id="rb"></div><div class="panel"><div class="row" style="justify-content:space-between"><b style="font:800 40px Outfit" id="sc">0</b><span class="clock run" id="tm">3:00</span></div><div class="progress"><div id="tbar" style="width:100%"></div></div><p id="st" class="feedback info">Go!</p><p class="small mute" id="lives">Lives: ●●●</p><button class="btn" id="quit">End run</button></div></div>`;
    const board = new Board($('#rb', host));
    let score = 0, strikes = 0, t = 180, avoid = [];
    const end = () => {
      clearInterval(timer); run && run.stop(); if (!alive) return;
      const s = S(); s.rush.runs++; const pb = score > s.rush.best; if (pb) s.rush.best = score;
      if (score) gain(Math.min(60, score * 2), 'Puzzle Rush'); else { checkBadges(); store.save(); }
      host.innerHTML = `<div class="card" style="text-align:center;max-width:520px;margin:0 auto"><h2>${pb ? 'New personal best!' : 'Run over'}</h2><p style="font:800 64px/1 Outfit;margin:10px 0">${score}</p><p class="mute">Best: ${s.rush.best}</p><button class="btn pri" id="again">Play again</button></div>`;
      $('#again', host).onclick = start;
    };
    const one = () => {
      if (!alive) return;
      const p = pickPuzzle({ rating: 450 + score * 55, avoid }); avoid.push(p.id);
      run = puzzleRunner(board, p, {
        delay: 300,
        ready: () => { $('#st', host).textContent = `${run.solver === 'w' ? 'White' : 'Black'} to move`; $('#st', host).className = 'feedback info'; },
        wrong: () => { strikes++; $('#lives', host).textContent = 'Lives: ' + '●'.repeat(3 - strikes) + '○'.repeat(strikes); run.stop(); recordPuzzle(p, false, { rated: false, xp: false }); if (strikes >= 3) end(); else { $('#st', host).textContent = 'Wrong!'; $('#st', host).className = 'feedback bad'; setTimeout(one, 500); } },
        solved: first => { if (!first) return; score++; $('#sc', host).textContent = score; recordPuzzle(p, true, { rated: false, xp: false }); setTimeout(one, 250); },
      });
    };
    timer = setInterval(() => { t--; if (!$('#tm', host)) return clearInterval(timer); $('#tm', host).textContent = `${t / 60 | 0}:${String(t % 60).padStart(2, '0')}`; $('#tbar', host).style.width = (t / 180 * 100) + '%'; if (t <= 0) end(); }, 1000);
    $('#quit', host).onclick = end;
    one();
  };
  intro();
  return () => { alive = false; clearInterval(timer); run && run.stop(); };
}

function mistakes(host) {
  const s = S();
  const due = s.mistakes.filter(m => m.due <= today());
  if (!s.mistakes.length) { host.innerHTML = `<div class="card"><h2>No mistakes saved yet</h2><p>When you review a game, every blunder and mistake you made lands here. You then replay those exact positions on a spaced schedule until finding the right move is automatic. It is the fastest way to stop repeating the same errors.</p><button class="btn pri" id="gp">Play a game</button></div>`; $('#gp', host).onclick = () => R.go('play'); return null; }
  const list = due.length ? due : s.mistakes.slice().sort((a, b) => a.due < b.due ? -1 : 1).slice(0, 10);
  let k = 0, cancelled = false;
  host.innerHTML = `<div class="play"><div id="mb"></div><div class="panel"><div class="row" style="justify-content:space-between"><b>${due.length ? `${due.length} due today` : 'All caught up. Extra practice:'}</b><span class="tag" id="mc"></span></div><p id="mq" class="lesson-text"></p><div id="mf" class="feedback info" hidden></div><div class="row"><button class="btn" id="msh">Show answer</button><button class="btn pri" id="mn" hidden>Next</button></div><p class="small mute">${s.mistakes.length} positions in your deck.</p></div></div>`;
  const board = new Board($('#mb', host));
  const f = (c, t) => { const e = $('#mf', host); e.hidden = false; e.className = 'feedback ' + c; e.textContent = t; };
  const one = () => {
    const m = list[k]; if (!m) { host.innerHTML = `<div class="card"><h2>Deck done for today</h2><p>Come back tomorrow: positions you got right return later, misses return sooner.</p></div>`; return; }
    $('#mc', host).textContent = `${k + 1} / ${list.length}`; $('#mf', host).hidden = true; $('#mn', host).hidden = true; $('#msh', host).hidden = false;
    const ch = new Chess(m.fen); board.setOrientation(ch.turn()); show(board, ch); board.setLegal(legalMap(ch)); board.setArrows([]);
    $('#mq', host).textContent = `From your game on ${m.date}. You played ${m.played}. Find a better move for ${ch.turn() === 'w' ? 'White' : 'Black'}.`;
    let busy = false;
    const grade = ok => {
      board.setLegal(null); m.box = ok ? Math.min(m.box + 1, 7) : 0; m.due = addDays(today(), ok ? INT[m.box] : 1);
      $('#msh', host).hidden = true; $('#mn', host).hidden = false; store.save();
    };
    board.opts.onMove = async (from, to, promo) => {
      if (busy) return;
      const u = from + to + (promo || ''); const mv = ch.move({ from, to, promotion: promo || undefined }); if (!mv) { show(board, ch); board.setLegal(legalMap(ch)); return; }
      moveSound(mv, ch, snd()); show(board, ch, [mv.from, mv.to]);
      if (u === m.best) { f('ok', `Correct: ${m.bestSan}.`); sound('good', snd()); gain(5, 'Mistake fixed'); return grade(true); }
      busy = true; f('info', 'Checking with the engine…');
      const r = await engine.analyse(ch.fen(), { depth: 11 }); if (cancelled) return;
      busy = false;
      const l = r.lines[0]; const wp = l ? 1 - winPct(l.cp ?? 0, l.mate) : 0;
      if (wp >= m.wpBest - 0.05) { f('ok', `${mv.san} works too (the engine liked ${m.bestSan}).`); sound('good', snd()); gain(5, 'Mistake fixed'); grade(true); }
      else { ch.undo(); show(board, ch); f('bad', `${mv.san} is not good enough. The move was ${m.bestSan}.`); sound('bad', snd()); board.setArrows([[m.best.slice(0, 2), m.best.slice(2, 4), 'g']]); grade(false); }
    };
    $('#msh', host).onclick = () => { board.setArrows([[m.best.slice(0, 2), m.best.slice(2, 4), 'g']]); f('info', `The engine’s move: ${m.bestSan}.`); grade(false); };
  };
  $('#mn', host).onclick = () => { k++; one(); };
  one();
  return () => { cancelled = true; };
}

function vision(host) {
  let timer, alive = true;
  host.innerHTML = `<div class="play"><div id="vb"></div><div class="panel"><h2>Board vision</h2><p>Click the square that appears. 30 seconds. Knowing squares instantly makes calculation and reading notation much easier.</p><div class="seg" id="vs"><button data-c="w" class="on">As White</button><button data-c="b">As Black</button></div><div class="kpis"><div class="kpi"><b id="vt">–</b><span>Target</span></div><div class="kpi"><b id="vsc">0</b><span>Score · best ${S().coords.best}</span></div></div><div class="progress"><div id="vbar" style="width:100%"></div></div><button class="btn pri" id="vgo">Start</button></div></div>`;
  const board = new Board($('#vb', host)); let col = 'w'; board.setPosition('8/8/8/8/8/8/8/8 w - - 0 1');
  $$('#vs button', host).forEach(b => b.onclick = () => { col = b.dataset.c; $$('#vs button', host).forEach(x => x.classList.toggle('on', x === b)); board.setOrientation(col); });
  let target = null, score = 0, playing = false;
  const pick = () => { target = 'abcdefgh'[Math.random() * 8 | 0] + (1 + (Math.random() * 8 | 0)); $('#vt', host).textContent = target; };
  board.opts.onSquare = sq => {
    if (!playing) return;
    if (sq === target) { score++; $('#vsc', host).textContent = score; board.setMarks({ [sq]: 'g' }); sound('move', snd()); }
    else { board.setMarks({ [sq]: 'r' }); sound('bad', snd()); }
    pick();
  };
  $('#vgo', host).onclick = () => {
    score = 0; playing = true; $('#vsc', host).textContent = 0; pick(); let t = 30; $('#vgo', host).disabled = true;
    timer = setInterval(() => {
      t--; if (!alive) return clearInterval(timer);
      $('#vbar', host).style.width = (t / 30 * 100) + '%';
      if (t <= 0) {
        clearInterval(timer); playing = false; $('#vgo', host).disabled = false; $('#vt', host).textContent = '–'; board.setMarks({});
        const s = S(); if (score > s.coords.best) { s.coords.best = score; toast('New best: ' + score, 'acc'); }
        if (score) gain(Math.min(25, Math.ceil(score / 2)), 'Board vision'); else store.save();
      }
    }, 1000);
  };
  return () => { alive = false; clearInterval(timer); };
}
