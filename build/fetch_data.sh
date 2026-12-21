#!/usr/bin/env bash
# Downloads the raw Lichess data used by build_data.py into ../data_raw (not committed).
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p data_raw
for f in a b c d e; do
  curl -sSfL -o "data_raw/$f.tsv" "https://raw.githubusercontent.com/lichess-org/chess-openings/master/$f.tsv"
done
# First ~400k rows of the Lichess puzzle database (the full file is about 250 MB compressed).
curl -sSL https://database.lichess.org/lichess_db_puzzle.csv.zst | python3 -c "
import sys, io, zstandard
t = io.TextIOWrapper(zstandard.ZstdDecompressor().stream_reader(sys.stdin.buffer), encoding='utf-8')
with open('data_raw/puzzles_sample.csv', 'w') as out:
    for i, line in enumerate(t):
        out.write(line)
        if i >= 400000: break
" || true
echo "Raw data ready in data_raw/"
