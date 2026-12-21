// Today dashboard, learning path, lesson player.
import { Chess } from './chess.js';
import { Board } from './board.js';
import { $, $$, esc, md, ICON, toast, sound, legalMap, show, moveUci, moveSound, themeName, THEMES, TIERS } from './ui.js';
import { store, S, R, D, engine, gain, level, snd, ensurePlan, markPlan, nextLesson, unitOpen, unitDone, pickPuzzle, dailyPuzzle, recordPuzzle, toP, botFor, checkBadges, today, addDays, LESSONS, UNITS } from './core.js';
import { levelFromXp } from './store.js';
import { ask, getSample, aiReady, COACH_RULES, profileSummary, offlineTip } from './coach.js';

export const wait = ms => new Promise(r => setTimeout(r, ms));

// ---------- shared puzzle runner ----------
export function puzzleRunner(board, p, o = {}) {
  const ch = new Chess(p.fen); const mv = p.moves.split(' ');
  let i = 0, failed = false, over = false;
  const solver = ch.turn() === 'w' ? 'b' : 'w';
  board.setOrientation(solver); board.setLegal(null); board.setMarks({}); show(board, ch);
  const t0 = setTimeout(() => {
    const m = moveUci(ch, mv[0]); moveSound(m, ch, snd()); show(board, ch, [m.from, m.to]); i = 1;
    board.setLegal(legalMap(ch)); o.ready && o.ready();
  }, o.delay ?? 650);
  const last = () => { const h = ch.history({ verbose: true }); const l = h[h.length - 1]; return l ? [l.from, l.to] : null; };
  board.opts.onMove = (from, to, promo) => {
    if (over || i === 0) return;
    const u = from + to + (promo || ''); const exp = mv[i];
    const m = ch.move({ from, to, promotion: promo || undefined });
    if (!m) { show(board, ch, last()); board.setLegal(legalMap(ch)); return; }
    const ok = u === exp || (ch.in_checkmate() && i === mv.length - 1);
    if (!ok) {
      ch.undo(); failed = true; sound('bad', snd());
      board.el.classList.add('shake'); setTimeout(() => board.el.classList.remove('shake'), 400);
      show(board, ch, last()); board.setLegal(legalMap(ch)); o.wrong && o.wrong(m.san); return;
    }
    moveSound(m, ch, snd()); show(board, ch, [m.from, m.to]); i++;
    if (i >= mv.length) { over = true; board.setLegal(null); sound('good', snd()); o.solved && o.solved(!failed); return; }
    board.setLegal(null); o.right && o.right(m.san);
    setTimeout(() => {
      if (over) return;
      const r = moveUci(ch, mv[i]); moveSound(r, ch, snd()); show(board, ch, [r.from, r.to]); i++;
      if (i >= mv.length) { over = true; o.solved && o.solved(!failed); return; }
      board.setLegal(legalMap(ch));
    }, 450);
  };
  return {
    solver, ch,
    get failed() { return failed; }, get over() { return over; },
    hint() { if (over || i === 0) return; failed = true; board.setMarks({ [mv[i].slice(0, 2)]: 'b' }); },
    async solution() {
      if (over) return; failed = true; over = true; board.setLegal(null);
      while (i < mv.length) { await wait(650); const r = moveUci(ch, mv[i]); moveSound(r, ch, snd()); show(board, ch, [r.from, r.to]); i++; }
      o.shown && o.shown();
    },
    stop() { over = true; clearTimeout(t0); },
    solutionSan() { const c = new Chess(p.fen); moveUci(c, mv[0]); const out = []; for (const u of mv.slice(1)) { const m = moveUci(c, u); out.push(m.san); } return out; },
    startFen() { const c = new Chess(p.fen); moveUci(c, mv[0]); return c.fen(); },
  };
}

