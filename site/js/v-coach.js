// AI coach chat and profile/progress.
import { $, $$, esc, toast, modal, ICON, themeName, THEMES } from './ui.js';
import { store, S, R, level, LESSONS, today } from './core.js';
import { BADGES, levelFromXp, freshState } from './store.js';
import { ask, getSample, COACH_RULES, profileSummary, offlineTip } from './coach.js';

let ctrl = null;
export function renderCoach(el, arg = {}) {
  const s = S();
  el.innerHTML = `<div class="sectionhead" style="margin-top:0"><div><h1>Your coach</h1><p class="mute" style="margin:0">Ask anything about chess. The coach knows your level, your weak spots, your games and your openings.</p></div><button class="btn sm" id="clr">Clear chat</button></div>
  <div class="card"><div class="chat" id="chat" aria-live="polite"></div>
  <div class="chips" id="chips" style="margin:12px 0">${['What should I work on this week?', 'How do I stop blundering pieces?', 'Explain my opening repertoire', 'How do I think during a 10-minute game?', 'Make me a 7-day training plan'].map(t => `<button>${esc(t)}</button>`).join('')}</div>
  <form id="cf" class="row" style="flex-wrap:nowrap"><label for="ci" class="mute small" style="position:absolute;left:-9999px">Message</label><input type="text" id="ci" placeholder="Ask your coach…" autocomplete="off"><button class="btn pri" id="cs">Send</button></form>
  <p class="small mute" id="cnote" style="margin:8px 0 0"></p></div>`;
  const chat = $('#chat', el);
  const draw = () => {
    const msgs = S().chat.length ? S().chat : [{ r: 'ai', t: 'Hi! I’m your coach. ' + offlineTip(S()) + '\n\nAsk me anything, or tap a suggestion below.' }];
    chat.innerHTML = msgs.map(m => `<div class="msg ${m.r === 'me' ? 'me' : 'ai'}"></div>`).join('');
    $$('.msg', chat).forEach((d, k) => d.textContent = msgs[k].t);
    chat.scrollTop = chat.scrollHeight;
  };
  draw();
  getSample().then(sm => { if (!sm) { $('#cnote', el).textContent = 'The AI coach isn’t available in this view, so answers come from built-in tips. Open this page on claude.ai while signed in to chat with the AI coach.'; } });
  const send = async text => {
    text = text.trim(); if (!text) return;
    const st = S(); st.chat.push({ r: 'me', t: text }); draw(); $('#ci', el).value = '';
    if (!(await getSample())) { st.chat.push({ r: 'ai', t: offlineTip(st) }); store.save(); draw(); return; }
    const bubble = document.createElement('div'); bubble.className = 'msg ai'; bubble.textContent = 'Thinking…'; chat.appendChild(bubble); chat.scrollTop = chat.scrollHeight;
    ctrl && ctrl.abort(); ctrl = new AbortController();
    const hist = st.chat.slice(-12);
    const msgs = hist.map(m => ({ role: m.r === 'me' ? 'user' : 'assistant', content: m.t }));
    msgs[0] = msgs[0].role === 'user' ? msgs[0] : { role: 'user', content: '(conversation continues)' };
    if (msgs[0].role !== 'user') msgs.unshift({ role: 'user', content: '(start)' });
    msgs[0] = { role: 'user', content: `${COACH_RULES}\n\n${profileSummary(st)}\n\nToday is ${today()}. The app has: a lesson path (${LESSONS.length} lessons in 5 units), rated puzzles by theme, Puzzle Rush, a "My mistakes" deck from reviewed games, an opening explorer with spaced-repetition drills, bots from 400 to 2400, and game review. Point the student to these features when useful.\n\n---\n\n${msgs[0].content}` };
    // merge consecutive roles
    const merged = []; for (const m of msgs) { if (merged.length && merged[merged.length - 1].role === m.role) merged[merged.length - 1].content += '\n\n' + m.content; else merged.push({ ...m }); }
    try {
      const t = await ask(merged, { onText: x => { bubble.textContent = x.text; chat.scrollTop = chat.scrollHeight; }, signal: ctrl.signal });
      st.chat.push({ r: 'ai', t }); if (st.chat.length > 40) st.chat.splice(0, st.chat.length - 40); store.save();
    } catch (e) {
      bubble.textContent = e && e.code === 'rate_limited' ? 'I need a short break (rate limit). Try again in a minute.' : 'I couldn’t answer just now. Try again in a moment.';
    }
  };
  $('#cf', el).onsubmit = e => { e.preventDefault(); send($('#ci', el).value); };
  $$('#chips button', el).forEach(b => b.onclick = () => send(b.textContent));
  $('#clr', el).onclick = () => { S().chat = []; store.save(); draw(); };
  if (arg.prompt) send(arg.prompt);
  return () => { ctrl && ctrl.abort(); };
}

