// Small UI helpers shared by all views.
import { Chess } from './chess.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// lesson markup: *bold* only, on trusted curriculum text
export const md = t => esc(t).replace(/\*([^*]+)\*/g, '<b>$1</b>');

const P = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
export const ICON = {
  today: P('<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4"/><path d="m9 15 2 2 4-4"/>'),
  learn: P('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7M8 11h5"/>'),
  puzzles: P('<path d="M10 3h4v3a2 2 0 1 0 4 0V3h3v7h-3a2 2 0 1 0 0 4h3v7h-7v-3a2 2 0 1 0-4 0v3H3v-7h3a2 2 0 1 0 0-4H3V3z"/>'),
  openings: P('<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="9" r="2"/><path d="M6 7v10M6 13c0-3 3-4 6-4h4"/>'),
  play: P('<path d="M7 21h11M8.5 17.5h8l-.7-4.2c1.6-.9 2.7-2.6 2.7-4.6 0-3.2-2.8-5.7-6-5.7-1.7 0-3 .6-4 1.6L6 6.5 8 8 7 10.5l2 .8 2.2-1.5"/>'),
  coach: P('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4"/>'),
  profile: P('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
  flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 3.5 5 5.5 5 11a5 5 0 0 1-10 0c0-2.4 1-3.9 2.2-5.2.3 1.6 1 2.6 2 3.2C11 8 11.5 5 12 2z" fill="#ff6b3d"/><path d="M12 13c.6 1.4 2.2 2 2.2 4a2.2 2.2 0 0 1-4.4 0c0-1.3.9-2 2.2-4z" fill="#ffd166"/></svg>',
  flameOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 3.5 5 5.5 5 11a5 5 0 0 1-10 0c0-2.4 1-3.9 2.2-5.2.3 1.6 1 2.6 2 3.2C11 8 11.5 5 12 2z" fill="#9b93a6"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="#f4b400"/></svg>',
  crown: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" fill="#8b5cf6"/></svg>',
  check: P('<path d="m5 12 5 5 9-10"/>'),
  ice: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round"/></svg>',
  medal: c => `<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M10 2h5l2 8-5 2zM24 2h-5l-2 8 5 2z" fill="${c}" opacity=".6"/><circle cx="17" cy="21" r="10" fill="${c}"/><path d="m17 15 1.8 3.8 4.1.5-3 2.8.8 4.1-3.7-2-3.7 2 .8-4.1-3-2.8 4.1-.5z" fill="#fff"/></svg>`,
};

// toasts & modal
export function toast(t, kind = '') {
  const el = document.createElement('div'); el.className = 'toast ' + kind; el.textContent = t;
  $('#toasts').appendChild(el); setTimeout(() => el.remove(), 3200);
}
export function modal(html, bind) {
  const m = $('#modal'), b = $('#modalbox');
  b.innerHTML = html; m.hidden = false;
  const close = () => { m.hidden = true; b.innerHTML = ''; };
  m.onclick = e => { if (e.target === m) close(); };
  bind && bind(b, close);
  const f = b.querySelector('button,input,select'); f && f.focus();
  return close;
}
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden && !$('#modal').dataset.lock) { $('#modal').hidden = true; } });

// sounds
let AC;
export function sound(kind, on = true) {
  if (!on) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const tones = { move: [[520, .05]], capture: [[300, .07]], check: [[700, .06], [900, .06]], good: [[660, .08], [990, .12]], bad: [[220, .16]], end: [[523, .1], [659, .1], [784, .18]] }[kind] || [[500, .05]];
    let t = AC.currentTime;
    for (const [f, d] of tones) {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = kind === 'move' || kind === 'capture' ? 'triangle' : 'sine';
      o.frequency.value = f; g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .02); t += d * .9;
    }
  } catch (e) { }
}