// ---------- TODAY ----------
export function renderToday(el) {
  const s = S(); const p = ensurePlan(); const lv = level();
  const xpToday = s.daily[today()] || 0;
  const pct = Math.min(1, xpToday / s.goal);
  const L = levelFromXp(s.xp);
  const nl = nextLesson();
  const due = s.rep.filter(r => r.due <= today()).length;
  const bot = botFor(lv);
  const tasks = [
    { k: 'lesson', ic: ICON.learn, t: nl ? 'Lesson: ' + nl.title : 'New coach lesson', s: nl ? nl.summary : 'A fresh lesson built for your level', done: !!p.done.lesson, go: () => nl ? R.go('lesson', nl) : R.go('learn') },
    { k: 'puzzles', ic: ICON.puzzles, t: 'Solve 10 puzzles', s: `Focus: ${themeName(p.focus)} · ${Math.min(p.done.puzzles || 0, 10)}/10 done`, done: (p.done.puzzles || 0) >= 10, go: () => R.go('puzzles', { theme: p.focus }) },
    { k: 'opening', ic: ICON.openings, t: s.rep.length ? (due ? `Review ${due} opening line${due > 1 ? 's' : ''}` : 'Drill an opening line') : 'Build your opening repertoire', s: s.rep.length ? 'Spaced repetition keeps your lines fresh' : 'Add the coach’s starter lines in one click', done: !!p.done.opening, go: () => R.go('openings', { tab: s.rep.length ? 'drill' : 'rep' }) },
    { k: 'game', ic: ICON.play, t: 'Play a 10-minute game', s: `vs ${bot.name} (${bot.elo}) with blunder alerts on`, done: !!p.done.game, go: () => R.go('play', { bot: bot.elo }) },
    { k: 'review', ic: ICON.coach, t: 'Review your game', s: 'Find your mistakes, then retry them', done: !!p.done.review, go: () => s.games.length ? R.go('review', { game: s.games[s.games.length - 1] }) : R.go('play') },
  ];
  const ndone = tasks.filter(t => t.done).length;
  const hour = new Date().getHours();
  const risk = s.streak.cur > 0 && xpToday < s.goal && hour >= 17;
  const C = 2 * Math.PI * 54;
  el.innerHTML = `
  <div class="hero">
    <div>
      <p class="mute" style="margin:0 0 6px">${new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      <h1>${ndone === 5 ? 'Perfect day. See you tomorrow.' : ndone ? `${5 - ndone} task${5 - ndone > 1 ? 's' : ''} left today` : 'Your training for today'}</h1>
      <p class="mute" style="max-width:52ch">${risk ? `Your ${s.streak.cur}-day streak ends at midnight. Earn ${s.goal - xpToday} more XP to keep it.` : 'Five short tasks, about 30 minutes. Hit your daily XP goal to grow your streak.'}</p>
      <div class="herostats" style="margin-top:18px">
        <div class="bigstat"><b style="display:flex;align-items:center;gap:6px"><span style="width:32px;height:32px;display:inline-flex">${s.streak.cur ? ICON.flame : ICON.flameOff}</span>${s.streak.cur}</b><span>day streak${s.streak.freezes ? ` · ${s.streak.freezes} freeze${s.streak.freezes > 1 ? 's' : ''}` : ''}</span></div>
        <div class="bigstat"><b>${lv}</b><span>your level</span></div>
        <div class="bigstat" style="min-width:160px"><b>Lv ${L.lvl}</b><span>${L.into} / ${L.need} XP to next</span><div class="xpbar"><div style="width:${L.into / L.need * 100}%"></div></div></div>
      </div>
    </div>
    <div style="display:flex;justify-content:center">
      <svg class="ring" viewBox="0 0 132 132" role="img" aria-label="Daily goal ${xpToday} of ${s.goal} XP">
        <circle cx="66" cy="66" r="54" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="14"/>
        <circle cx="66" cy="66" r="54" fill="none" stroke="#ff6b3d" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C * pct} ${C}" transform="rotate(-90 66 66)"/>
        <text x="66" y="64" text-anchor="middle" fill="#fff" font-family="Outfit" font-weight="800" font-size="30">${xpToday}</text>
        <text x="66" y="86" text-anchor="middle" fill="#cbbbe0" font-family="Inter" font-size="13">of ${s.goal} XP</text>
      </svg>
    </div>
  </div>
  <div class="grid2">
    <div>
      <div class="sectionhead" style="margin-top:0"><h2>Today’s plan</h2><span class="tag ${ndone === 5 ? 'ok' : 'acc'}">${ndone}/5 · +50 XP bonus for all five</span></div>
      <div class="plan">${tasks.map((t, i) => `<div class="task ${t.done ? 'done' : ''}"><div class="ic">${t.done ? ICON.check : t.ic}</div><div class="tx"><b>${esc(t.t)}</b><span>${esc(t.s)}</span></div><button class="btn sm ${t.done ? '' : 'pri'}" data-task="${i}">${t.done ? 'Again' : 'Start'}</button></div>`).join('')}</div>
      <div class="card" style="margin-top:16px"><div class="coachnote"><div class="avatar">C</div><div style="flex:1"><b>Coach’s note</b><p id="coachnote" style="margin:4px 0 8px">${esc(s.coachNote && s.coachNote.date === today() ? s.coachNote.text : offlineTip(s))}</p><button class="btn sm" id="ainote" hidden>Get personal advice from the AI coach</button></div></div></div>
    </div>
    <div>
      <div class="sectionhead" style="margin-top:0"><h2>Daily puzzle</h2><span class="tag" id="dp-tag">${s.dp.date === today() && s.dp.solved ? 'Solved' : '+15 XP'}</span></div>
      <div id="dp-board" style="max-width:440px"></div>
      <p id="dp-msg" class="mute small" style="margin-top:8px">Loading puzzle…</p>
    </div>
  </div>
  <div class="sectionhead"><h2>Your last 16 weeks</h2><span class="mute small">Each square is a day. Bright means the goal was hit.</span></div>
  <div class="card"><div class="heat" id="heat"></div></div>
  <div class="sectionhead"><h2>At a glance</h2></div>
  <div class="kpis">
    <div class="kpi"><b>${s.puzzle}</b><span>Puzzle rating</span></div>
    <div class="kpi"><b>${s.play}</b><span>Game rating vs bots</span></div>
    <div class="kpi"><b>${Object.keys(s.lessons).length}/${LESSONS.length}</b><span>Lessons done</span></div>
    <div class="kpi"><b>${s.solvedTotal}</b><span>Puzzles solved</span></div>
    <div class="kpi"><b>${s.streak.best}</b><span>Best streak</span></div>
  </div>`;
  $$('[data-task]', el).forEach(b => b.onclick = () => tasks[+b.dataset.task].go());
  // heatmap
  const cells = []; const d0 = new Date(); const start = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() - d0.getDay() - 15 * 7);
  for (let k = 0; k < 7 * 16; k++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + k);
    if (d > d0) break;
    const ds = today(d), x = s.daily[ds] || 0;
    const c = x >= s.goal ? 'h3' : x >= s.goal / 2 ? 'h2' : x > 0 ? 'h1' : '';
    cells.push(`<i class="${c}" title="${ds}: ${x} XP"></i>`);
  }
  $('#heat', el).innerHTML = cells.join('');
  // AI note
  getSample().then(sm => {
    const b = $('#ainote', el); if (!sm || !b) return;
    b.hidden = false;
    b.onclick = async () => {
      b.disabled = true; const out = $('#coachnote', el); out.textContent = 'Thinking…';
      try {
        const t = await ask(`${COACH_RULES}\n\n${profileSummary(S())}\n\nWrite today's short coaching note (under 90 words): one observation about their progress from the data, and exactly what to focus on in today's session. Speak directly to them.`, { onText: x => { out.textContent = x.text; } });
        S().coachNote = { date: today(), text: t }; store.save(); out.textContent = t;
      } catch (e) { out.textContent = offlineTip(S()); toast(e.code === 'rate_limited' ? 'The coach is busy. Try again in a minute.' : 'The AI coach is unavailable right now.'); }
      b.disabled = false;
    };
  });
  // daily puzzle
  D.puzReady.then(() => {
    const p = dailyPuzzle(); const host = $('#dp-board', el); if (!p || !host || !host.isConnected) return;
    const board = new Board(host); const msg = $('#dp-msg', el);
    const done = s.dp.date === today() && s.dp.solved;
    const run = puzzleRunner(board, p, {
      ready: () => { msg.textContent = `${run.solver === 'w' ? 'White' : 'Black'} to move. Rated ${p.rating}. Find the best move.`; },
      wrong: san => { msg.textContent = `${san} is not it. Try again.`; },
      right: () => { msg.textContent = 'Good. Keep going.'; },
      solved: first => {
        msg.textContent = first ? 'Solved! Come back tomorrow for a new one.' : 'Solved, with a retry. New puzzle tomorrow.';
        if (!(S().dp.date === today() && S().dp.solved)) { S().dp = { date: today(), solved: true }; gain(15, 'Daily puzzle'); $('#dp-tag', el).textContent = 'Solved'; }
      },
    });
    if (done) msg.textContent = 'Already solved today. You can replay it.';
  }).catch(() => { const m = $('#dp-msg', el); if (m) m.textContent = 'Puzzles could not load. Check your connection and reload.'; });
}

