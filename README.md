# AI chess learning platform

A daily chess training app with an AI coach, built for improving from around 600 rating upward. It runs as a static web page (published as a claude.ai artifact).

## What it does

- **Today:** a five-task daily plan (lesson, 10 puzzles, opening review, a 10-minute game, a game review), daily XP goal, streaks with streak freezes, levels, badges and a personal daily puzzle.
- **Learning path:** 33 interactive lessons in 5 units (400 → 1700+). Units unlock by rating or by finishing the previous unit. "Coach lessons" build new lessons around your weakest pattern at your current rating.
- **Puzzles:** 9,118 puzzles from the Lichess database (rated 400–2800, 70+ themes), puzzle rating, theme accuracy, Puzzle Rush, a spaced-repetition deck of your own game mistakes, and a coordinates trainer.
- **Openings:** explorer over 3,865 named openings, a starter repertoire, and spaced-repetition line drills.
- **Play:** Stockfish bots from 400 to 2400, clocks, blunder alerts, hints, and full game review (accuracy, eval graph, key mistakes). Paste a chess.com PGN to review your online games.
- **AI coach:** Claude chat with your stats as context, plus "explain" buttons on puzzles, openings and mistakes. Engine lines are passed in so explanations stay grounded.

Progress is stored per user in the artifact database, with a localStorage backup.

## Layout

```
site/            the app (open site/index.html through any static server)
  index.html     shell + styles
  js/app.js      router, header, onboarding
  js/core.js     shared state, XP/streak/badges, puzzle + bot helpers
  js/store.js    persistence (claude db + localStorage)
  js/v-*.js      views: learn/today, puzzles, openings, play/review, coach/profile
  js/board.js    interactive board      js/engine.js  Stockfish worker wrapper
  js/coach.js    AI coach prompts       js/lessons.js generated curriculum
  js/chess.js    chess.js 0.13.4 (BSD)  js/stockfish.js Stockfish.js 10.0.2 (GPL)
  data/          puzzles.json, openings.json (generated)
build/
  lessons_src.py   curriculum source (edit lessons here)
  build_lessons.py validates every position/answer with python-chess + Stockfish, writes site/js/lessons.js
  build_data.py    builds site/data/*.json from the raw Lichess data
  fetch_data.sh    downloads the raw Lichess data into data_raw/ (not committed)
  sfeval.js        runs Stockfish under Node for validation
```

## Run locally

```bash
cd site && python3 -m http.server 8000
```

Then open http://localhost:8000. The AI coach and account sync only work inside claude.ai; locally the app falls back to built-in tips and browser storage.

## Rebuild data and lessons

```bash
pip install chess zstandard
build/fetch_data.sh
python3 build/build_data.py
python3 build/build_lessons.py
```

## Credits

Full license texts for the bundled libraries are in `licenses/`.

Puzzles and opening names: [Lichess open database](https://database.lichess.org/) (CC0). Engine: [Stockfish.js](https://github.com/niklasf/stockfish.js) (GPL). Rules: [chess.js](https://github.com/jhlywa/chess.js) (BSD-2). Pieces: cburnett (CC BY-SA 3.0).
