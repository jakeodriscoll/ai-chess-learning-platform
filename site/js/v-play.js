// Play vs bots (Stockfish, humanised), blunder alerts, game review.
import { Chess } from './chess.js';
import { Board } from './board.js';
import { $, $$, esc, toast, modal, sound, legalMap, show, moveUci, moveSound, uciOf, sanLine, numbered } from './ui.js';
import { store, S, R, engine, gain, snd, level, markPlan, BOTS, botFor, botCfg, checkBadges, snapshotHist, today, addDays } from './core.js';
import { eloUpdate } from './store.js';
import { winPct, whiteScore, fmtScore } from './engine.js';
import { wait } from './v-learn.js';

let G = null; // active game
const TCS = [['600+0', '10 min'], ['900+10', '15 | 10'], ['300+3', '5 | 3'], ['0', 'No clock']];
const fmt = ms => { if (ms == null) return '–'; const s = Math.max(0, Math.ceil(ms / 1000)); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };

export function renderPlay(el, arg = {}) {
  if (arg.bot) S().settings.bot = arg.bot;
  if (!G && S().active) resume();
  if (G && !G.over) return game(el);
  setup(el);
}
function resume() {
  const a = S().active; try {
    const ch = new Chess(); if (a.pgn) ch.load_pgn(a.pgn);
    G = { ch, color: a.color, bot: a.bot, tc: a.tc, clock: a.clock, assisted: a.assisted, alerts: a.alerts || 0, over: false, startFen: ch.fen() };
  } catch (e) { S().active = null; }
}

function setup(el) {
  const st = S().settings; const lv = level(); const rec = botFor(lv);
  el.innerHTML = `<div class="sectionhead" style="margin-top:0"><div><h1>Play</h1><p class="mute" style="margin:0">Games against Stockfish, tuned to play like humans at each level. Your level: ${lv}. Recommended: ${esc(rec.name)} (${rec.elo}).</p></div></div>
  <div class="play"><div id="sb"></div><div class="panel">
    <b>Opponent</b><div class="bots">${BOTS.map(b => `<button class="bot ${b.elo === st.bot ? 'on' : ''}" data-b="${b.elo}"><span class="avatar" style="background:${b.color}">${b.name[0]}</span><span><b>${esc(b.name)} · ${b.elo}</b><span>${esc(b.desc)}</span></span></button>`).join('')}</div>
    <b>Your colour</b><div class="seg" id="col">${[['w', 'White'], ['r', 'Random'], ['b', 'Black']].map(([k, t]) => `<button data-c="${k}" class="${st.color === k ? 'on' : ''}">${t}</button>`).join('')}</div>
    <b>Time control</b><div class="seg" id="tc">${TCS.map(([k, t]) => `<button data-tc="${k}" class="${st.tc === k ? 'on' : ''}">${t}</button>`).join('')}</div>
    <label class="toggle"><input type="checkbox" id="al" ${st.alert ? 'checked' : ''}> Blunder alerts (training wheels: warns you before you hang material)</label>
    <button class="btn pri" id="start" style="font-size:18px">Start game</button>
    <details><summary>Review a game you played on chess.com or lichess</summary><p class="small mute">On chess.com, open a finished game, choose Share, then PGN, and copy it. Paste it here.</p><textarea id="pgn" placeholder="[Event &quot;Live Chess&quot;] 1. e4 e5 2. Nf3 …"></textarea><div class="row" style="margin-top:8px"><div class="seg" id="pcol"><button data-c="w" class="on">I was White</button><button data-c="b">I was Black</button></div><button class="btn" id="imp">Review it</button></div></details>
    ${S().games.length ? `<details><summary>Your recent games (${S().games.length})</summary><div class="list" style="margin-top:8px">${S().games.slice().reverse().map((g, k) => `<button class="li" data-g="${S().games.length - 1 - k}"><span class="tag ${g.res === 1 ? 'ok' : g.res === 0 ? 'bad' : ''}">${g.res === 1 ? 'Win' : g.res === 0 ? 'Loss' : 'Draw'}</span><span class="nm">${esc(g.imported ? 'Imported game' : `vs ${g.botName || 'Bot'} (${g.bot})`)} · ${esc(g.d)}</span><span class="small mute">${g.acc ? g.acc + '%' : 'Review'}</span></button>`).join('')}</div></details>` : ''}
  </div></div>`;
  const b = new Board($('#sb', el)); b.setPosition('start');
  $$('[data-b]', el).forEach(x => x.onclick = () => { st.bot = +x.dataset.b; $$('[data-b]', el).forEach(y => y.classList.toggle('on', y === x)); store.save(); });
  $$('#col button', el).forEach(x => x.onclick = () => { st.color = x.dataset.c; $$('#col button', el).forEach(y => y.classList.toggle('on', y === x)); store.save(); });
  $$('#tc button', el).forEach(x => x.onclick = () => { st.tc = x.dataset.tc; $$('#tc button', el).forEach(y => y.classList.toggle('on', y === x)); store.save(); });
  $('#al', el).onchange = e => { st.alert = e.target.checked; store.save(); };
  let pcol = 'w'; $$('#pcol button', el).forEach(x => x.onclick = () => { pcol = x.dataset.c; $$('#pcol button', el).forEach(y => y.classList.toggle('on', y === x)); });
  $('#imp', el).onclick = () => {
    const txt = $('#pgn', el).value.trim(); const ch = new Chess();
    const clean = txt.replace(/\{[^}]*\}/g, '').replace(/\$\d+/g, '');
    if (!txt || !ch.load_pgn(clean, { sloppy: true }) || ch.history().length < 2) { toast('That PGN could not be read. Copy the whole PGN text from chess.com.'); return; }
    const hdr = ch.header(); const r = hdr.Result;
    const res = r === '1-0' ? (pcol === 'w' ? 1 : 0) : r === '0-1' ? (pcol === 'b' ? 1 : 0) : r === '1/2-1/2' ? .5 : null;
    const g = { id: 'g' + Date.now(), d: today(), imported: true, col: pcol, res, pgn: ch.pgn(), bot: 0 };
    S().games.push(g); if (S().games.length > 30) S().games.shift(); store.save();
    R.go('review', { game: g });
  };
  $$('[data-g]', el).forEach(x => x.onclick = () => R.go('review', { game: S().games[+x.dataset.g] }));
  $('#start', el).onclick = () => {
    const color = st.color === 'r' ? (Math.random() < .5 ? 'w' : 'b') : st.color;
    const [base, inc] = st.tc === '0' ? [0, 0] : st.tc.split('+').map(Number);
    G = { ch: new Chess(), color, bot: st.bot, tc: st.tc, clock: base ? { w: base * 1000, b: base * 1000, inc: inc * 1000 } : null, assisted: false, alerts: 0, over: false };
    persist(); game(el);
  };
}