// ---------- LEARN (path) ----------
export function renderLearn(el) {
  const s = S(); const nl = nextLesson(); const lv = level();
  el.innerHTML = `
  <div class="sectionhead" style="margin-top:0"><div><h1>Your learning path</h1><p class="mute" style="margin:0">Built for you starting at ${s.startElo}. Each unit unlocks when you reach its level or finish the unit before it.</p></div></div>
  ${UNITS.map((u, ui) => {
    const open = unitOpen(ui); const ls = LESSONS.filter(l => l.unit === u.id); const nd = ls.filter(l => s.lessons[l.id]).length;
    return `<div class="unit"><div class="unithead ${open ? '' : 'locked'}"><div style="flex:1"><span class="small" style="opacity:.8">Unit ${ui + 1} · from ${u.elo}</span><h2 style="margin:2px 0 4px">${esc(u.title)}</h2><span class="mute small">${esc(u.blurb)}</span></div><div style="text-align:right"><b style="font:800 26px Outfit">${nd}/${ls.length}</b><div class="small" style="opacity:.8">${open ? 'lessons' : `Locked: reach ${u.elo - 100}`}</div></div></div>
    <div class="lessons">${ls.map(l => {
      const st = s.lessons[l.id];
      return `<button class="lesson ${st ? 'done' : ''} ${nl && nl.id === l.id ? 'next' : ''}" data-l="${l.id}" ${open ? '' : 'disabled'}><div class="top"><b>${esc(l.title)}</b>${st ? `<span class="tag ok">${'★'.repeat(st.stars)}${'☆'.repeat(3 - st.stars)}</span>` : nl && nl.id === l.id ? '<span class="tag acc">Up next</span>' : ''}</div><p>${esc(l.summary)}</p><span class="small mute" style="margin-top:auto">${l.steps.length} steps · practise: ${esc(l.practice.map(themeName).join(', '))}</span></button>`;
    }).join('')}</div></div>`;
  }).join('')}
  <div class="unit"><div class="unithead"><div style="flex:1"><span class="small" style="opacity:.8">Never runs out</span><h2 style="margin:2px 0 4px">Coach lessons</h2><span class="mute small">A new lesson built around your weakest pattern at your current level (${lv}). Gets harder as you improve.</span></div><button class="btn pri" id="gen">New coach lesson</button></div>
  <div class="lessons" id="cl">${s.coachLessons.slice().reverse().map((l, i) => `<button class="lesson ${l.done ? 'done' : ''}" data-cl="${s.coachLessons.length - 1 - i}"><div class="top"><b>${esc(l.title)}</b>${l.done ? '<span class="tag ok">Done</span>' : '<span class="tag acc">New</span>'}</div><p>${esc(themeName(l.theme))} · around ${l.level}</p></button>`).join('') || '<p class="mute">No coach lessons yet. Make your first one.</p>'}</div></div>`;
  $$('[data-l]', el).forEach(b => b.onclick = () => R.go('lesson', LESSONS.find(l => l.id === b.dataset.l)));
  $$('[data-cl]', el).forEach(b => b.onclick = () => R.go('lesson', S().coachLessons[+b.dataset.cl]));
  $('#gen', el).onclick = async e => {
    const b = e.currentTarget; b.disabled = true; b.textContent = 'Building…';
    try { const l = await makeCoachLesson(); R.go('lesson', l); }
    catch (err) { toast('Could not build a lesson: ' + (err.message || 'try again')); b.disabled = false; b.textContent = 'New coach lesson'; }
  };
}