// chess helpers
export function legalMap(ch) {
  const m = new Map();
  for (const mv of ch.moves({ verbose: true })) { if (!m.has(mv.from)) m.set(mv.from, []); m.get(mv.from).push(mv.to); }
  return m;
}
export function kingSq(ch) {
  if (!ch.in_check()) return null;
  const t = ch.turn(), b = ch.board();
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const p = b[r][f]; if (p && p.type === 'k' && p.color === t) return 'abcdefgh'[f] + (8 - r); }
  return null;
}
export function show(board, ch, last, o = {}) { board.setPosition(ch.fen(), { lastMove: last, check: kingSq(ch), ...o }); }
export const uciOf = mv => mv.from + mv.to + (mv.promotion || '');
export function moveUci(ch, u) { return ch.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' }); }
export function sanLine(fen, ucis, max = 8) {
  const ch = new Chess(fen); const out = [];
  for (const u of ucis.slice(0, max)) { const m = moveUci(ch, u); if (!m) break; out.push(m.san); }
  return out;
}
export function numbered(fen, sans) {
  const parts = fen.split(' '); let n = +parts[5] || 1; let w = parts[1] === 'w'; const out = [];
  sans.forEach((s, i) => { if (w) out.push(n + '. ' + s); else out.push(i === 0 ? n + '... ' + s : s); if (!w) n++; w = !w; });
  return out.join(' ');
}
export function moveSound(mv, ch, on) {
  if (!mv) return;
  sound(ch.in_check() ? 'check' : mv.captured ? 'capture' : 'move', on);
}
export const THEMES = {
  hangingPiece: ['Hanging pieces', 'Grab material your opponent left undefended.'],
  mateIn1: ['Mate in 1', 'Deliver checkmate in one move.'],
  mateIn2: ['Mate in 2', 'Force checkmate in two moves.'],
  mateIn3: ['Mate in 3', 'Force checkmate in three moves.'],
  fork: ['Forks', 'Attack two targets with one piece.'],
  pin: ['Pins', 'Freeze a piece in front of a more valuable one.'],
  skewer: ['Skewers', 'Attack a big piece and win the one behind it.'],
  discoveredAttack: ['Discovered attacks', 'Move one piece to unleash another.'],
  doubleCheck: ['Double check', 'Check with two pieces at once.'],
  backRankMate: ['Back-rank mates', 'Mate a king trapped behind its pawns.'],
  capturingDefender: ['Removing the defender', 'Take the piece that guards everything.'],
  deflection: ['Deflection', 'Drag a defender away from its duty.'],
  attraction: ['Attraction', 'Lure a piece onto a fatal square.'],
  trappedPiece: ['Trapped pieces', 'Hunt down a piece with no escape.'],
  promotion: ['Promotion', 'Turn a pawn into a queen.'],
  advancedPawn: ['Advanced pawns', 'Use a pawn close to promotion.'],
  pawnEndgame: ['Pawn endgames', 'Kings and pawns only: precision matters.'],
  rookEndgame: ['Rook endgames', 'The most common endgame of all.'],
  intermezzo: ['In-between moves', 'A stronger move before the obvious recapture.'],
  sacrifice: ['Sacrifices', 'Give material to win more.'],
  kingsideAttack: ['Kingside attack', 'Break open the castled king.'],
  exposedKing: ['Exposed king', 'Punish a king without shelter.'],
  defensiveMove: ['Defensive moves', 'Find the only move that holds.'],
  quietMove: ['Quiet moves', 'No check, no capture, still crushing.'],
  clearance: ['Clearance', 'Clear a line or square for another piece.'],
  interference: ['Interference', 'Block the line between enemy pieces.'],
  xRayAttack: ['X-ray attacks', 'Attack or defend through a piece.'],
  zugzwang: ['Zugzwang', 'Every move makes things worse for them.'],
  discoveredCheck: ['Discovered check', 'Uncover a check by moving another piece.'],
  smotheredMate: ['Smothered mate', 'A knight mates a king boxed in by its own pieces.'],
  attackingF2F7: ['Attacking f2/f7', 'The weakest square at the start of the game.'],
  opening: ['Opening tactics', 'Traps and tricks in the first moves.'],
  endgame: ['Endgame', 'Technique when few pieces remain.'],
  middlegame: ['Middlegame', 'Tactics with all the pieces on.'],
  knightEndgame: ['Knight endgames', 'Endgames with knights.'],
  bishopEndgame: ['Bishop endgames', 'Endgames with bishops.'],
  queenEndgame: ['Queen endgames', 'Endgames with queens.'],
  crushing: ['Crushing blows', 'Win decisive material.'],
  advantage: ['Keep the edge', 'Find the move that keeps your advantage.'],
  long: ['Long combinations', 'Three moves or more.'],
  veryLong: ['Very long combinations', 'Four moves or more.'],
  anastasiaMate: ['Anastasia’s mate', 'Knight and rook on the edge.'],
  arabianMate: ['Arabian mate', 'Rook and knight in the corner.'],
  enPassant: ['En passant', 'The special pawn capture.'],
  underPromotion: ['Underpromotion', 'Promote to something other than a queen.'],
};
export const themeName = t => (THEMES[t] || [t.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase())])[0];
export const TIERS = [
  [900, ['hangingPiece', 'mateIn1', 'fork', 'pin', 'backRankMate', 'mateIn2']],
  [1200, ['skewer', 'discoveredAttack', 'doubleCheck', 'capturingDefender', 'trappedPiece', 'attraction', 'deflection', 'promotion', 'advancedPawn', 'pawnEndgame', 'attackingF2F7']],
  [1500, ['intermezzo', 'sacrifice', 'kingsideAttack', 'defensiveMove', 'rookEndgame', 'mateIn3', 'exposedKing', 'quietMove', 'clearance', 'discoveredCheck']],
  [9999, ['interference', 'xRayAttack', 'zugzwang', 'queenEndgame', 'knightEndgame', 'bishopEndgame', 'veryLong', 'underPromotion', 'smotheredMate']],
];