function persist() { if (!G) return; S().active = G.over ? null : { pgn: G.ch.pgn(), color: G.color, bot: G.bot, tc: G.tc, clock: G.clock, assisted: G.assisted, alerts: G.alerts }; store.save(); }

function game(el) {
  const bot = BOTS.find(b => b.elo === G.bot) || BOTS[1];
  const ch = G.ch; const me = G.color;
  el.innerHTML = `<div class="play"><div>
    <div class="player"><div class="row"><span class="avatar" style="background:${bot.color}">${bot.name[0]}</span><div><b>${esc(bot.name)}</b> <span class="mute small">${bot.elo}</span><div class="small mute" id="think"></div></div></div><span class="clock" id="ck-o">${fmt(G.clock && G.clock[me === 'w' ? 'b' : 'w'])}</span></div>
    <div id="gb"></div>
    <div class="player"><div class="row"><span class="avatar" style="background:var(--acc)">Y</span><div><b>You</b> <span class="mute small">${S().play}</span></div></div><span class="clock" id="ck-m">${fmt(G.clock && G.clock[me])}</span></div>
  </div><div class="panel">
    <div class="row" style="justify-content:space-between"><b>vs ${esc(bot.name)} · ${G.tc === '0' ? 'no clock' : G.tc.replace('+', ' | ').replace(/^(\d+)/, m => m / 60)}</b>${S().settings.alert ? '<span class="tag acc">Blunder alerts on</span>' : ''}</div>
    <div id="gmsg" class="feedback info">${ch.turn() === me ? 'Your move.' : 'Bot is thinking…'}</div>
    <div class="moves" id="mlist"></div>
    <div class="row"><button class="btn" id="hint">Hint</button><button class="btn" id="tb">Take back</button><button class="btn" id="res">Resign</button></div>
    <p class="small mute" style="margin:0">Hints and take-backs make the game unrated. Blunder alerts don’t.</p>
  </div></div>`;
  const board = new Board($('#gb', el)); board.setOrientation(me);
  const msg = (c, t) => { const m = $('#gmsg', el); if (m) { m.className = 'feedback ' + c; m.textContent = t; } };
  const last = () => { const h = ch.history({ verbose: true }); const l = h[h.length - 1]; return l ? [l.from, l.to] : null; };
  const moves = () => {
    const h = ch.history(); let html = '';
    for (let k = 0; k < h.length; k += 2) html += `<span class="n">${k / 2 + 1}.</span><span>${esc(h[k])}</span><span>${esc(h[k + 1] || '')}</span>`;
    const ml = $('#mlist', el); if (ml) { ml.innerHTML = html; ml.scrollTop = ml.scrollHeight; }
  };
  let alive = true, tick = null, lastT = performance.now(), pre = null;
  const clocks = () => {
    if (!G.clock) return;
    const o = me === 'w' ? 'b' : 'w'; const a = $('#ck-o', el), b = $('#ck-m', el); if (!a) return;
    a.textContent = fmt(G.clock[o]); b.textContent = fmt(G.clock[me]);
    a.className = 'clock' + (ch.turn() === o && !G.over ? ' run' : '') + (G.clock[o] < 20000 ? ' low' : '');
    b.className = 'clock' + (ch.turn() === me && !G.over ? ' run' : '') + (G.clock[me] < 20000 ? ' low' : '');
  };
  if (G.clock) tick = setInterval(() => {
    const now = performance.now(); const dt = now - lastT; lastT = now;
    if (G.over || !alive || ch.history().length < 1 && ch.turn() === 'w' && me === 'w') return clocks();
    const t = ch.turn(); G.clock[t] -= dt;
    if (G.clock[t] <= 0) { G.clock[t] = 0; clocks(); end(t === me ? 0 : 1, t === me ? 'You ran out of time' : `${bot.name} ran out of time`); return; }
    clocks();
  }, 100);
  const refresh = () => { show(board, ch, last()); moves(); clocks(); board.setLegal(!G.over && ch.turn() === me ? legalMap(ch) : null); };
  const over = () => {
    if (ch.in_checkmate()) return end(ch.turn() === me ? 0 : 1, 'Checkmate');
    if (ch.in_stalemate()) return end(.5, 'Stalemate');
    if (ch.in_threefold_repetition()) return end(.5, 'Threefold repetition');
    if (ch.insufficient_material()) return end(.5, 'Insufficient material');
    if (ch.in_draw()) return end(.5, '50-move rule');
    return false;
  };
  const myTurn = () => { if (G.over) return; msg('info', 'Your move.'); board.setLegal(legalMap(ch)); if (S().settings.alert) pre = engine.analyse(ch.fen(), { depth: 9 }); };
  const botTurn = async () => {
    if (G.over || !alive) return;
    board.setLegal(null); msg('info', `${bot.name} is thinking…`);
    const cfg = botCfg(G.bot); const fen = ch.fen(); const t0 = performance.now();
    const r = await engine.analyse(fen, { depth: cfg.depth, multipv: G.bot >= 2400 ? 1 : 5 });
    if (!alive || G.over || ch.fen() !== fen) return;
    let u = r.best;
    const legal = ch.moves({ verbose: true });
    if (!u) u = uciOf(legal[Math.random() * legal.length | 0]);
    else if (cfg.blunder && Math.random() < cfg.blunder) u = uciOf(legal[Math.random() * legal.length | 0]);
    else if (cfg.temp && r.lines.length > 1) {
      const sc = l => l.mate != null ? (l.mate > 0 ? 10000 - l.mate : -10000 - l.mate) : l.cp;
      const top = sc(r.lines[0]); const w = r.lines.map(l => Math.exp(-(top - sc(l)) / cfg.temp));
      let x = Math.random() * w.reduce((a, b) => a + b, 0); for (let k = 0; k < w.length; k++) { x -= w[k]; if (x <= 0) { u = r.lines[k].move; break; } }
    }
    const think = performance.now() - t0; const human = G.clock ? Math.min(2500, 300 + Math.random() * (G.bot < 1500 ? 1800 : 900)) : 250;
    if (think < human) await wait(human - think);
    if (!alive || G.over || ch.fen() !== fen) return;
    const m = moveUci(ch, u); if (!m) return;
    if (G.clock) G.clock[m.color] += G.clock.inc;
    moveSound(m, ch, snd()); refresh(); persist();
    if (!over()) myTurn();
  };
  board.opts.onMove = async (from, to, promo) => {
    if (G.over || ch.turn() !== me || G.pending) return;
    const before = ch.fen();
    const m = ch.move({ from, to, promotion: promo || undefined }); if (!m) return refresh();
    moveSound(m, ch, snd()); show(board, ch, [m.from, m.to]); moves();
    if (S().settings.alert && !ch.game_over() && pre) {
      G.pending = true; board.setLegal(null); msg('info', 'Checking…');
      const a = await pre; const b = await engine.analyse(ch.fen(), { depth: 9 });
      G.pending = false; if (!alive) return;
      const la = a.lines[0], lb = b.lines[0];
      if (la && lb) {
        const wpA = winPct(la.cp ?? 0, la.mate), wpB = 1 - winPct(lb.cp ?? 0, lb.mate);
        if (wpA - wpB > 0.2 && wpA > 0.25) {
          const reply = sanLine(ch.fen(), [lb.move], 1)[0];
          const choice = await new Promise(res => modal(`<h2>Hold on: blunder check</h2><p>After <b>${esc(m.san)}</b>, your opponent has a strong reply${reply ? `: <b>${esc(reply)}</b>` : ''}. Your position would drop from about ${Math.round(wpA * 100)}% to ${Math.round(wpB * 100)}% winning chances.</p><p class="mute">Before every move ask: what are their checks, captures and threats after I play this?</p><div class="row"><button class="btn pri" id="mb">Take it back</button><button class="btn" id="mk">Play it anyway</button></div>`, (bx, close) => { $('#mb', bx).onclick = () => { close(); res('back'); }; $('#mk', bx).onclick = () => { close(); res('keep'); }; }));
          G.alerts++;
          if (choice !== 'keep') { ch.undo(); refresh(); msg('info', 'Taken back. Find a safer move.'); return; }
        }
      }
    }
    if (G.clock) G.clock[m.color] += G.clock.inc;
    lastT = performance.now(); persist();
    if (!over()) botTurn();
  };
  $('#hint', el).onclick = async () => {
    if (G.over || ch.turn() !== me) return; G.assisted = true; msg('info', 'Looking for the best move…');
    const r = await engine.analyse(ch.fen(), { depth: 12 }); if (!alive || !r.best) return;
    board.setArrows([[r.best.slice(0, 2), r.best.slice(2, 4), 'g']]); msg('info', 'Hint shown. This game is now unrated.');
  };
  $('#tb', el).onclick = () => {
    if (G.over || G.pending) return; if (ch.history().length < 1) return;
    engine.cancelAll(); G.assisted = true;
    ch.undo(); if (ch.turn() !== me) ch.undo();
    refresh(); persist(); myTurn();
  };
  $('#res', el).onclick = () => modal('<h2>Resign this game?</h2><div class="row"><button class="btn pri" id="ry">Resign</button><button class="btn" id="rn">Keep playing</button></div>', (bx, close) => { $('#ry', bx).onclick = () => { close(); end(0, 'You resigned'); }; $('#rn', bx).onclick = close; });
  function end(res, reason) {
    if (G.over) return; G.over = true; clearInterval(tick); board.setLegal(null); clocks();
    const s = S(); const rated = !G.assisted && ch.history().length >= 2;
    const before = s.play; let delta = 0;
    if (rated) { s.play = Math.max(100, eloUpdate(s.play, G.bot, res, s.nGames < 10 ? 40 : 24)); delta = s.play - before; s.nGames++; snapshotHist(); }
    const g = { id: 'g' + Date.now(), d: today(), bot: G.bot, botName: bot.name, col: me, res, reason, pgn: ch.pgn(), rated, alerts: G.alerts };
    s.games.push(g); if (s.games.length > 30) s.games.shift();
    s.active = null; markPlan('game');
    gain(20 + (res === 1 ? 15 : res === .5 ? 5 : 0), res === 1 ? 'Win' : 'Game played');
    sound(res === 1 ? 'end' : 'bad', snd());
    msg(res === 1 ? 'ok' : res === 0 ? 'bad' : 'info', `${reason}. ${res === 1 ? 'You won!' : res === 0 ? 'You lost.' : 'Draw.'}`);
    modal(`<h2>${res === 1 ? 'You won!' : res === 0 ? 'Game over' : 'Draw'}</h2><p class="mute">${esc(reason)} · vs ${esc(bot.name)} (${G.bot})</p>
      ${rated ? `<p style="font:800 34px Outfit;margin:6px 0">${s.play} <span style="font-size:18px;color:${delta >= 0 ? 'var(--ok)' : 'var(--bad)'}">${delta >= 0 ? '+' : ''}${delta}</span></p><p class="small mute">Game rating</p>` : '<p class="small mute">Unrated (hints or take-backs used).</p>'}
      <p>Every game is a lesson. Reviewing it takes 2 minutes and finds the moves that cost you.</p>
      <div class="row"><button class="btn pri" id="rv">Review this game</button><button class="btn" id="ag">Rematch</button><button class="btn" id="cl">Close</button></div>`, (bx, close) => {
      $('#rv', bx).onclick = () => { close(); G = null; R.go('review', { game: g }); };
      $('#ag', bx).onclick = () => { close(); G = null; R.go('play'); };
      $('#cl', bx).onclick = () => { close(); };
    });
    const rp = $('#res', el); if (rp) { rp.textContent = 'New game'; rp.onclick = () => { G = null; R.go('play'); }; }
  }
  refresh();
  if (ch.turn() === me) myTurn(); else botTurn();
  return () => { alive = false; clearInterval(tick); engine.cancelAll(); persist(); };
}

