// Curriculum. Puzzle steps come from the Lichess puzzle database (CC0).
export const UNITS=[{"id": "u1", "title": "Foundations", "elo": 400, "blurb": "Stop giving pieces away, open sensibly, and finish games with the basic mates."}, {"id": "u2", "title": "Tactics toolkit", "elo": 800, "blurb": "The six tactical weapons that win most games below 1400."}, {"id": "u3", "title": "Thinking like a player", "elo": 1100, "blurb": "Converting advantages, sneaky tactics and the two endgames everyone must know."}, {"id": "u4", "title": "Strategy & attack", "elo": 1400, "blurb": "Outposts, king attacks, prophylaxis and real calculation."}, {"id": "u5", "title": "Advanced ideas", "elo": 1700, "blurb": "Zugzwang, sacrifices and the geometry of strong players."}];
export const LESSONS=[
{
"unit": "u1",
"id": "blunder-check",
"title": "The blunder check",
"summary": "The 5-second habit that is worth hundreds of rating points: Checks, Captures, Threats.",
"practice": [
"hangingPiece"
],
"steps": [
{
"k": "info",
"text": "At your level, games are rarely lost to deep strategy. They are lost to *pieces left hanging*, which means attacked and not defended. Strong players run a short checklist before every single move: *Checks, Captures, Threats* (CCT).",
"fen": "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4"
},
{
"k": "info",
"arrows": [
[
"f6",
"e4",
"r"
]
],
"marks": {
"e4": "r"
},
"text": "Step 1 is to look at your *opponent's* last move. What does it attack? Here Black's knight hits e4, and nothing defends that pawn. Before you start your own plan, deal with the threat with a move like *d3* or *Nc3*.",
"fen": "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4"
},
{
"k": "quiz",
"q": "White to move. Which move takes care of the threat to e4 AND develops a piece?",
"opts": [
"h3",
"Nc3",
"Qe2",
"a4"
],
"a": 1,
"why": "Nc3 defends e4 and brings a new piece into the game. Two jobs with one move.",
"fen": "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4"
},
{
"k": "puzzle",
"id": "1OKq2",
"fen": "b4r1k/6pp/3Q4/q4p2/1pB1P3/1P6/1P4PP/5RK1 b - - 0 24",
"moves": "a8e4 d6f8",
"rating": 508,
"theme": "hangingPiece",
"text": "Your opponent just left something hanging. Run CCT: what can you capture for free?"
},
{
"k": "puzzle",
"id": "19AbW",
"fen": "3r3k/ppp3pp/8/3p2Q1/8/1Bq3P1/P6K/4R3 b - - 0 28",
"moves": "c3e1 g5d8 e1e8 d8e8",
"rating": 601,
"theme": "hangingPiece",
"text": "Again: check every capture. Is the piece really free?"
},
{
"k": "quiz",
"q": "You found a great-looking attacking move. What do you do before you play it?",
"opts": [
"Play it quickly to save time",
"Check whether it leaves one of my pieces hanging",
"Look for a different plan"
],
"a": 1,
"why": "This is step 2 of the blunder check: after my move, what are my opponent’s checks, captures and threats? It takes five seconds and saves whole games.",
"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
},
{
"k": "puzzle",
"id": "0WoNx",
"fen": "5rk1/1pp2p2/1p1Pq1p1/7p/3P1Bb1/2P3Q1/rP3PPP/R3R1K1 w - - 0 19",
"moves": "a1a2 e6e1",
"rating": 731,
"theme": "hangingPiece",
"text": "Last one. Find the free material."
}
]
},
{
"unit": "u1",
"id": "piece-values",
"title": "What the pieces are worth",
"summary": "Count material and only make trades that win points.",
"practice": [
"hangingPiece"
],
"steps": [
{
"k": "info",
"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
"text": "A rough guide to value: *pawn 1, knight 3, bishop 3, rook 5, queen 9*. The king is priceless. Before any capture, add up what you give and what you get."
},
{
"k": "quiz",
"q": "You can trade your knight for your opponent’s rook. Is that good?",
"opts": [
"Yes, I gain about 2 points",
"No, knights are better than rooks",
"It is always equal"
],
"a": 0,
"why": "A rook (5) for a knight (3) is +2. This is called “winning the exchange”.",
"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
},
{
"k": "info",
"arrows": [
[
"f3",
"e5",
"g"
],
[
"d6",
"e5",
"r"
]
],
"text": "Count *attackers and defenders*. The e5 pawn is attacked once (by the knight) and defended once (by the d6 pawn). If White takes, Black takes back.",
"fen": "rnbqkbnr/ppp2ppp/3p4/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3"
},
{
"k": "quiz",
"q": "White to move. Should White play Nxe5?",
"opts": [
"Yes, it wins a pawn",
"No, after dxe5 White loses a knight (3) for a pawn (1)"
],
"a": 1,
"why": "Defended pawns are not free. You would give 3 points to get 1.",
"fen": "rnbqkbnr/ppp2ppp/3p4/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3"
},
{
"k": "move",
"fen": "7k/8/8/2r5/8/1N2B3/8/6K1 w - - 0 1",
"text": "White to move. Black’s rook is attacked twice. Take it.",
"line": [
"b3c5"
],
"accept": [
"e3c5"
],
"hint": "Nothing defends the black rook. A knight is worth 3, a rook 5.",
"done": "Free material. Black’s rook was attacked and undefended."
},
{
"k": "puzzle",
"id": "3thwR",
"fen": "1r2kn1Q/p3b3/4pB2/3p4/2pP3P/2q5/P3PPB1/R3K1R1 w Q - 0 28",
"moves": "e1f1 c3a1",
"rating": 849,
"theme": "hangingPiece",
"text": "Count the material. Win something."
}
]
},
{
"unit": "u1",
"id": "opening-principles",
"title": "Opening principles",
"summary": "Centre, develop, castle: the simple recipe for the first 10 moves.",
"practice": [
"opening"
],
"steps": [
{
"k": "info",
"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
"arrows": [
[
"e2",
"e4",
"g"
],
[
"d2",
"d4",
"g"
],
[
"g1",
"f3",
"b"
],
[
"b1",
"c3",
"b"
]
],
"text": "Three rules for the opening: 1) take the *centre* with pawns (e4, d4), 2) *develop* knights and bishops toward the centre, 3) *castle* to keep your king safe. Aim to castle within the first 10 moves."
},
{
"k": "quiz",
"q": "White to move. Which move follows the principles best?",
"opts": [
"Nf3",
"Qh5",
"h4",
"a3"
],
"a": 0,
"why": "Nf3 develops a piece, attacks e5 and gets ready to castle. Qh5 brings the queen out early, where it can be chased.",
"fen": "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2"
},
{
"k": "info",
"text": "Both sides have done it right: pawns in the centre, knights and bishops out, and White has castled. This calm position (the Italian Game) is a great one to learn.",
"fen": "r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQ1RK1 w kq - 0 6"
},
{
"k": "info",
"arrows": [
[
"f6",
"g4",
"b"
]
],
"text": "Why not bring the queen out early? It gets chased. Here Black develops a knight *with tempo* by attacking the queen, and White has to waste another move.",
"fen": "r1bqkb1r/pppp1p1p/2n2np1/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 2 5"
},
{
"k": "quiz",
"q": "Which of these is usually a mistake in the opening?",
"opts": [
"Castling early",
"Moving the same piece several times without a reason",
"Developing knights before bishops"
],
"a": 1,
"why": "Every move in the opening should bring a new piece into play. Moving one piece again and again gives your opponent free time.",
"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
},
{
"k": "puzzle",
"id": "0MOn7",
"fen": "rn1q1rk1/pp2bp1B/4pn1B/3p4/3P2Q1/7P/PPP2PP1/RN3RK1 b - - 2 15",
"moves": "g8h7 g4g7",
"rating": 683,
"theme": "opening",
"text": "Opening trap! Punish the mistake."
}
]
},
{
"unit": "u1",
"id": "scholars-mate",
"title": "Beating Scholar's Mate",
"summary": "Defend against the 4-move checkmate, then punish it.",
"practice": [
"mateIn1"
],
"steps": [
{
"k": "info",
"arrows": [
[
"h5",
"f7",
"r"
],
[
"c4",
"f7",
"r"
]
],
"marks": {
"f7": "r"
},
"text": "This is the Scholar’s Mate setup. The queen and bishop both aim at *f7*, which only the king defends. White threatens Qxf7 checkmate.",
"fen": "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3"
},
{
"k": "move",
"text": "Black to move. Stop the checkmate and keep your e5 pawn.",
"line": [
"g7g6"
],
"accept": [
"d8e7"
],
"hint": "Block the queen’s line to f7, or defend f7 again. Nf6?? loses to Qxf7#. And watch out, e5 is attacked too.",
"done": "Mate stopped. Next you can develop with tempo: ...Nf6 attacks the queen.",
"fen": "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3"
},
{
"k": "move",
"text": "Black forgot the threat. White to move: finish it.",
"line": [],
"mate": true,
"hint": "Which square do queen and bishop both attack?",
"done": "Scholar’s Mate. Now you know it, and you will never fall for it.",
"fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
"accept": [
"h5f7"
]
},
{
"k": "info",
"arrows": [
[
"f6",
"g4",
"b"
],
[
"c6",
"d4",
"b"
]
],
"text": "After the right defence, White’s queen is out too early and Black is developing quickly. Early queen attacks feel scary, but they usually backfire against good defence.",
"fen": "r1bqk2r/pppp1pbp/2n2np1/4p3/2B1P3/5Q2/PPPPNPPP/RNB1K2R w KQkq - 4 6"
},
{
"k": "puzzle",
"id": "2pzLN",
"fen": "5Q2/8/6pk/2p5/7P/7K/2q4b/8 b - - 9 78",
"moves": "h6h5 f8h8",
"rating": 681,
"theme": "mateIn1",
"text": "Find the checkmate in one move."
}
]
},
{
"unit": "u1",
"id": "back-rank",
"title": "The back-rank mate",
"summary": "When a king hides behind its own pawns, a single rook can finish it.",
"practice": [
"backRankMate"
],
"steps": [
{
"k": "info",
"fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1",
"arrows": [
[
"a1",
"a8",
"g"
]
],
"marks": {
"f7": "r",
"g7": "r",
"h7": "r"
},
"text": "Black’s king is trapped by its own pawns on f7, g7 and h7. A rook or queen on the back rank gives checkmate."
},
{
"k": "move",
"fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1",
"text": "White to move. Checkmate in one.",
"line": [],
"mate": true,
"done": "Back-rank mate!",
"accept": [
"a1a8"
]
},
{
"k": "info",
"fen": "6k1/5pp1/7p/8/8/7P/5PP1/R5K1 w - - 0 1",
"arrows": [
[
"h7",
"h6",
"g"
],
[
"h2",
"h3",
"g"
]
],
"text": "The cure is *luft*, German for “air”. A quiet pawn move like h3 (or ...h6) gives the king an escape square. When the queens and rooks are still on the board, make luft at a calm moment."
},
{
"k": "move",
"fen": "2r3k1/1Q3ppp/8/8/8/8/5PPP/6K1 b - - 0 1",
"text": "Black to move. White grabbed a pawn with the queen and forgot about the back rank.",
"line": [],
"mate": true,
"done": "Rc1#. White’s queen is too far away to help.",
"accept": [
"c8c1"
]
},
{
"k": "puzzle",
"id": "2EQ5c",
"fen": "3r2k1/pp2bppp/8/2p1Q1q1/2N5/2P2P2/PP4PP/4R1K1 b - - 2 19",
"moves": "e7f6 e5e8 d8e8 e1e8",
"rating": 557,
"theme": "backRankMate",
"text": "Spot the back-rank weakness."
},
{
"k": "puzzle",
"id": "1HCQ0",
"fen": "5q1k/p5pp/8/5Q2/3RP3/7P/P3r1r1/R2K4 b - - 7 26",
"moves": "f8f5 d4d8 f5f8 d8f8",
"rating": 650,
"theme": "backRankMate",
"text": "One more back-rank idea."
}
]
},
{
"unit": "u1",
"id": "mate-in-one",
"title": "Seeing checkmate",
"summary": "Check every check. That is how you find mate in one.",
"practice": [
"mateIn1"
],
"steps": [
{
"k": "info",
"fen": "6k1/5ppp/8/8/8/8/8/3QK3 w - - 0 1",
"text": "To find checkmate, list *every check* you have, then ask: can the king move, can the check be blocked, can the checking piece be captured? If the answer is no three times, it is mate."
},
{
"k": "move",
"fen": "6k1/5ppp/8/8/8/8/8/3QK3 w - - 0 1",
"text": "White to move. Checkmate in one.",
"line": [],
"mate": true,
"done": "Qd8#: the same back-rank pattern, this time with a queen.",
"accept": [
"d1d8"
]
},
{
"k": "puzzle",
"id": "2u4mI",
"fen": "r5rk/pb1n1p2/1p2pP1p/2pq1N2/8/2PB3Q/P1P2PPP/R4RK1 b - - 4 17",
"moves": "e6f5 h3h6",
"rating": 642,
"theme": "mateIn1",
"text": "Mate in one."
},
{
"k": "puzzle",
"id": "2d4jT",
"fen": "3Q4/ppp2pkp/6p1/8/2P1q3/1P6/P5PP/6K1 w - - 2 27",
"moves": "d8c7 e4e1",
"rating": 767,
"theme": "mateIn1",
"text": "Mate in one."
},
{
"k": "puzzle",
"id": "3rs8F",
"fen": "r3k2r/pb1p1ppp/1p2p1q1/7n/2P5/8/P2NBPPP/R2Q1RK1 w kq - 2 18",
"moves": "e2h5 g6g2",
"rating": 794,
"theme": "mateIn1",
"text": "Mate in one. Check every check!"
}
]
},
{
"unit": "u1",
"id": "kqk",
"title": "Checkmate with king and queen",
"summary": "The box method: mate a lone king every time, without stalemate.",
"practice": [
"mateIn1"
],
"steps": [
{
"k": "info",
"fen": "8/8/8/4k3/8/8/8/3QK3 w - - 0 1",
"text": "With queen and king against a lone king you must win. Use the *box method*: place the queen a knight’s jump from the enemy king to shrink its box, then walk your own king up to help."
},
{
"k": "info",
"fen": "8/8/8/4k3/8/2Q5/8/4K3 b - - 0 1",
"arrows": [
[
"c3",
"c8",
"b"
],
[
"c3",
"h8",
"b"
]
],
"text": "After Qc3 the king is locked into the area above and to the right of the queen. Each time it steps back, shrink the box again, staying a knight’s jump away."
},
{
"k": "info",
"fen": "k7/2Q5/1K6/8/8/8/8/8 b - - 0 1",
"marks": {
"a8": "r"
},
"text": "*Danger: stalemate.* Black is not in check but has no legal move, so the game is a *draw*. When the king has only two squares left, stop squeezing and bring your king in."
},
{
"k": "drill",
"fen": "8/8/8/4k3/8/8/8/3QK3 w - - 0 1",
"goal": "mate",
"max": 20,
"text": "Your turn. Checkmate the engine within 20 moves, and no stalemate!"
}
]
},
{
"unit": "u1",
"id": "rook-mates",
"title": "Checkmate with rooks",
"summary": "The ladder mate with two rooks, then king and one rook.",
"practice": [
"mateIn2"
],
"steps": [
{
"k": "info",
"fen": "8/8/8/4k3/8/8/R7/1R2K3 w - - 0 1",
"arrows": [
[
"a2",
"a8",
"b"
],
[
"b1",
"b8",
"b"
]
],
"text": "*Ladder mate:* the two rooks take turns cutting off one rank at a time, climbing like a ladder. If the king attacks a rook, move it far away along the same rank."
},
{
"k": "drill",
"fen": "8/8/3k4/8/8/8/8/R3K2R w - - 0 1",
"goal": "mate",
"max": 12,
"text": "Ladder-mate the engine within 12 moves."
},
{
"k": "info",
"fen": "4k3/8/4K3/8/8/8/8/7R w - - 0 1",
"arrows": [
[
"h1",
"h8",
"g"
]
],
"text": "With king and one rook, push the enemy king to the edge with your rook while your king follows. When the *kings face each other* (opposition), the rook check is mate."
},
{
"k": "move",
"fen": "4k3/8/4K3/8/8/8/8/7R w - - 0 1",
"text": "Kings face each other. Deliver mate.",
"line": [],
"mate": true,
"done": "Rh8#. The white king covers d7, e7 and f7.",
"accept": [
"h1h8"
]
},
{
"k": "drill",
"fen": "8/8/8/3k4/8/8/8/4K2R w - - 0 1",
"goal": "mate",
"max": 30,
"text": "King and rook vs king. Mate within 30 moves."
}
]
},
{
"unit": "u2",
"id": "forks",
"title": "Forks",
"summary": "One piece attacks two targets at once. Knights are the kings of forks.",
"practice": [
"fork"
],
"steps": [
{
"k": "info",
"fen": "r3k3/7p/8/3N4/8/8/P7/4K3 w - - 0 1",
"arrows": [
[
"d5",
"c7",
"g"
],
[
"c7",
"e8",
"r"
],
[
"c7",
"a8",
"r"
]
],
"text": "A *fork* attacks two things at once. The opponent can only save one. Knights are perfect forkers because they jump and their attacks are hard to see."
},
{
"k": "move",
"fen": "r3k3/7p/8/3N4/8/8/P7/4K3 w - - 0 1",
"text": "White to move. Win the rook.",
"line": [
"d5c7",
"e8d7",
"c7a8"
],
"done": "Check plus attack equals a fork. The king must move and the rook falls.",
"accept": []
},
{
"k": "move",
"fen": "7k/8/8/2n1b3/8/2PP4/8/4K3 w - - 0 1",
"text": "Even pawns can fork. White to move.",
"line": [
"d3d4"
],
"done": "The pawn attacks both pieces, and c3 protects it. One of them falls.",
"accept": []
},
{
"k": "puzzle",
"id": "1Foa4",
"fen": "r5k1/pp2qr1p/7B/2p2b1N/1nP2P2/1P3Q1P/5PP1/1K1RR3 w - - 1 25",
"moves": "b1a1 b4c2 a1a2 c2e1",
"rating": 869,
"theme": "fork",
"text": "Find the fork."
},
{
"k": "puzzle",
"id": "1L4JG",
"fen": "r2qr1k1/ppp2ppp/5b2/3Pp3/2P1Pn2/P4N2/1BQ2PPP/R4RK1 w - - 5 18",
"moves": "c2c1 f4e2 g1h1 e2c1",
"rating": 777,
"theme": "fork",
"text": "Find the fork."
},
{
"k": "puzzle",
"id": "2UmaI",
"fen": "4r1k1/p4pp1/Pp1q4/3p3p/3P1n2/1Q2N2P/1P3PP1/R5K1 w - - 0 26",
"moves": "a1c1 f4e2 g1h1 e2c1",
"rating": 830,
"theme": "fork",
"text": "Find the fork."
}
]
},
{
"unit": "u2",
"id": "pins",
"title": "Pins",
"summary": "Freeze a piece in front of something more valuable.",
"practice": [
"pin"
],
"steps": [
{
"k": "info",
"arrows": [
[
"b5",
"e8",
"r"
]
],
"marks": {
"c6": "y"
},
"text": "In an *absolute pin* the piece behind is the king, so the pinned piece *cannot legally move*. Black blocked the check with the knight, and now that knight is frozen on c6.",
"fen": "r1bqkbnr/ppp2ppp/2np4/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 4"
},
{
"k": "info",
"arrows": [
[
"g5",
"d8",
"r"
]
],
"marks": {
"f6": "y"
},
"text": "A *relative pin*: the f6 knight can move, but then the queen on d8 falls. Pinned pieces are great targets. Attack them again, ideally with a pawn.",
"fen": "rnbqkb1r/ppp2ppp/4pn2/3p2B1/2PP4/2N5/PP2PPPP/R2QKBNR b KQkq - 3 4"
},
{
"k": "move",
"fen": "4k3/8/2n5/1B6/3P4/8/8/6K1 w - - 0 1",
"text": "The c6 knight is pinned to the king. Attack it with something cheap. It cannot run away.",
"line": [
"d4d5"
],
"hint": "Which pawn can attack c6?",
"done": "The pinned knight is attacked by a pawn and cannot move. It falls next move.",
"accept": []
},
{
"k": "puzzle",
"id": "0KkDC",
"fen": "2q2r1k/pp3p1p/5Pp1/2n1P3/5Q2/8/PPP4P/2K2R1R w - - 0 24",
"moves": "h2h4 c5d3 c1b1 d3f4",
"rating": 869,
"theme": "pin",
"text": "Use the pin."
},
{
"k": "puzzle",
"id": "0IXiN",
"fen": "8/6R1/2R5/5p2/P2npk2/7P/5rPK/8 w - - 1 40",
"moves": "c6f6 d4f3 h2h1 f2f1",
"rating": 920,
"theme": "pin",
"text": "Use the pin."
}
]
},
{
"unit": "u2",
"id": "skewers",
"title": "Skewers",
"summary": "A pin in reverse: attack the big piece, win the one behind it.",
"practice": [
"skewer"
],
"steps": [
{
"k": "info",
"fen": "4q3/8/8/4k3/8/8/8/K6R w - - 0 1",
"arrows": [
[
"h1",
"e1",
"g"
],
[
"e1",
"e8",
"r"
]
],
"text": "In a *skewer* the more valuable piece is in front. When it moves out of the attack, you capture the piece behind it."
},
{
"k": "move",
"fen": "4q3/8/8/4k3/8/8/8/K6R w - - 0 1",
"text": "White to move. Skewer the king and queen.",
"line": [
"h1e1",
"e5d4",
"e1e8"
],
"done": "The king had to step aside, and the queen behind it fell.",
"accept": []
},
{
"k": "puzzle",
"id": "1EJBy",
"fen": "8/8/5N1p/5p2/8/4rk2/R7/4K3 w - - 1 45",
"moves": "e1d2 e3e2 d2d3 e2a2",
"rating": 774,
"theme": "skewer",
"text": "Find the skewer."
},
{
"k": "puzzle",
"id": "2Daqg",
"fen": "3q4/6p1/3P4/3k4/1P3p1P/PKR4P/5P2/8 b - - 17 79",
"moves": "d5d6 c3d3 d6e7 d3d8",
"rating": 832,
"theme": "skewer",
"text": "Find the skewer."
}
]
},
{
"unit": "u2",
"id": "discovered",
"title": "Discovered attacks",
"summary": "Move one piece to unleash another. Two threats in one move.",
"practice": [
"discoveredAttack"
],
"steps": [
{
"k": "info",
"fen": "4k3/8/8/8/4N3/2q5/8/4R1K1 w - - 0 1",
"arrows": [
[
"e1",
"e8",
"r"
]
],
"marks": {
"e4": "y"
},
"text": "The knight on e4 stands between White’s rook and Black’s king. When the knight moves, the rook gives a *discovered check*, and the knight is free to grab anything."
},
{
"k": "move",
"fen": "4k3/8/8/8/4N3/2q5/8/4R1K1 w - - 0 1",
"text": "White to move. Win the queen with a discovered check.",
"line": [
"e4c3"
],
"done": "Discovered check: Black has to answer the rook check, and the queen is already gone.",
"accept": []
},
{
"k": "puzzle",
"id": "27mbc",
"fen": "r1bq1rk1/ppp2ppp/2pb4/8/8/3Q1N2/P4PPP/RNB2RK1 w - - 0 15",
"moves": "c1b2 d6h2 f3h2 d8d3",
"rating": 733,
"theme": "discoveredAttack",
"text": "Unleash a discovered attack."
},
{
"k": "puzzle",
"id": "3qNkI",
"fen": "r5k1/1br1qp1p/p1n3p1/1pNp4/1P1P4/P4B2/5PPP/2RQ1RK1 b - - 2 21",
"moves": "a8d8 c5b7 c7b7 c1c6",
"rating": 1219,
"theme": "discoveredAttack",
"text": "Unleash a discovered attack."
}
]
},
{
"unit": "u2",
"id": "double-check",
"title": "Double check",
"summary": "The most forcing move in chess: the king must move.",
"practice": [
"doubleCheck",
"discoveredCheck"
],
"steps": [
{
"k": "info",
"fen": "4k3/8/8/8/4N3/8/8/4R1K1 w - - 0 1",
"text": "If the moving piece *also* gives check, it is a *double check*. You cannot block two checks or capture two pieces, so the king must move. That makes double checks deadly, even when the checking pieces are hanging."
},
{
"k": "quiz",
"fen": "4k3/8/8/8/4N3/8/8/4R1K1 w - - 0 1",
"q": "Which knight move gives double check?",
"opts": [
"Nc5",
"Nd6",
"Ng3",
"Nf2"
],
"a": 1,
"why": "Nd6+ checks with the knight AND uncovers the rook on the e-file."
},
{
"k": "puzzle",
"id": "1vdkY",
"fen": "8/p2R4/2p2p2/3k1r2/2n1N1p1/6P1/Pr3PK1/4R3 b - - 5 35",
"moves": "d5e6 e4c5",
"rating": 1144,
"theme": "doubleCheck",
"text": "Find the double check."
},
{
"k": "puzzle",
"id": "1QgQt",
"fen": "2r1kb1r/ppBn1ppp/4N3/3q4/8/8/PPP2PPP/R2QR1K1 b k - 0 14",
"moves": "d5d1 e6g7",
"rating": 1438,
"theme": "doubleCheck",
"text": "Find the double check."
}
]
},
{
"unit": "u2",
"id": "remove-defender",
"title": "Removing the defender",
"summary": "If one piece guards everything, take it away.",
"practice": [
"capturingDefender",
"deflection"
],
"steps": [
{
"k": "info",
"fen": "r2q1rk1/ppp2ppp/5n2/6B1/7Q/3B4/PPP2PPP/R4RK1 w - - 0 1",
"arrows": [
[
"d3",
"h7",
"r"
],
[
"h4",
"h7",
"r"
]
],
"marks": {
"f6": "y"
},
"text": "Look at what each enemy piece is *protecting*. Here the f6 knight is the only thing stopping Qxh7 mate. If one defender holds everything together, capture it, chase it or distract it."
},
{
"k": "move",
"fen": "r2q1rk1/ppp2ppp/5n2/6B1/7Q/3B4/PPP2PPP/R4RK1 w - - 0 1",
"text": "White to move. Remove the defender of h7.",
"line": [
"g5f6"
],
"hint": "Which black piece guards h7?",
"done": "The knight is gone. If Black recaptures, Qxh7 is checkmate.",
"accept": []
},
{
"k": "puzzle",
"id": "3H4ew",
"fen": "2r2rk1/3q1ppp/R1nbp3/1Q1p4/8/1P2B3/1PP2PPP/R5K1 b - - 8 20",
"moves": "c6e5 b5d7 e5d7 a6d6",
"rating": 969,
"theme": "capturingDefender",
"text": "Which piece is doing all the defending? Remove it."
},
{
"k": "puzzle",
"id": "0GKJF",
"fen": "2brr1k1/1p2bp1p/pq2p1p1/3pP1B1/4n3/2PB1Q1R/PP1N1PPP/1R4K1 w - - 1 18",
"moves": "d2e4 d5e4 d3e4 e7g5",
"rating": 1387,
"theme": "capturingDefender",
"text": "Remove the defender."
},
{
"k": "puzzle",
"id": "3Wf7z",
"fen": "R5k1/5ppp/1rNp2n1/3P4/4P3/1p3P2/6PP/6K1 b - - 1 29",
"moves": "g6f8 c6e7 g8h8 a8f8",
"rating": 855,
"theme": "deflection",
"text": "Drag the defender away."
}
]
},
{
"unit": "u2",
"id": "mating-patterns",
"title": "Famous mating patterns",
"summary": "Smothered, Anastasia, Arabian: patterns you will see again and again.",
"practice": [
"mateIn2",
"smotheredMate"
],
"steps": [
{
"k": "info",
"fen": "6rk/6pp/7N/8/8/8/8/6K1 b - - 0 1",
"arrows": [
[
"h6",
"f7",
"g"
]
],
"text": "*Smothered mate:* the king is boxed in by its own pieces and a lone knight delivers mate. Classic finish: Nf7#."
},
{
"k": "puzzle",
"id": "1GnSC",
"fen": "r1b2rk1/pp4pp/2pbp3/3pNp1q/3PnP2/3BPN2/PPP1Q1PP/R5RK w - - 7 15",
"moves": "a1f1 e4g3",
"rating": 1078,
"theme": "smotheredMate",
"text": "Smother the king."
},
{
"k": "puzzle",
"id": "0EKCS",
"fen": "5R2/8/4N1pk/p6p/1p5r/1B6/P3r1P1/6K1 b - - 5 44",
"moves": "a5a4 f8h8",
"rating": 861,
"theme": "anastasiaMate",
"text": "Knight and rook (or queen) team up on the edge."
},
{
"k": "puzzle",
"id": "3a0LL",
"fen": "3r2Rk/p4p1p/1p2pN1b/2p1Pn1p/5P2/8/PPP5/1K4R1 b - - 3 33",
"moves": "d8g8 g1g8",
"rating": 838,
"theme": "arabianMate",
"text": "Rook and knight in the corner."
},
{
"k": "puzzle",
"id": "22Q5m",
"fen": "r1b2k1r/pp3Ppp/2pb1n2/4N3/2B5/4B3/PpP3PP/1R2R1K1 b - - 4 18",
"moves": "d6e5 e3c5 e5d6 c5d6",
"rating": 832,
"theme": "mateIn2",
"text": "Mate in two."
}
]
},
{
"unit": "u2",
"id": "pawn-endgames",
"title": "King and pawn endgames",
"summary": "Opposition and the rule of the square.",
"practice": [
"pawnEndgame"
],
"steps": [
{
"k": "info",
"fen": "8/8/8/2k5/5P2/8/8/K7 b - - 0 1",
"arrows": [
[
"f4",
"f8",
"b"
],
[
"f4",
"b4",
"b"
]
],
"text": "*Rule of the square:* draw a square from the pawn to its promotion rank. If the defending king can step inside it, it catches the pawn. Here the square is b4–f4–f8–b8, and the black king on c5 is already inside."
},
{
"k": "quiz",
"fen": "8/8/8/2k5/5P2/8/8/K7 b - - 0 1",
"q": "Black to move. Can the black king catch the pawn?",
"opts": [
"Yes",
"No"
],
"a": 0,
"why": "Kd5/Kd6 heads for the pawn and arrives in time."
},
{
"k": "info",
"fen": "8/8/4k3/8/4K3/8/4P3/8 w - - 0 1",
"arrows": [
[
"e4",
"e6",
"y"
]
],
"text": "*Opposition:* kings facing each other with one square between them. The side NOT to move “has the opposition”. Here White can spend a spare pawn move (e3) to hand the move to Black, who then has to give way."
},
{
"k": "drill",
"fen": "8/8/4k3/8/4K3/8/4P3/8 w - - 0 1",
"goal": "promote",
"max": 25,
"text": "Win this: make a queen without letting Black draw."
},
{
"k": "puzzle",
"id": "3hqfz",
"fen": "8/8/8/8/6K1/5p2/5P2/4k3 w - - 1 72",
"moves": "g4g3 e1e2 g3f4 e2f2",
"rating": 989,
"theme": "pawnEndgame",
"text": "Pawn endgame: find the winning idea."
}
]
},
{
"unit": "u3",
"id": "converting",
"title": "Converting a winning position",
"summary": "Trade pieces when ahead, keep it simple, and stay alert.",
"practice": [
"crushing",
"advantage"
],
"steps": [
{
"k": "info",
"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
"text": "When you are ahead in material: 1) *trade pieces, not pawns*, 2) keep your king safe and remove counterplay, 3) push passed pawns. Every trade makes your extra material count for more."
},
{
"k": "quiz",
"q": "You are a rook up. Your opponent offers a queen trade. Usually you should…",
"opts": [
"Accept: fewer pieces means less counterplay",
"Avoid it: keep the queens for attack"
],
"a": 0,
"why": "Without queens, your opponent has almost no tricks left and your extra rook decides.",
"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
},
{
"k": "puzzle",
"id": "36s38",
"fen": "8/4k3/R4p2/3P1K2/8/p2rP1P1/5P1P/8 w - - 5 43",
"moves": "a6f6 d3d5 f5e4 e7f6",
"rating": 1107,
"theme": "crushing",
"text": "Win decisive material."
},
{
"k": "puzzle",
"id": "1dddP",
"fen": "6k1/1Q2p1bp/p1r1p1p1/4q3/6B1/6NP/6PK/8 b - - 0 32",
"moves": "e5c7 g4e6 c6e6 b7c7",
"rating": 1342,
"theme": "advantage",
"text": "Find the move that keeps your advantage."
}
]
},
{
"unit": "u3",
"id": "deflection-attraction",
"title": "Deflection and decoy",
"summary": "Force enemy pieces onto bad squares, or off good ones.",
"practice": [
"deflection",
"attraction"
],
"steps": [
{
"k": "info",
"fen": "6k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1",
"text": "*Deflection* forces a defender away from its duty. *Attraction* (or decoy) forces a piece, often the king, onto a square where a tactic works. Both usually start with a sacrifice."
},
{
"k": "puzzle",
"id": "2Mc4A",
"fen": "8/PR6/5rkp/2p5/8/6P1/7K/8 b - - 0 53",
"moves": "f6a6 b7b6 a6b6 a7a8q",
"rating": 1011,
"theme": "deflection",
"text": "Deflect the defender."
},
{
"k": "puzzle",
"id": "2y1d9",
"fen": "r2kq1Q1/p7/1p4n1/2p5/4PP2/6P1/2PR3P/4K3 b - - 2 30",
"moves": "d8e7 g8g7 e8f7 d2d7 e7d7 g7f7",
"rating": 1380,
"theme": "attraction",
"text": "Lure a piece onto a fatal square."
},
{
"k": "puzzle",
"id": "0guSM",
"fen": "5rk1/p1p3p1/8/3p2q1/1B1Qp3/1P2P2p/P4Pr1/2R2R1K w - - 2 28",
"moves": "b4f8 g2h2 h1h2 g5g2",
"rating": 1445,
"theme": "attraction",
"text": "Lure a piece onto a fatal square."
}
]
},
{
"unit": "u3",
"id": "intermezzo",
"title": "The in-between move",
"summary": "Before recapturing, look for a stronger move first.",
"practice": [
"intermezzo"
],
"steps": [
{
"k": "info",
"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
"text": "A *zwischenzug* (in-between move) is a forcing move, usually a check or a big threat, played *instead of* the obvious recapture. Before every “automatic” move, ask: is there something even stronger?"
},
{
"k": "puzzle",
"id": "1BADx",
"fen": "8/p5bk/1p5p/2p2bp1/2P1p3/1PB2N1P/P3KPP1/8 w - - 0 31",
"moves": "c3g7 e4f3 e2f3 h7g7",
"rating": 1382,
"theme": "intermezzo",
"text": "Don’t recapture yet!"
},
{
"k": "puzzle",
"id": "3wLMM",
"fen": "q6r/8/3p2k1/2pPpb2/2P2pp1/1pBP1P2/1P3KP1/3Q3R w - - 0 41",
"moves": "h1h8 g4g3 f2e1 a8h8",
"rating": 1448,
"theme": "intermezzo",
"text": "Find the in-between move."
}
]
},
{
"unit": "u3",
"id": "trapped-pieces",
"title": "Trapping pieces",
"summary": "Pieces with no safe squares can be hunted down.",
"practice": [
"trappedPiece"
],
"steps": [
{
"k": "info",
"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
"text": "A piece with *no safe squares* can be hunted down, even in the middle of the board. Pieces on the edge (a knight on a- or h-file, a bishop that grabbed a pawn on a7 or h7, a queen deep in enemy territory) are the usual victims. Before grabbing, check the escape route."
},
{
"k": "puzzle",
"id": "3Y3JZ",
"fen": "r2q2k1/1b3rpp/p1pBpp2/2Pp4/2p3Q1/2P1P3/PP3PPP/R4RK1 w - - 2 17",
"moves": "g4e6 b7c8 e6f7 g8f7",
"rating": 1293,
"theme": "trappedPiece",
"text": "Trap a piece."
},
{
"k": "puzzle",
"id": "0poKu",
"fen": "1r1r4/1b3pkp/p2p2p1/2nNqp2/1PPn4/5B2/P5PP/2RQNR1K b - - 0 25",
"moves": "c5e6 e1d3 d4f3 d3e5",
"rating": 1501,
"theme": "trappedPiece",
"text": "Trap a piece."
}
]
},
{
"unit": "u3",
"id": "active-rooks",
"title": "Active rooks",
"summary": "Open files and the seventh rank.",
"practice": [
"rookEndgame"
],
"steps": [
{
"k": "info",
"fen": "2r3k1/pp3ppp/8/8/8/7P/PP3PP1/3R2K1 w - - 0 1",
"arrows": [
[
"d1",
"d7",
"g"
]
],
"text": "Rooks love *open files* (no pawns) and the *seventh rank*, where they attack pawns and trap the king. Here Rd7 attacks b7 and f7 at once, and h3 already gave White’s king some air."
},
{
"k": "move",
"fen": "2r3k1/pp3ppp/8/8/8/7P/PP3PP1/3R2K1 w - - 0 1",
"text": "White to move. Activate the rook.",
"line": [
"d1d7"
],
"done": "A rook on the seventh rank: Black has to defend passively.",
"accept": []
},
{
"k": "puzzle",
"id": "3bZa2",
"fen": "8/8/2r4p/3k4/5RPK/8/8/8 b - - 2 49",
"moves": "d5d6 f4f6 d6c5 f6c6 c5c6 h4h5",
"rating": 1127,
"theme": "rookEndgame",
"text": "Rook endgame: find the best move."
}
]
},
{
"unit": "u3",
"id": "lucena",
"title": "The Lucena position",
"summary": "The most important winning rook endgame: build a bridge.",
"practice": [
"rookEndgame"
],
"steps": [
{
"k": "info",
"fen": "1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1",
"text": "White’s king is stuck in front of its pawn. The winning plan is to *build a bridge*: check the king away, bring the rook to the 4th rank, then walk the king out and block the checks with the rook."
},
{
"k": "move",
"fen": "1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1",
"text": "Step 1: drive the black king further away with a check.",
"line": [
"c1d1",
"d8e7",
"d1d4"
],
"done": "Rook on the 4th rank: the bridge is ready. Now the king walks out and the rook blocks the checks.",
"accept": []
},
{
"k": "drill",
"fen": "1K6/1P2k3/8/8/3R4/8/r7/8 w - - 0 1",
"goal": "promote",
"max": 15,
"text": "Finish it: promote the pawn."
}
]
},
{
"unit": "u3",
"id": "philidor",
"title": "The Philidor defence",
"summary": "How to draw a rook endgame a pawn down: the third-rank defence.",
"practice": [
"rookEndgame"
],
"steps": [
{
"k": "info",
"fen": "4k3/8/r7/3KP3/8/8/8/7R w - - 0 1",
"arrows": [
[
"a6",
"h6",
"b"
]
],
"text": "The defender keeps the rook on the *third rank* (the 6th for Black) so the white king cannot come forward. As soon as the pawn advances to the 6th, the rook drops back and checks from behind."
},
{
"k": "quiz",
"fen": "4k3/8/r7/3KP3/8/8/8/7R w - - 0 1",
"q": "If White plays e6, what should Black do?",
"opts": [
"Keep the rook on the 6th rank",
"Drop the rook back to check from far away (…Ra1)"
],
"a": 1,
"why": "Once the pawn is on e6, the white king has no shelter from checks from behind."
},
{
"k": "drill",
"fen": "4k3/8/r7/3KP3/8/8/8/7R b - - 0 1",
"goal": "hold",
"max": 15,
"side": "b",
"text": "You are Black. Hold the draw for 15 moves."
}
]
},
{
"unit": "u3",
"id": "pawn-structure",
"title": "Pawn structure",
"summary": "Isolated, doubled and passed pawns, and why they matter.",
"practice": [
"advancedPawn",
"promotion"
],
"steps": [
{
"k": "info",
"fen": "6k1/pp3ppp/8/3p4/8/2P5/P1P2PPP/6K1 w - - 0 1",
"marks": {
"d5": "y",
"c2": "r",
"c3": "r"
},
"text": "An *isolated pawn* (d5) has no friendly pawns on the files beside it, so only pieces can defend it. *Doubled pawns* (c2, c3) cannot protect each other. Both are long-term weaknesses to aim at."
},
{
"k": "info",
"fen": "6k1/5ppp/8/1P6/8/8/5PPP/6K1 w - - 0 1",
"marks": {
"b5": "g"
},
"text": "A *passed pawn* has no enemy pawns in front of it or on the files beside it. “Passed pawns must be pushed.” In endgames they are often worth more than a piece."
},
{
"k": "quiz",
"fen": "6k1/5ppp/8/1P6/8/8/5PPP/6K1 w - - 0 1",
"q": "White to move. Who is better?",
"opts": [
"White: the passed b-pawn runs to b8",
"Equal"
],
"a": 0,
"why": "The black king is too far away. b6-b7-b8 queens."
},
{
"k": "puzzle",
"id": "0a2i3",
"fen": "3R4/7P/3r2p1/5bk1/p3p3/K7/8/8 b - - 2 57",
"moves": "d6d3 d8d3 e4d3 h7h8q",
"rating": 1411,
"theme": "advancedPawn",
"text": "Use the advanced pawn."
},
{
"k": "puzzle",
"id": "2qSzP",
"fen": "8/P5k1/1Q3npp/4p3/q7/7P/6P1/6K1 b - - 2 40",
"moves": "g6g5 b6b7 g7g6 a7a8q",
"rating": 1228,
"theme": "promotion",
"text": "Promote!"
}
]
},
{
"unit": "u4",
"id": "outposts",
"title": "Outposts and bad bishops",
"summary": "Plant a knight where no pawn can kick it.",
"practice": [
"quietMove"
],
"steps": [
{
"k": "info",
"fen": "r4rk1/pp3ppp/3p4/3Np3/4P3/8/PPP2PPP/R4RK1 w - - 0 1",
"marks": {
"d5": "g"
},
"text": "d5 is an *outpost*: protected by a pawn, and no black pawn can ever attack it. A knight there dominates the board."
},
{
"k": "info",
"fen": "6k1/pp1b1ppp/3p4/3Pp3/4P3/8/PP3PPP/4B1K1 w - - 0 1",
"marks": {
"d7": "r"
},
"text": "A *bad bishop* is blocked by its own pawns on its colour. Black’s d7 bishop is stuck behind d6 and e5. Put your pawns on the *opposite* colour to your bishop."
},
{
"k": "quiz",
"q": "Your only bishop is light-squared. Where should your centre pawns usually go?",
"opts": [
"Light squares",
"Dark squares"
],
"a": 1,
"why": "Pawns on dark squares leave the light diagonals open for your bishop.",
"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
},
{
"k": "puzzle",
"id": "0hq07",
"fen": "5r2/7p/6p1/2k1P3/1p6/2p1RP1P/1KP2P2/8 w - - 0 31",
"moves": "b2b3 f8a8 e3c3 b4c3",
"rating": 1547,
"theme": "quietMove",
"text": "Find the strong quiet move."
}
]
},
{
"unit": "u4",
"id": "greek-gift",
"title": "The Greek gift sacrifice",
"summary": "Bxh7+: the classic attack on the castled king.",
"practice": [
"kingsideAttack",
"exposedKing"
],
"steps": [
{
"k": "info",
"fen": "r1bq1rk1/ppb2ppp/2n5/4p3/8/1R1B1N2/P1PB1PPP/3Q1RK1 w - - 6 14",
"arrows": [
[
"d3",
"h7",
"r"
],
[
"f3",
"g5",
"b"
],
[
"d1",
"h5",
"b"
]
],
"text": "The recipe: bishop on d3, knight that can reach g5, queen that can reach h5, and *no black knight on f6* to defend h7. All four are true here. Then Bxh7+! Kxh7, Ng5+ and Qh5 crash through."
},
{
"k": "move",
"fen": "r1bq1rk1/ppb2ppp/2n5/4p3/8/1R1B1N2/P1PB1PPP/3Q1RK1 w - - 6 14",
"text": "White to move. Sacrifice!",
"line": [
"d3h7",
"g8h7",
"f3g5"
],
"hint": "Check every check. Which one rips open the king?",
"done": "Bishop takes h7 with check, the knight jumps in with check, and next Qh5 joins. The black king is exposed and White wins material back with interest.",
"accept": []
},
{
"k": "puzzle",
"id": "1B8o7",
"fen": "r1b2r1k/pp1np1b1/1qnp2pQ/4P1N1/2B2P2/2N5/PPP3P1/R1B1K2R b KQ - 0 15",
"moves": "g7h6 h1h6 h8g7 h6h7",
"rating": 1301,
"theme": "kingsideAttack",
"text": "Attack the king."
},
{
"k": "puzzle",
"id": "3co3N",
"fen": "4rnrk/1b3ppp/pp4q1/4pR1R/6PQ/3B4/P1PB3P/6K1 b - - 0 25",
"moves": "g6c6 h5h7 f8h7 h4h7 h8h7 f5h5",
"rating": 1715,
"theme": "kingsideAttack",
"text": "Attack the king."
}
]
},
{
"unit": "u4",
"id": "prophylaxis",
"title": "Prophylaxis",
"summary": "Ask what your opponent wants, then stop it.",
"practice": [
"defensiveMove"
],
"steps": [
{
"k": "info",
"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
"text": "Strong players start every think with one question: *what does my opponent want to do next?* Stopping their best idea before it happens is called prophylaxis, and it is how good players “never seem to get attacked”."
},
{
"k": "puzzle",
"id": "1LnoI",
"fen": "1r2k3/4pp2/3p1R2/q2P3Q/8/3B2P1/4P2P/7K b - - 0 46",
"moves": "e7f6 h5h8 e8e7 h8b8 a5d5 h1g1",
"rating": 1293,
"theme": "defensiveMove",
"text": "Find the only good defensive move."
},
{
"k": "puzzle",
"id": "0pFA3",
"fen": "rn2k2r/p1q2pp1/2pbpn1p/2ppNb2/3P1B2/1QN3P1/PP2PPBP/R4RK1 w kq - 0 12",
"moves": "d4c5 d6e5 f4e5 c7e5 b3b7 e8g8",
"rating": 1592,
"theme": "defensiveMove",
"text": "Defend accurately."
},
{
"k": "puzzle",
"id": "1Axys",
"fen": "3rrk2/pp1n1p2/4pbp1/5qB1/5PPQ/2P5/PP2B1K1/R6R b - - 0 23",
"moves": "f5e4 e2f3 e4c2 g2g3 f6g5 h4g5",
"rating": 1740,
"theme": "defensiveMove",
"text": "Defend accurately."
}
]
},
{
"unit": "u4",
"id": "calculation",
"title": "Calculation: candidate moves",
"summary": "Checks, captures, threats, then calculate each to the end.",
"practice": [
"long",
"mateIn3"
],
"steps": [
{
"k": "info",
"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
"text": "In sharp positions: 1) list *candidate moves* (checks, captures, threats first), 2) calculate each one until the position is quiet, 3) compare and pick. Don’t move on the first good idea: look for a better one."
},
{
"k": "puzzle",
"id": "1b720",
"fen": "rnb1k1nr/1pp1bppp/p7/3P4/3P1B1N/2N5/PPP1Q2P/R3KB1q b Qkq - 1 10",
"moves": "c8h3 e1c1 h3f1 d1f1 h1f1 e2f1",
"rating": 1437,
"theme": "long",
"text": "Calculate it to the end."
},
{
"k": "puzzle",
"id": "0NYWd",
"fen": "2r3k1/1p1Q1ppp/p5n1/8/P2Pq3/1P5P/1B4P1/5R1K b - - 1 25",
"moves": "c8c2 d7f7 g8h8 f7f8 g6f8 f1f8",
"rating": 1490,
"theme": "mateIn3",
"text": "Mate in three."
},
{
"k": "puzzle",
"id": "2kcBr",
"fen": "8/5R2/1pk1K3/8/8/8/P5r1/8 w - - 4 54",
"moves": "a2a4 g2e2 e6f6 e2f2 f6e7 f2f7 e7f7 c6c5",
"rating": 1712,
"theme": "veryLong",
"text": "A long, forcing line. Keep going."
}
]
},
{
"unit": "u4",
"id": "endgame-technique",
"title": "Endgame technique",
"summary": "Activate your king, cut off theirs.",
"practice": [
"rookEndgame",
"pawnEndgame"
],
"steps": [
{
"k": "info",
"fen": "8/8/8/8/3k4/8/4K3/7R w - - 0 1",
"text": "In endgames the king is a fighting piece: bring it to the centre. With a rook, *cut off* the enemy king along a rank or file so it cannot get back to the action."
},
{
"k": "puzzle",
"id": "3OWXR",
"fen": "8/1R3p2/5p1p/6P1/p6P/5K2/rp3P2/4k3 b - - 0 39",
"moves": "a4a3 g5h6 a2a1 h6h7 a1c1 h7h8q",
"rating": 1666,
"theme": "rookEndgame",
"text": "Rook endgame technique."
},
{
"k": "puzzle",
"id": "2hxsn",
"fen": "8/8/4kp1p/6pP/4K1P1/5P2/8/8 b - - 3 50",
"moves": "e6f7 e4f5 f7g7 f5e6 g7f8 e6f6",
"rating": 1388,
"theme": "pawnEndgame",
"text": "Pawn endgame precision."
},
{
"k": "puzzle",
"id": "1xtwP",
"fen": "8/p6p/6p1/2p5/2Pp1kN1/3K4/P7/8 w - - 2 43",
"moves": "g4f6 h7h5 f6e4 h5h4 e4c5 h4h3",
"rating": 1663,
"theme": "knightEndgame",
"text": "Knight endgame."
}
]
},
{
"unit": "u5",
"id": "zugzwang",
"title": "Zugzwang",
"summary": "When any move makes things worse.",
"practice": [
"zugzwang"
],
"steps": [
{
"k": "info",
"fen": "4k3/8/4K3/4P3/8/8/8/8 b - - 0 1",
"text": "*Zugzwang:* every legal move makes your position worse, and you would love to pass. Here Black must move: ...Kd8 allows Kf7, ...Kf8 allows Kd7, and the pawn walks through. Strong players steer toward positions where the opponent runs out of good moves."
},
{
"k": "puzzle",
"id": "31fDf",
"fen": "8/8/p7/3pk1p1/1P4P1/2PK4/8/8 b - - 9 56",
"moves": "e5d6 d3d4 d6e6 d4c5 e6e5 c5b6",
"rating": 1638,
"theme": "zugzwang",
"text": "Put your opponent in zugzwang."
},
{
"k": "puzzle",
"id": "36tHG",
"fen": "8/8/p4p2/1p1k2p1/1P3PPp/1P1K3P/8/8 w - - 0 45",
"moves": "f4g5 f6g5 d3e3 d5e5 e3e2 e5e4",
"rating": 1862,
"theme": "zugzwang",
"text": "Zugzwang."
}
]
},
{
"unit": "u5",
"id": "interference",
"title": "Interference and clearance",
"summary": "Cut lines between enemy pieces, and clear lines for your own.",
"practice": [
"interference",
"clearance"
],
"steps": [
{
"k": "info",
"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
"text": "*Interference:* put a piece between an enemy piece and what it defends. *Clearance:* move your own piece out of the way, often with tempo, to open a line or square for another piece."
},
{
"k": "puzzle",
"id": "2wlE6",
"fen": "3q1rk1/R3pp1p/5bp1/1r1b4/Q7/4PB2/3N1PPP/5RK1 b - - 1 23",
"moves": "b5b8 a7d7 d8e8 f3d5",
"rating": 1869,
"theme": "interference",
"text": "Interfere!"
},
{
"k": "puzzle",
"id": "1qsIY",
"fen": "rn2k2r/3b1ppp/p3pn2/1p1q4/4N3/2PB1Q2/PP3PPP/R4RK1 b kq - 1 15",
"moves": "e8g8 e4f6 g7f6 d3e4",
"rating": 1767,
"theme": "clearance",
"text": "Clear the way."
}
]
},
{
"unit": "u5",
"id": "sacrifices",
"title": "Sacrifices",
"summary": "Give material for time, an attack or a winning endgame.",
"practice": [
"sacrifice"
],
"steps": [
{
"k": "info",
"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
"text": "A sacrifice is an investment: you give material for something more valuable, like an attack, a passed pawn or a trapped king. Calculate the forcing lines, and if you can’t see the payoff, don’t play it."
},
{
"k": "puzzle",
"id": "09Gy6",
"fen": "r5k1/p4pp1/4p1b1/3p2Q1/8/1PB4R/P2rq1P1/R6K b - - 12 30",
"moves": "d2d3 h3h8 g8h8 g5h6 h8g8 h6g7",
"rating": 1884,
"theme": "sacrifice",
"text": "Sacrifice to win."
},
{
"k": "puzzle",
"id": "2HXdm",
"fen": "2r2rk1/4bppp/pqn1pn2/1p1pN1B1/3P4/P1NQ2R1/1PP2PPP/4R1K1 b - - 3 15",
"moves": "b6d4 e5c6 d4d3 c6e7",
"rating": 1864,
"theme": "sacrifice",
"text": "Sacrifice to win."
}
]
},
{
"unit": "u5",
"id": "xray-quiet",
"title": "X-rays and quiet killers",
"summary": "Attacks through pieces, and silent moves that win.",
"practice": [
"xRayAttack",
"quietMove"
],
"steps": [
{
"k": "info",
"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
"text": "An *X-ray* attacks or defends *through* another piece. A *quiet move* makes no check or capture but creates an unstoppable threat. These are the hardest tactics to see, so train them deliberately."
},
{
"k": "puzzle",
"id": "2fOPy",
"fen": "r2r3k/pp1P1B1p/4Q1p1/2q5/b2b4/7P/PB4P1/2R4K b - - 1 31",
"moves": "c5e5 e6e5 d4e5 b2e5",
"rating": 1502,
"theme": "xRayAttack",
"text": "X-ray attack."
},
{
"k": "puzzle",
"id": "2yuQc",
"fen": "8/p7/3k4/5P1p/4P3/2P2K2/8/8 w - - 1 39",
"moves": "f3g3 a7a5 c3c4 a5a4 c4c5 d6c5",
"rating": 1786,
"theme": "quietMove",
"text": "Find the quiet killer."
}
]
}
];