export function renderProfile(el) {
  const s = S(); const L = levelFromXp(s.xp); const lv = level();
  const th = Object.entries(s.themes).filter(([k, v]) => THEMES[k] && v[0] >= 2).sort((a, b) => b[1][0] - a[1][0]).slice(0, 14);
  const x = { level: lv, unitDone: id => LESSONS.filter(l => l.unit === id).every(l => s.lessons[l.id]) };
  el.innerHTML = `<div class="sectionhead" style="margin-top:0"><h1>Your progress</h1><span class="tag acc">XP level ${L.lvl} · ${s.xp} XP total</span></div>
  <div class="kpis"><div class="kpi"><b>${lv}</b><span>Level (blended)</span></div><div class="kpi"><b>${s.play}</b><span>Game rating · ${s.nGames} rated</span></div><div class="kpi"><b>${s.puzzle}</b><span>Puzzle rating · ${s.nPuzzles}</span></div><div class="kpi"><b>${s.streak.cur}</b><span>Streak · best ${s.streak.best}</span></div><div class="kpi"><b>${s.rush.best}</b><span>Rush best</span></div></div>
  <div class="sectionhead"><h2>Rating over time</h2><span class="small mute"><span style="color:var(--acc)">■</span> Level <span style="color:#3b82f6">■</span> Puzzles <span style="color:#a855f7">■</span> Games</span></div>
  <div class="card"><svg id="hg" style="width:100%;height:200px;display:block" aria-label="Rating history chart"></svg>${s.hist.length < 2 ? '<p class="small mute">Solve puzzles and play games for a few days to see your graph.</p>' : ''}</div>
  <div class="grid2" style="margin-top:22px"><div><h2>Pattern accuracy</h2><div class="card"><div class="bars">${th.map(([k, v]) => { const a = v[1] / v[0]; return `<div class="bar"><span>${esc(themeName(k))}</span><div class="tr"><div style="width:${a * 100}%;background:${a >= .7 ? 'var(--ok)' : a >= .45 ? 'var(--acc)' : 'var(--bad)'}"></div></div><span class="small mute">${Math.round(a * 100)}% · ${v[0]}</span></div>`; }).join('') || '<p class="mute small">Solve some puzzles to see which patterns you see well and which you miss.</p>'}</div></div></div>
  <div><h2>Settings</h2><div class="card" style="display:flex;flex-direction:column;gap:12px">
    <label for="goal"><b>Daily XP goal</b></label><select id="goal">${[[20, 'Casual · 20 XP'], [50, 'Regular · 50 XP'], [100, 'Serious · 100 XP'], [150, 'Intense · 150 XP']].map(([v, t]) => `<option value="${v}" ${s.goal === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
    <label class="toggle"><input type="checkbox" id="snd" ${s.settings.sound ? 'checked' : ''}> Sounds</label>
    <label class="toggle"><input type="checkbox" id="alr" ${s.settings.alert ? 'checked' : ''}> Blunder alerts in games</label>
    <div><b>Update your chess.com rating</b><p class="small mute" style="margin:2px 0 6px">Got a new rating online? Set it here and the coach recalibrates your level, bots and puzzles.</p><div class="row" style="flex-wrap:nowrap"><input type="text" inputmode="numeric" id="elo" value="${lv}" aria-label="Your chess.com rating"><button class="btn" id="setelo">Set</button></div></div>
  </div></div></div>
  <div class="sectionhead"><h2>Badges</h2><span class="small mute">${Object.keys(s.badges).filter(k => BADGES.some(b => b[0] === k)).length} of ${BADGES.length}</span></div>
  <div class="badges">${BADGES.map(([id, n, d, t]) => { const on = s.badges[id] || t(s, x); return `<div class="bdg ${on ? '' : 'off'}">${ICON.medal(on ? '#f4b400' : '#9b93a6')}<b>${esc(n)}</b><span>${esc(d)}</span></div>`; }).join('')}</div>
  <div class="sectionhead"><h2>Your data</h2></div>
  <div class="card"><p class="small mute" id="mode"></p><div class="row"><button class="btn" id="exp">Copy backup</button><button class="btn" id="imp">Restore from backup</button><button class="btn" id="rst">Reset all progress</button></div></div>`;
  $('#mode', el).textContent = store.mode === 'db' ? 'Your progress is saved to your claude.ai account, so it follows you to any device where you open this page. A copy is also kept in this browser.' : 'Your progress is saved in this browser. Open the page on claude.ai while signed in to also save it to your account.';
  const chart = () => {
    const svg = $('#hg', el); if (!svg) return; const W = svg.clientWidth || 600, H = 200, P = 30; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const h = s.hist; if (h.length < 2) { svg.innerHTML = ''; return; }
    const vals = h.flatMap(e => [e.p, e.g, e.l]); const lo = Math.min(...vals) - 30, hi = Math.max(...vals) + 30;
    const X = k => P + k / (h.length - 1) * (W - P - 8), Y = v => 8 + (hi - v) / (hi - lo) * (H - 30);
    const line = (key, c) => `<polyline fill="none" stroke="${c}" stroke-width="2.5" points="${h.map((e, k) => `${X(k)},${Y(e[key])}`).join(' ')}"/>`;
    const ticks = [lo + 30, (lo + hi) / 2, hi - 30].map(v => Math.round(v / 10) * 10);
    svg.innerHTML = ticks.map(v => `<line x1="${P}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" opacity=".12"/><text x="0" y="${Y(v) + 4}" font-size="11" fill="currentColor" opacity=".6">${v}</text>`).join('') + line('p', '#3b82f6') + line('g', '#a855f7') + line('l', '#ff6b3d') + `<text x="${P}" y="${H - 4}" font-size="11" fill="currentColor" opacity=".6">${esc(h[0].d)}</text><text x="${W - 70}" y="${H - 4}" font-size="11" fill="currentColor" opacity=".6">${esc(h[h.length - 1].d)}</text>`;
  };
  const ro = new ResizeObserver(chart); ro.observe($('#hg', el));
  $('#goal', el).onchange = e => { s.goal = +e.target.value; store.save(); R.chrome(); toast('Daily goal updated'); };
  $('#snd', el).onchange = e => { s.settings.sound = e.target.checked; store.save(); };
  $('#alr', el).onchange = e => { s.settings.alert = e.target.checked; store.save(); };
  $('#setelo', el).onclick = () => {
    const v = parseInt($('#elo', el).value, 10); if (!(v >= 100 && v <= 3000)) { toast('Enter a rating between 100 and 3000'); return; }
    s.startElo = v; s.play = v; s.puzzle = Math.max(s.puzzle, v); s.nGames = Math.min(s.nGames, 3); s.nPuzzles = Math.min(s.nPuzzles, 10);
    store.save(); R.chrome(); toast('Level recalibrated to ' + v, 'acc'); renderProfile(el);
  };
  $('#exp', el).onclick = async () => { try { await navigator.clipboard.writeText(JSON.stringify(S())); toast('Backup copied. Paste it somewhere safe.'); } catch (e) { modal(`<h2>Copy your backup</h2><textarea readonly style="min-height:200px">${esc(JSON.stringify(S()))}</textarea><button class="btn" id="x">Close</button>`, (b, c) => $('#x', b).onclick = c); } };
  $('#imp', el).onclick = () => modal(`<h2>Restore from backup</h2><p class="small mute">Paste a backup you copied earlier. This replaces your current progress.</p><textarea id="bk"></textarea><div class="row" style="margin-top:10px"><button class="btn pri" id="ok">Restore</button><button class="btn" id="no">Cancel</button></div>`, (b, close) => {
    $('#no', b).onclick = close;
    $('#ok', b).onclick = () => { try { const o = JSON.parse($('#bk', b).value); if (!o || o.v !== 1) throw 0; store.replace(o); close(); toast('Progress restored', 'acc'); R.go('today'); } catch (e) { toast('That backup could not be read.'); } };
  });
  $('#rst', el).onclick = () => modal(`<h2>Reset all progress?</h2><p>This deletes your XP, streak, ratings, lessons, repertoire and games. It cannot be undone. Consider copying a backup first.</p><div class="row"><button class="btn" id="ok" style="border-color:var(--bad);color:var(--bad)">Delete everything</button><button class="btn pri" id="no">Keep my progress</button></div>`, (b, close) => {
    $('#no', b).onclick = close; $('#ok', b).onclick = () => { store.replace(freshState()); close(); R.go('today'); setTimeout(() => R.onboard && R.onboard(), 300); };
  });
  return () => ro.disconnect();
}