// ---------- REVIEW ----------
const CACHE = new Map();
export function renderReview(el, arg = {}) {
  const g = arg.game; if (!g) return R.go('play');
  const ch = new Chess(); ch.load_pgn(g.pgn, { sloppy: true });
  const hist = ch.history({ verbose: true });
  const fens = [new Chess().fen()]; { const c = new Chess(); for (const m of hist) { c.move(m.san); fens.push(c.fen()); } }
  let ply = hist.length, alive = true;
  el.innerHTML = `<div class="row" style="justify-content:space-between;margin-bottom:12px"><button class="btn sm" id="rback">← Play</button><span class="tag">${esc(g.imported ? 'Imported game' : `vs ${g.botName || 'Bot'} (${g.bot})`)} · ${esc(g.d)}</span></div>
  <div class="play"><div><div id="rb"></div><div class="row" style="margin-top:10px;justify-content:center"><button class="btn sm" id="r0" aria-label="Start">|◀</button><button class="btn sm" id="rp" aria-label="Previous">◀</button><button class="btn sm" id="rn" aria-label="Next">▶</button><button class="btn sm" id="r9" aria-label="End">▶|</button><button class="btn sm" id="rf">Flip</button></div></div>
  <div class="panel"><h2 style="margin:0">Game review</h2><div id="rprog"><p class="small mute">Stockfish is analysing every move…</p><div class="progress"><div id="rbar" style="width:0"></div></div></div>
  <div id="rsum" hidden></div><svg class="graph" id="rg" aria-label="Evaluation graph"></svg>
  <div id="rcom" class="feedback info">Use the arrows or click a move.</div><div class="moves" id="rml"></div>
  <div id="rkey"></div><div><button class="btn sm" id="rai" hidden>Coach summary of this game</button><p id="raiout" class="small" style="white-space:pre-wrap"></p></div></div></div>`;
  const board = new Board($('#rb', el)); board.setOrientation(g.col);
  $('#rback', el).onclick = () => R.go('play');
  let A = CACHE.get(g.id) || null; // {ev:[{cp,mate,best,pv}], cls:[]}
  const go = k => { ply = Math.max(0, Math.min(hist.length, k)); draw(); };
  $('#r0', el).onclick = () => go(0); $('#rp', el).onclick = () => go(ply - 1); $('#rn', el).onclick = () => go(ply + 1); $('#r9', el).onclick = () => go(hist.length); $('#rf', el).onclick = () => board.flip();
  const keyh = e => { if (e.target.closest('input,textarea')) return; if (e.key === 'ArrowLeft') go(ply - 1); if (e.key === 'ArrowRight') go(ply + 1); };
  addEventListener('keydown', keyh);
  const CL = { b: ['??', 'Blunder', 'cls-blunder'], m: ['?', 'Mistake', 'cls-mistake'], i: ['?!', 'Inaccuracy', 'cls-inacc'] };
  function draw() {
    const c = new Chess(fens[ply]); const m = hist[ply - 1];
    show(board, c, m ? [m.from, m.to] : null);
    let html = '';
    for (let k = 0; k < hist.length; k += 2) {
      const cell = j => { if (j >= hist.length) return '<span></span>'; const cl = A && A.cls[j] && CL[A.cls[j]]; return `<span class="mv ${ply === j + 1 ? 'cur' : ''}" data-p="${j + 1}">${esc(hist[j].san)}${cl ? `<span class="${cl[2]}">${cl[0]}</span>` : ''}</span>`; };
      html += `<span class="n">${k / 2 + 1}.</span>${cell(k)}${cell(k + 1)}`;
    }
    const ml = $('#rml', el); ml.innerHTML = html; $$('[data-p]', ml).forEach(x => x.onclick = () => go(+x.dataset.p));
    const cur = ml.querySelector('.cur'); if (cur) cur.scrollIntoView({ block: 'nearest' });
    const com = $('#rcom', el); board.setArrows([]);
    if (!A || !m) { com.className = 'feedback info'; com.textContent = m ? `${Math.ceil(ply / 2)}${ply % 2 ? '.' : '...'} ${m.san}` : 'Starting position.'; }
    else {
      const e = A.ev[ply]; const pe = A.ev[ply - 1]; const cl = A.cls[ply - 1];
      const bestSan = pe.best ? sanLine(fens[ply - 1], [pe.best], 1)[0] : null;
      const who = m.color === g.col ? 'You' : 'Opponent';
      if (cl) { com.className = 'feedback ' + (cl === 'i' ? 'info' : 'bad'); com.textContent = `${who}: ${m.san} is ${CL[cl][1].toLowerCase()}. ${bestSan && bestSan !== m.san ? `Best was ${bestSan}. ` : ''}Eval ${fmtScore(e)}.`; if (pe.best) board.setArrows([[pe.best.slice(0, 2), pe.best.slice(2, 4), 'g'], [m.from, m.to, 'r']]); }
      else { com.className = 'feedback ' + (pe.best === uciOf(m) ? 'ok' : 'info'); com.textContent = `${who}: ${m.san}${pe.best === uciOf(m) ? ' is the best move' : ' is fine'}. Eval ${fmtScore(e)}.`; }
    }
    graph();
  }
  function graph() {
    const svg = $('#rg', el); if (!svg || !A) return; const W = svg.clientWidth || 300, H = 120; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const y = e => { const v = winPct(e.cp ?? 0, e.mate); return H - v * H; };
    const n = A.ev.length - 1 || 1; const pts = A.ev.map((e, k) => `${k / n * W},${y(e)}`).join(' ');
    const marks = A.cls.map((c, k) => c && c !== 'i' ? `<circle cx="${(k + 1) / n * W}" cy="${y(A.ev[k + 1])}" r="4" fill="${c === 'b' ? '#e0364f' : '#e8730c'}"/>` : '').join('');
    svg.innerHTML = `<rect width="${W}" height="${H}" fill="#3b3540"/><polygon points="0,${H} ${pts} ${W},${H}" fill="#f4f1ec"/><line x1="0" x2="${W}" y1="${H / 2}" y2="${H / 2}" stroke="#888" stroke-dasharray="3 3"/><line x1="${ply / n * W}" x2="${ply / n * W}" y1="0" y2="${H}" stroke="#ff6b3d" stroke-width="2"/>${marks}`;
    svg.onclick = ev => { const r = svg.getBoundingClientRect(); go(Math.round((ev.clientX - r.left) / r.width * n)); };
  }
  const ro = new ResizeObserver(() => graph()); ro.observe($('#rg', el));
  async function analyse() {
    if (A) return summary();
    const ev = [];
    for (let k = 0; k < fens.length; k++) {
      if (!alive) return;
      const c = new Chess(fens[k]);
      if (c.in_checkmate()) ev.push({ cp: null, mate: c.turn() === 'w' ? -0.5 : 0.5, best: null });
      else if (c.game_over()) ev.push({ cp: 0, mate: null, best: null });
      else {
        const r = await engine.analyse(fens[k], { depth: 11 });
        if (!alive || r.cancelled) return;
        const l = r.lines[0]; const w = whiteScore(l, c.turn());
        ev.push({ cp: w.cp, mate: w.mate, best: r.best });
      }
      const bar = $('#rbar', el); if (bar) bar.style.width = (k + 1) / fens.length * 100 + '%';
    }
    const cls = [], acc = { w: [], b: [] };
    for (let k = 1; k < fens.length; k++) {
      const mover = hist[k - 1].color; const sgn = mover === 'w' ? 1 : -1;
      const wb = winPct(ev[k - 1].cp ?? 0, ev[k - 1].mate), wa = winPct(ev[k].cp ?? 0, ev[k].mate);
      const loss = Math.max(0, (mover === 'w' ? wb - wa : wa - wb)) * 100;
      acc[mover].push(Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * loss) - 3.1669)));
      cls.push(loss >= 30 ? 'b' : loss >= 20 ? 'm' : loss >= 10 ? 'i' : null);
    }
    A = { ev, cls, acc: { w: avg(acc.w), b: avg(acc.b) } };
    CACHE.set(g.id, A);
    // persist summary + mistakes deck
    const s = S(); const mine = cls.map((c, k) => [c, k]).filter(([c, k]) => c && c !== 'i' && hist[k].color === g.col);
    const sg = s.games.find(x => x.id === g.id);
    if (sg && sg.acc == null) {
      sg.acc = Math.round(A.acc[g.col]); sg.blunders = cls.filter((c, k) => c === 'b' && hist[k].color === g.col).length;
      s.reviews++; markPlan('review'); gain(15, 'Game reviewed');
      for (const [c, k] of mine) {
        const pe = ev[k]; if (!pe.best || s.mistakes.some(x => x.fen === fens[k])) continue;
        const wpBest = g.col === 'w' ? winPct(pe.cp ?? 0, pe.mate) : 1 - winPct(pe.cp ?? 0, pe.mate);
        s.mistakes.push({ fen: fens[k], best: pe.best, bestSan: sanLine(fens[k], [pe.best], 1)[0], played: hist[k].san, date: g.d, box: 0, due: today(), wpBest });
      }
      if (s.mistakes.length > 150) s.mistakes.splice(0, s.mistakes.length - 150);
      if (mine.length) setTimeout(() => toast(`${mine.length} position${mine.length > 1 ? 's' : ''} added to My mistakes`), 1200);
      checkBadges(); store.save();
    }
    summary();
  }
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  function summary() {
    $('#rprog', el).hidden = true;
    const my = g.col, op = my === 'w' ? 'b' : 'w';
    const cnt = (t, side) => A.cls.filter((c, k) => c === t && hist[k].color === side).length;
    const sm = $('#rsum', el); sm.hidden = false;
    sm.innerHTML = `<div class="kpis"><div class="kpi"><b>${Math.round(A.acc[my])}%</b><span>Your accuracy</span></div><div class="kpi"><b>${Math.round(A.acc[op])}%</b><span>Opponent</span></div></div>
    <p class="small" style="margin:10px 0 0"><span class="cls-blunder">${cnt('b', my)} blunders</span> · <span class="cls-mistake">${cnt('m', my)} mistakes</span> · <span class="cls-inacc">${cnt('i', my)} inaccuracies</span> (yours)</p>`;
    const key = A.cls.map((c, k) => [c, k]).filter(([c, k]) => (c === 'b' || c === 'm') && hist[k].color === my);
    $('#rkey', el).innerHTML = key.length ? `<b>Your key moments</b><div class="list" style="margin-top:6px">${key.map(([c, k]) => `<div class="li"><span class="${CL[c][2]}" style="width:28px">${CL[c][0]}</span><span class="nm">${Math.ceil((k + 1) / 2)}${k % 2 ? '...' : '.'} ${esc(hist[k].san)} <span class="small mute">· best ${esc(A.ev[k].best ? sanLine(fens[k], [A.ev[k].best], 1)[0] : '?')}</span></span><button class="btn sm" data-go="${k + 1}">Show</button><button class="btn sm" data-ex="${k}">Explain</button></div>`).join('')}</div><p id="exout" class="small" style="white-space:pre-wrap;margin-top:8px"></p>` : '<p class="feedback ok">No blunders or mistakes by you. Excellent game!</p>';
    $$('[data-go]', el).forEach(b => b.onclick = () => go(+b.dataset.go));
    $$('[data-ex]', el).forEach(b => b.onclick = () => explain(+b.dataset.ex, b));
    import('./coach.js').then(async c => { if (await c.getSample()) { const b = $('#rai', el); if (b) { b.hidden = false; b.onclick = () => overall(b); } } });
    draw();
  }
  async function explain(k, btn) {
    go(k + 1);
    const c = await import('./coach.js'); const out = $('#exout', el);
    const pe = A.ev[k]; const best = pe.best ? sanLine(fens[k], [pe.best], 1)[0] : '?';
    if (!(await c.getSample())) { out.textContent = `You played ${hist[k].san}; the engine preferred ${best}. Set up the position before ${hist[k].san} and check: what did your move allow? Look at your opponent’s checks, captures and threats.`; return; }
    btn.disabled = true; out.textContent = 'Asking the coach…';
    const r = await engine.analyse(fens[k + 1], { depth: 12 }); const reply = r.lines[0] ? sanLine(fens[k + 1], r.lines[0].pv, 6) : [];
    const bestLine = await engine.analyse(fens[k], { depth: 12 }); const bl = bestLine.lines[0] ? sanLine(fens[k], bestLine.lines[0].pv, 6) : [];
    try {
      await c.ask(`${c.COACH_RULES}\n\n${c.profileSummary(S())}\n\nPosition before the student's move (FEN): ${fens[k]}\nThe student (${g.col === 'w' ? 'White' : 'Black'}) played ${hist[k].san}. Evaluation before: ${fmtScore(A.ev[k])} (White's view), after: ${fmtScore(A.ev[k + 1])}.\nEngine's best line instead: ${numbered(fens[k], bl)}\nEngine's punishing line after the student's move: ${numbered(fens[k + 1], reply)}\n\nExplain in under 130 words what went wrong with ${hist[k].san}, what the better idea was, and a thinking habit that would have caught it.`, { onText: x => { out.textContent = x.text; } });
    } catch (e) { out.textContent = 'The coach could not answer right now.'; }
    btn.disabled = false;
  }
  async function overall(btn) {
    const c = await import('./coach.js'); const out = $('#raiout', el); btn.disabled = true; out.textContent = 'Asking the coach…';
    const moments = A.cls.map((cl, k) => cl === 'b' || cl === 'm' ? `${Math.ceil((k + 1) / 2)}${k % 2 ? '...' : '.'} ${hist[k].san} (${cl === 'b' ? 'blunder' : 'mistake'} by ${hist[k].color === g.col ? 'student' : 'opponent'}, engine preferred ${A.ev[k].best ? sanLine(fens[k], [A.ev[k].best], 1)[0] : '?'})` : null).filter(Boolean).join('; ');
    try {
      await c.ask(`${c.COACH_RULES}\n\n${c.profileSummary(S())}\n\nGame (student is ${g.col === 'w' ? 'White' : 'Black'}, result ${g.res === 1 ? 'win' : g.res === 0 ? 'loss' : g.res === .5 ? 'draw' : 'unknown'}): ${hist.map(h => h.san).join(' ')}\nStudent accuracy ${Math.round(A.acc[g.col])}%. Key moments from the engine: ${moments || 'none'}.\n\nGive a short game summary: how the opening went, the turning point, the main lesson, and one training task for this week. Under 170 words.`, { onText: x => { out.textContent = x.text; } });
    } catch (e) { out.textContent = 'The coach could not answer right now.'; }
    btn.disabled = false;
  }
  draw(); analyse();
  return () => { alive = false; ro.disconnect(); removeEventListener('keydown', keyh); engine.cancelAll(); };
}