function lessonTheme() {
  const s = S(); const lv = level();
  const th = Object.entries(s.themes).filter(([k, v]) => v[0] >= 4 && THEMES[k] && !['middlegame', 'endgame', 'crushing', 'advantage', 'long', 'veryLong', 'opening', 'mateIn1'].includes(k)).map(([k, v]) => [k, v[1] / v[0]]).sort((a, b) => a[1] - b[1]);
  const recent = s.coachLessons.slice(-3).map(l => l.theme);
  const weak = th.find(([k, a]) => a < .7 && !recent.includes(k));
  if (weak) return weak[0];
  const tier = TIERS.find(t => lv < t[0]) || TIERS[TIERS.length - 1];
  const opts = tier[1].filter(t => !recent.includes(t));
  return opts[Math.random() * opts.length | 0] || tier[1][0];
}
async function makeCoachLesson() {
  await D.puzReady;
  const s = S(); const lv = level(); const theme = lessonTheme();
  const ps = []; const avoid = [];
  for (const r of [lv - 100, lv, lv + 50, lv + 150]) { const p = pickPuzzle({ theme, rating: Math.max(400, r), avoid }); avoid.push(p.id); ps.push(p); }
  let info = { title: themeName(theme), intro: (THEMES[theme] || ['', ''])[1], ideas: [], checklist: '' };
  if (await getSample()) {
    try {
      const j = await ask(`${COACH_RULES}\n\n${profileSummary(s)}\n\nWrite a short interactive lesson on the tactical theme "${themeName(theme)}" (${(THEMES[theme] || ['', ''])[1]}) for this student at level ${lv}. They will solve 4 real puzzles on this theme right after your intro. Return JSON only: {"title": string (max 6 words), "intro": string (max 90 words, explain the idea and how to spot it), "ideas": [3 short strings: signs in a position that this tactic is available], "checklist": string (one sentence they should ask themselves during games)}`, { json: true });
      if (j && j.title && j.intro) info = { title: String(j.title).slice(0, 60), intro: String(j.intro).slice(0, 900), ideas: (Array.isArray(j.ideas) ? j.ideas : []).slice(0, 4).map(x => String(x).slice(0, 200)), checklist: String(j.checklist || '').slice(0, 300) };
    } catch (e) { }
  }
  const steps = [
    { k: 'info', fen: ps[0].fen, plain: true, text: info.intro + (info.ideas.length ? '\n\nLook for:\n' + info.ideas.map(x => '• ' + x).join('\n') : '') },
    ...ps.map((p, i) => ({ k: 'puzzle', id: p.id, fen: p.fen, moves: p.moves, rating: p.rating, theme, text: `Puzzle ${i + 1} of 4 · rated ${p.rating}. ${themeName(theme)}.` })),
  ];
  if (info.checklist) steps.push({ k: 'info', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', plain: true, text: 'Take this into your games:\n\n' + info.checklist });
  const l = { id: 'c' + Date.now(), coach: true, theme, level: lv, title: info.title, summary: 'Coach lesson', practice: [theme], steps, done: false };
  s.coachLessons.push(l); if (s.coachLessons.length > 20) s.coachLessons.shift();
  store.save();
  return l;
}

// ---------- LESSON PLAYER ----------
export function renderLesson(el, L) {
  if (!L) return R.go('learn');
  let i = 0, mistakes = 0, run = null, cancelled = false, lastFen = null;
  el.innerHTML = `<div class="row" style="justify-content:space-between;margin-bottom:14px"><button class="btn sm" id="ls-back">← Path</button><div class="dots" id="ls-dots" aria-label="Lesson progress"></div></div>
  <div class="play"><div id="ls-board"></div><div class="panel" id="ls-panel" aria-live="polite"></div></div>`;
  const board = new Board($('#ls-board', el));
  const panel = $('#ls-panel', el);
  $('#ls-back', el).onclick = () => R.go('learn');
  const dots = () => { $('#ls-dots', el).innerHTML = L.steps.map((_, k) => `<i class="${k < i ? 'd' : k === i ? 'c' : ''}"></i>`).join(''); };
  const txt = st => st.plain ? esc(st.text).replace(/\n/g, '<br>') : md(st.text);
  const head = st => `<div class="row" style="justify-content:space-between"><span class="tag acc">Step ${i + 1} of ${L.steps.length}</span><span class="small mute">${esc(L.title)}</span></div>`;
  const fb = (cls, t) => { const f = $('#fb', panel); if (f) { f.className = 'feedback ' + cls; f.textContent = t; f.hidden = false; } };
  const nextBtn = (label = 'Continue') => { const n = $('#next', panel); if (n) { n.hidden = false; n.textContent = label; n.focus(); } };
  function step() {
    dots(); board.setArrows([]); board.setMarks({}); board.setLegal(null); board.opts.onMove = null;
    run && run.stop && run.stop(); run = null;
    const st = L.steps[i]; if (!st) return finish();
    const fen = st.fen || lastFen || 'start';
    lastFen = fen;
    const turn = fen === 'start' ? 'w' : fen.split(' ')[1];
    const shell = (body, btns = '') => {
      panel.innerHTML = `${head(st)}<div class="lesson-text">${txt(st)}</div>${body}<div id="fb" class="feedback" hidden></div><div class="row">${btns}<button class="btn pri" id="next" hidden>Continue</button></div>`;
      $('#next', panel).onclick = () => { i++; step(); };
    };
    if (st.k === 'info') {
      board.setOrientation(turn); board.setPosition(fen);
      board.setArrows(st.arrows || []); board.setMarks(st.marks || {});
      shell(''); nextBtn(i === L.steps.length - 1 ? 'Finish' : 'Continue');
    } else if (st.k === 'quiz') {
      board.setOrientation(turn); board.setPosition(fen);
      shell(`<div class="opts">${st.opts.map((o, k) => `<button data-o="${k}">${esc(o)}</button>`).join('')}</div>`);
      $('.lesson-text', panel).insertAdjacentHTML('beforeend', `<p style="margin-top:10px"><b>${esc(st.q)}</b></p>`);
      let tries = 0;
      $$('[data-o]', panel).forEach(b => b.onclick = () => {
        const k = +b.dataset.o;
        if (k === st.a) {
          b.classList.add('right'); sound('good', snd()); fb('ok', 'Correct. ' + st.why);
          $$('[data-o]', panel).forEach(x => x.disabled = true); if (!tries) gain(5); nextBtn();
        } else { b.classList.add('wrong'); b.disabled = true; tries++; mistakes++; sound('bad', snd()); fb('bad', 'Not quite. Try again.'); }
      });
    } else if (st.k === 'move') {
      const ch = new Chess(fen); board.setOrientation(ch.turn()); show(board, ch); board.setLegal(legalMap(ch));
      shell('', `<button class="btn" id="hint">Hint</button><button class="btn" id="show">Show me</button>`);
      let j = 0, tries = 0;
      const okDone = () => { board.setLegal(null); sound('good', snd()); fb('ok', st.done || 'Well done.'); if (!tries) gain(5); $('#hint', panel).hidden = $('#show', panel).hidden = true; nextBtn(); };
      board.opts.onMove = (from, to, promo) => {
        const u = from + to + (promo || '');
        const m = ch.move({ from, to, promotion: promo || undefined }); if (!m) { show(board, ch); board.setLegal(legalMap(ch)); return; }
        const exp = st.line[j];
        const good = u === exp || (j === 0 && st.accept.includes(u)) || (st.mate && ch.in_checkmate());
        if (!good) {
          ch.undo(); tries++; mistakes++; sound('bad', snd()); board.el.classList.add('shake'); setTimeout(() => board.el.classList.remove('shake'), 400);
          show(board, ch); board.setLegal(legalMap(ch)); fb('bad', `${m.san} is not the move here.${st.hint ? ' Hint: ' + st.hint : ' Try again.'}`); return;
        }
        moveSound(m, ch, snd()); show(board, ch, [m.from, m.to]);
        if (u !== exp || j + 1 >= st.line.length) return okDone();
        j++; board.setLegal(null); fb('info', 'Good. Now the reply…');
        setTimeout(() => {
          const r = moveUci(ch, st.line[j]); moveSound(r, ch, snd()); show(board, ch, [r.from, r.to]); j++;
          if (j >= st.line.length) return okDone();
          board.setLegal(legalMap(ch)); fb('info', `${r.san}. Your move again.`);
        }, 550);
      };
      $('#hint', panel).onclick = () => { tries++; const u = st.line[j] || st.accept[0]; if (u) board.setMarks({ [u.slice(0, 2)]: 'b' }); fb('info', st.hint || 'The highlighted piece moves.'); };
      $('#show', panel).onclick = () => { tries++; const u = st.line[j] || st.accept[0]; if (u) board.setArrows([[u.slice(0, 2), u.slice(2, 4), 'g']]); };
    } else if (st.k === 'puzzle') {
      shell('<p class="small mute" style="margin:0">From a real game · rated ' + st.rating + '</p>', `<button class="btn" id="hint">Hint</button><button class="btn" id="show">Solution</button>`);
      const p = { id: st.id, fen: st.fen, moves: st.moves, rating: st.rating, themes: [st.theme] };
      run = puzzleRunner(board, p, {
        ready: () => fb('info', `${run.solver === 'w' ? 'White' : 'Black'} to move.`),
        wrong: san => { mistakes++; fb('bad', `${san} doesn’t work. Look again: checks, captures, threats.`); },
        right: () => fb('info', 'Correct, keep going…'),
        solved: first => { fb('ok', first ? 'Solved!' : 'Solved.'); if (first) gain(5); recordPuzzle({ ...p, themes: [st.theme] }, first, { rated: false, xp: false }); $('#hint', panel).hidden = $('#show', panel).hidden = true; nextBtn(); },
        shown: () => { fb('info', 'Here is the solution. Study it, then continue.'); nextBtn(); },
      });
      $('#hint', panel).onclick = () => { run.hint(); fb('info', 'The highlighted piece is the one to move.'); };
      $('#show', panel).onclick = () => { mistakes++; run.solution(); };
    } else if (st.k === 'drill') {
      drill(st, fen, shell, fb, nextBtn, () => mistakes++);
    }
  }
  function drill(st, fen, shell, fb, nextBtn, miss) {
    const side = fen.split(' ')[1]; let ch, moves = 0, busy = false, over = false;
    const start = () => {
      ch = new Chess(fen); moves = 0; over = false; busy = false;
      board.setOrientation(side); show(board, ch); board.setLegal(legalMap(ch));
      fb('info', `You play ${side === 'w' ? 'White' : 'Black'}. ${st.goal === 'mate' ? 'Checkmate' : st.goal === 'promote' ? 'Promote a pawn safely' : 'Hold the position'} within ${st.max} moves.`);
    };
    shell(`<p class="small mute" style="margin:0" id="dcount"></p>`, `<button class="btn" id="restart">Restart</button>`);
    $('#restart', panel).onclick = start;
    const lose = t => { over = true; miss(); board.setLegal(null); sound('bad', snd()); fb('bad', t + ' Press Restart to try again.'); };
    const win = t => { over = true; board.setLegal(null); sound('good', snd()); fb('ok', t); gain(10, 'Drill complete'); nextBtn(); };
    board.opts.onMove = async (from, to, promo) => {
      if (over || busy || cancelled) return;
      const m = ch.move({ from, to, promotion: promo || undefined }); if (!m) { show(board, ch); board.setLegal(legalMap(ch)); return; }
      moveSound(m, ch, snd()); show(board, ch, [m.from, m.to]); moves++;
      $('#dcount', panel).textContent = `Move ${moves} of ${st.max}`;
      if (ch.in_checkmate()) return st.goal === 'hold' ? win('You even won it!') : win('Checkmate! Lesson drill complete.');
      if (ch.in_draw() || ch.in_stalemate()) return st.goal === 'hold' ? win('Draw secured. That is the Philidor in action.') : lose(ch.in_stalemate() ? 'Stalemate: that is a draw.' : 'The game is drawn.');
      if (st.goal === 'promote' && m.promotion) {
        const caps = ch.moves({ verbose: true }).some(x => x.to === m.to);
        return caps ? lose('You promoted, but the new queen can be taken.') : win('Promoted! Well played.');
      }
      if (st.goal !== 'hold' && moves >= st.max) return lose(`Out of moves (${st.max}).`);
      busy = true; board.setLegal(null);
      const r = await engine.analyse(ch.fen(), { depth: 12 });
      if (cancelled || over) return;
      busy = false;
      if (!r.best) return lose('The engine is unavailable right now.');
      const sc = r.lines[0]; const em = moveUci(ch, r.best);
      moveSound(em, ch, snd()); show(board, ch, [em.from, em.to]);
      if (ch.in_checkmate()) return lose('You were checkmated.');
      if (ch.in_draw() || ch.in_stalemate()) return st.goal === 'hold' ? win('Draw secured.') : lose('The game is drawn.');
      if (st.goal === 'hold' && sc && (sc.mate > 0 || sc.cp > 500)) return lose('The position slipped: the engine is winning now.');
      if (st.goal !== 'hold' && sc && (sc.mate > 0 || (sc.mate == null && sc.cp > -150))) return lose('The win slipped away: this is now a draw or worse.');
      if (st.goal === 'hold' && moves >= st.max) return win(`You held for ${st.max} moves. Draw!`);
      board.setLegal(legalMap(ch));
    };
    start();
  }
  function finish() {
    dots();
    const s = S(); const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
    if (L.coach) { const cl = s.coachLessons.find(x => x.id === L.id); if (cl) cl.done = true; }
    else s.lessons[L.id] = { stars: Math.max(stars, s.lessons[L.id]?.stars || 0), date: today() };
    markPlan('lesson');
    gain(30, 'Lesson complete');
    const nl = nextLesson();
    panel.innerHTML = `<span class="tag ok">Lesson complete</span><h2>${esc(L.title)}</h2><p style="font-size:30px;color:var(--gold);margin:0">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</p><p class="mute">${mistakes ? `${mistakes} slip${mistakes > 1 ? 's' : ''} along the way. Practice makes it automatic.` : 'Flawless!'}</p>
    <div class="row"><button class="btn pri" id="prac">Practise ${esc(themeName(L.practice[0] || 'mateIn1'))}</button>${nl ? `<button class="btn" id="nl">Next: ${esc(nl.title)}</button>` : ''}<button class="btn" id="ask">Ask the coach</button></div>`;
    $('#prac', panel).onclick = () => R.go('puzzles', { theme: L.practice[0] });
    if (nl) $('#nl', panel).onclick = () => R.go('lesson', nl);
    $('#ask', panel).onclick = () => R.go('coach', { prompt: `I just finished the lesson "${L.title}". Can you give me a couple more tips on it, and tell me how to use it in my own games?` });
  }
  step();
  return () => { cancelled = true; run && run.stop && run.stop(); };
}
