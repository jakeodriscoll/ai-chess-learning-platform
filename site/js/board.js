// Interactive chessboard: click or drag to move, arrows, highlights, promotion picker.
import { PIECES } from './pieces.js';

const FILES = 'abcdefgh';
const sqName = (f, r) => FILES[f] + (r + 1);

export class Board {
  constructor(el, opts = {}) {
    this.el = el;
    this.opts = opts;
    this.orientation = opts.orientation || 'w';
    this.fen = 'start';
    this.pos = {};
    this.legal = null;      // Map from -> [to]
    this.selected = null;
    this.lastMove = null;
    this.check = null;
    this.arrows = [];
    this.marks = {};
    this.userArrows = [];
    el.classList.add('board');
    el.innerHTML = '<div class="sqs"></div><svg class="arrows" viewBox="0 0 8 8" aria-hidden="true"></svg><div class="promo" hidden></div>';
    this.sqEl = el.querySelector('.sqs');
    this.svg = el.querySelector('.arrows');
    this.promoEl = el.querySelector('.promo');
    this.sqEl.addEventListener('pointerdown', e => this._down(e));
    this.sqEl.addEventListener('contextmenu', e => e.preventDefault());
    this._move = e => this._drag(e);
    this._up = e => this._drop(e);
    this.render();
  }

  setPosition(fen, o = {}) {
    this.fen = fen;
    this.pos = parseFen(fen);
    this.lastMove = o.lastMove || null;
    this.check = o.check || null;
    this.selected = null;
    this.userArrows = [];
    if (!o.keepArrows) { this.arrows = []; this.marks = {}; }
    this.render();
  }
  setLegal(map) { this.legal = map; this.selected = null; this.render(); }
  setOrientation(c) { this.orientation = c; this.render(); }
  flip() { this.setOrientation(this.orientation === 'w' ? 'b' : 'w'); }
  setArrows(a) { this.arrows = a || []; this.drawArrows(); }
  setMarks(m) { this.marks = m || {}; this.render(); }

  coords(sq) {
    const f = FILES.indexOf(sq[0]), r = +sq[1] - 1;
    return this.orientation === 'w' ? [f, 7 - r] : [7 - f, r];
  }
  sqAt(x, y) {
    const rc = this.sqEl.getBoundingClientRect();
    const cx = Math.floor((x - rc.left) / rc.width * 8), cy = Math.floor((y - rc.top) / rc.height * 8);
    if (cx < 0 || cx > 7 || cy < 0 || cy > 7) return null;
    return this.orientation === 'w' ? sqName(cx, 7 - cy) : sqName(7 - cx, cy);
  }

