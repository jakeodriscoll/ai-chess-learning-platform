// Stockfish (asm.js build, runs in a Web Worker) with a simple job queue.
export class Engine {
  constructor() {
    this.q = []; this.busy = false; this.ok = false;
    try {
      this.w = new Worker('js/stockfish.js');
      this.w.onmessage = e => this._line(String(e.data));
      this.w.onerror = () => { this.ok = false; };
      this._ready = new Promise(r => { this._readyRes = r; });
      this.w.postMessage('uci');
      this.w.postMessage('setoption name Hash value 32');
      this.w.postMessage('isready');
      setTimeout(() => this._readyRes && this._readyRes(false), 15000);
    } catch (e) { this._ready = Promise.resolve(false); }
  }
  ready() { return this._ready; }
  _line(l) {
    if (l === 'readyok' && this._readyRes) { this.ok = true; this._readyRes(true); this._readyRes = null; return; }
    const j = this.cur; if (!j) return;
    if (l.startsWith('info') && l.includes(' pv ')) {
      const mpv = +(l.match(/ multipv (\d+)/) || [0, 1])[1];
      const depth = +(l.match(/ depth (\d+)/) || [0, 0])[1];
      const m = l.match(/ score (cp|mate) (-?\d+)/); if (!m) return;
      const pv = l.split(' pv ')[1].trim().split(' ');
      j.lines[mpv - 1] = { move: pv[0], pv, cp: m[1] === 'cp' ? +m[2] : null, mate: m[1] === 'mate' ? +m[2] : null, depth };
      j.onInfo && j.onInfo(j.lines);
    } else if (l.startsWith('bestmove')) {
      const best = l.split(' ')[1];
      this.cur = null; this.busy = false;
      j.res({ best: best === '(none)' ? null : best, lines: j.lines.filter(Boolean) });
      this._next();
    }
  }
  analyse(fen, o = {}) {
    return new Promise(res => { this.q.push({ fen, o, res, lines: [], onInfo: o.onInfo }); this._next(); });
  }
  cancelAll() {
    for (const j of this.q) j.res({ best: null, lines: [], cancelled: true });
    this.q = [];
    if (this.cur) this.w.postMessage('stop');
  }
  async _next() {
    if (this.busy || !this.q.length) return;
    this.busy = true;
    const ok = await this._ready;
    const j = this.q.shift();
    if (!ok) { this.busy = false; j.res({ best: null, lines: [] }); return this._next(); }
    this.cur = j;
    this.w.postMessage('setoption name MultiPV value ' + (j.o.multipv || 1));
    this.w.postMessage('setoption name Skill Level value ' + (j.o.skill ?? 20));
    this.w.postMessage('position fen ' + j.fen);
    this.w.postMessage(j.o.movetime ? 'go movetime ' + j.o.movetime : 'go depth ' + (j.o.depth || 12));
  }
}

// Win probability (0..1) for White from a centipawn score (Lichess model).
export function winPct(cp, mate) {
  if (mate != null) return mate > 0 ? 1 : 0;
  return 1 / (1 + Math.exp(-0.00368208 * cp));
}
// Convert a side-to-move score to White's perspective.
export function whiteScore(line, turn) {
  if (!line) return { cp: 0, mate: null };
  const s = turn === 'w' ? 1 : -1;
  return { cp: line.cp == null ? null : line.cp * s, mate: line.mate == null ? null : line.mate * s };
}
export function fmtScore(sc) {
  if (sc.mate != null) return Math.abs(sc.mate) < 1 ? 'Checkmate' : (sc.mate > 0 ? '#' : '#-') + Math.abs(sc.mate);
  const v = (sc.cp || 0) / 100; return (v > 0 ? '+' : '') + v.toFixed(1);
}
