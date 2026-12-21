// usage: node sfeval.js in.json out.json  ; in: [{fen, depth, multipv}]
global.self = global;
const fs = require('fs');
const jobs = JSON.parse(fs.readFileSync(process.argv[2]));
const out = []; let cur = null, lines = [];
global.postMessage = m => {
  m = String(m);
  if (m.startsWith('info') && m.includes(' pv ')) {
    const mpv = +(m.match(/ multipv (\d+)/) || [0, 1])[1];
    const s = m.match(/ score (cp|mate) (-?\d+)/);
    lines[mpv - 1] = { move: m.split(' pv ')[1].split(' ')[0], cp: s[1] == 'cp' ? +s[2] : null, mate: s[1] == 'mate' ? +s[2] : null };
  } else if (m.startsWith('bestmove')) { out.push({ fen: cur.fen, best: m.split(' ')[1], lines }); next(); }
};
require(require('path').join(__dirname, '..', 'site', 'js', 'stockfish.js'));
const send = c => global.onmessage({ data: c });
function next() {
  if (!jobs.length) { fs.writeFileSync(process.argv[3], JSON.stringify(out)); process.exit(0); }
  cur = jobs.shift(); lines = [];
  send('setoption name MultiPV value ' + (cur.multipv || 1));
  send('position fen ' + cur.fen); send('go depth ' + (cur.depth || 14));
}
setTimeout(() => { send('uci'); next(); }, 300);