  render() {
    const dests = this.selected && this.legal ? (this.legal.get(this.selected) || []) : [];
    let h = '';
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const sq = this.orientation === 'w' ? sqName(x, 7 - y) : sqName(7 - x, y);
      const f = FILES.indexOf(sq[0]), r = +sq[1] - 1;
      const light = (f + r) % 2 === 1;
      const cls = ['sq', light ? 'l' : 'd'];
      if (this.lastMove && this.lastMove.includes(sq)) cls.push('last');
      if (this.selected === sq) cls.push('sel');
      if (this.check === sq) cls.push('chk');
      if (this.marks[sq]) cls.push('m-' + this.marks[sq]);
      const p = this.pos[sq];
      if (dests.includes(sq)) cls.push(p ? 'cap' : 'dest');
      let inner = '';
      if (y === 7) inner += `<i class="cf">${sq[0]}</i>`;
      if (x === 0) inner += `<i class="cr">${sq[1]}</i>`;
      if (p) inner += `<img src="${PIECES[p]}" alt="${pieceName(p)}" draggable="false">`;
      h += `<div class="${cls.join(' ')}" data-sq="${sq}">${inner}</div>`;
    }
    this.sqEl.innerHTML = h;
    this.drawArrows();
  }

  drawArrows() {
    const all = [...this.arrows, ...this.userArrows];
    const col = { g: '#15a34a', r: '#e11d48', b: '#2563eb', y: '#eab308', o: '#f97316' };
    let h = '<defs>' + Object.entries(col).map(([k, c]) => `<marker id="ah-${k}" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 z" fill="${c}"/></marker>`).join('') + '</defs>';
    for (const [a, b, c = 'g'] of all) {
      const [x1, y1] = this.coords(a), [x2, y2] = this.coords(b);
      if (a === b) { h += `<circle cx="${x1 + .5}" cy="${y1 + .5}" r=".44" fill="none" stroke="${col[c]}" stroke-width=".08" opacity=".85"/>`; continue; }
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
      const ex = x2 + .5 - dx / len * .32, ey = y2 + .5 - dy / len * .32;
      h += `<line x1="${x1 + .5}" y1="${y1 + .5}" x2="${ex}" y2="${ey}" stroke="${col[c]}" stroke-width=".16" stroke-linecap="round" opacity=".82" marker-end="url(#ah-${c})"/>`;
    }
    this.svg.innerHTML = h;
  }

  _down(e) {
    const sqDiv = e.target.closest('.sq'); if (!sqDiv) return;
    const sq = sqDiv.dataset.sq;
    if (this.opts.onSquare && e.button === 0) { this.opts.onSquare(sq); return; }
    if (e.button === 2) { // right-click: draw arrows/circles
      this._rStart = sq;
      const up = ev => {
        window.removeEventListener('pointerup', up);
        const end = this.sqAt(ev.clientX, ev.clientY) || sq;
        const i = this.userArrows.findIndex(a => a[0] === this._rStart && a[1] === end);
        if (i >= 0) this.userArrows.splice(i, 1); else this.userArrows.push([this._rStart, end, ev.shiftKey ? 'r' : 'o']);
        this.drawArrows();
      };
      window.addEventListener('pointerup', up);
      return;
    }
    if (e.button !== 0) return;
    if (this.userArrows.length) { this.userArrows = []; this.drawArrows(); }
    if (this.selected && this.selected !== sq && (this.legal?.get(this.selected) || []).includes(sq)) {
      this._try(this.selected, sq); return;
    }
    if (this.legal && this.legal.has(sq)) {
      e.preventDefault();
      this.selected = sq; this.render();
      const img = this.sqEl.querySelector(`[data-sq="${sq}"] img`);
      if (img) this._startDrag(e, sq, img);
    } else if (this.selected) { this.selected = null; this.render(); }
  }
  _startDrag(e, sq, img) {
    const size = this.sqEl.getBoundingClientRect().width / 8;
    const g = img.cloneNode(); g.className = 'ghost';
    g.style.width = g.style.height = size + 'px';
    document.body.appendChild(g);
    this.dragging = { sq, g, size, moved: false, x: e.clientX, y: e.clientY };
    g.style.left = (e.clientX - size / 2) + 'px'; g.style.top = (e.clientY - size / 2) + 'px';
    g.style.visibility = 'hidden';
    window.addEventListener('pointermove', this._move);
    window.addEventListener('pointerup', this._up);
  }
  _drag(e) {
    const d = this.dragging; if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 4) {
      d.moved = true; d.g.style.visibility = 'visible';
      const img = this.sqEl.querySelector(`[data-sq="${d.sq}"] img`); if (img) img.style.opacity = .25;
    }
    d.g.style.left = (e.clientX - d.size / 2) + 'px'; d.g.style.top = (e.clientY - d.size / 2) + 'px';
  }
  _drop(e) {
    const d = this.dragging; this.dragging = null;
    window.removeEventListener('pointermove', this._move);
    window.removeEventListener('pointerup', this._up);
    if (!d) return; d.g.remove();
    if (!d.moved) return; // treated as click-select
    const to = this.sqAt(e.clientX, e.clientY);
    if (to && to !== d.sq && (this.legal?.get(d.sq) || []).includes(to)) this._try(d.sq, to);
    else { this.selected = null; this.render(); }
  }
  async _try(from, to) {
    const p = this.pos[from];
    let promo;
    if (p && p[1] === 'P' && (to[1] === '8' || to[1] === '1')) {
      promo = await this._askPromo(p[0]);
      if (!promo) { this.selected = null; this.render(); return; }
    }
    this.selected = null;
    // optimistic local update
    this.pos[to] = promo ? p[0] + promo.toUpperCase() : p; delete this.pos[from];
    this.lastMove = [from, to]; this.check = null;
    this.render();
    this.opts.onMove && this.opts.onMove(from, to, promo);
  }
  _askPromo(color) {
    return new Promise(res => {
      this.promoEl.hidden = false;
      this.promoEl.innerHTML = '<div>' + ['q', 'r', 'b', 'n'].map(k => `<button data-p="${k}" aria-label="Promote to ${pieceName(color + k.toUpperCase())}"><img src="${PIECES[color + k.toUpperCase()]}" alt=""></button>`).join('') + '</div>';
      const h = e => {
        const b = e.target.closest('button');
        this.promoEl.hidden = true; this.promoEl.removeEventListener('click', h);
        res(b ? b.dataset.p : null);
      };
      this.promoEl.addEventListener('click', h);
    });
  }
}

function pieceName(p) {
  return (p[0] === 'w' ? 'White ' : 'Black ') + { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight', P: 'pawn' }[p[1]];
}

export function parseFen(fen) {
  if (fen === 'start') fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const pos = {}; const rows = fen.split(' ')[0].split('/');
  rows.forEach((row, i) => {
    let f = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) f += +ch;
      else { pos[FILES[f] + (8 - i)] = (ch === ch.toUpperCase() ? 'w' : 'b') + ch.toUpperCase(); f++; }
    }
  });
  return pos;
}
