# Curriculum source. Positions given as FEN or SAN move lists from the start ("pgn").
# Step kinds:
#   info:   position + explanation (+arrows "e2e4:g" / marks)
#   quiz:   question with options, a = index of correct
#   move:   user must play `line` (SAN, user moves at even indexes, replies auto). accept = alternative first moves. mate = any mating move
#   drill:  play the position out vs Stockfish; goal mate|promote|hold ; max = user moves
#   puzzle: filled from the Lichess puzzle DB by theme + rating window at build time

START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

UNITS = [
  {'id': 'u1', 'title': 'Foundations', 'elo': 400, 'blurb': 'Stop giving pieces away, open sensibly, and finish games with the basic mates.'},
  {'id': 'u2', 'title': 'Tactics toolkit', 'elo': 800, 'blurb': 'The six tactical weapons that win most games below 1400.'},
  {'id': 'u3', 'title': 'Thinking like a player', 'elo': 1100, 'blurb': 'Converting advantages, sneaky tactics and the two endgames everyone must know.'},
  {'id': 'u4', 'title': 'Strategy & attack', 'elo': 1400, 'blurb': 'Outposts, king attacks, prophylaxis and real calculation.'},
  {'id': 'u5', 'title': 'Advanced ideas', 'elo': 1700, 'blurb': 'Zugzwang, sacrifices and the geometry of strong players.'},
]

L = []
def lesson(unit, id, title, summary, steps, practice=None, elo=None):
    L.append({'unit': unit, 'id': id, 'title': title, 'summary': summary, 'steps': steps, 'practice': practice or [], 'elo': elo})

# ---------------- UNIT 1 ----------------
lesson('u1', 'blunder-check', 'The blunder check', 'The 5-second habit that is worth hundreds of rating points: Checks, Captures, Threats.', [
  {'k': 'info', 'pgn': 'e4 e5 Nf3 Nc6 Bc4 Bc5', 'text': "At your level, games are rarely lost to deep strategy. They are lost to *pieces left hanging*, which means attacked and not defended. Strong players run a short checklist before every single move: *Checks, Captures, Threats* (CCT)."},
  {'k': 'info', 'pgn': 'e4 e5 Nf3 Nc6 Bc4 Nf6', 'arrows': ['f6e4:r'], 'marks': {'e4': 'r'}, 'text': "Step 1 is to look at your *opponent's* last move. What does it attack? Here Black's knight hits e4, and nothing defends that pawn. Before you start your own plan, deal with the threat with a move like *d3* or *Nc3*."},
  {'k': 'quiz', 'pgn': 'e4 e5 Nf3 Nc6 Bc4 Nf6', 'q': 'White to move. Which move takes care of the threat to e4 AND develops a piece?', 'opts': ['h3', 'Nc3', 'Qe2', 'a4'], 'a': 1, 'why': 'Nc3 defends e4 and brings a new piece into the game. Two jobs with one move.'},
  {'k': 'puzzle', 'theme': 'hangingPiece', 'r': [400, 750], 'text': 'Your opponent just left something hanging. Run CCT: what can you capture for free?'},
  {'k': 'puzzle', 'theme': 'hangingPiece', 'r': [450, 800], 'text': 'Again: check every capture. Is the piece really free?'},
  {'k': 'quiz', 'q': 'You found a great-looking attacking move. What do you do before you play it?', 'opts': ['Play it quickly to save time', 'Check whether it leaves one of my pieces hanging', 'Look for a different plan'], 'a': 1, 'why': 'This is step 2 of the blunder check: after my move, what are my opponent’s checks, captures and threats? It takes five seconds and saves whole games.'},
  {'k': 'puzzle', 'theme': 'hangingPiece', 'r': [500, 850], 'text': 'Last one. Find the free material.'},
], practice=['hangingPiece'])

lesson('u1', 'piece-values', 'What the pieces are worth', 'Count material and only make trades that win points.', [
  {'k': 'info', 'fen': START, 'text': 'A rough guide to value: *pawn 1, knight 3, bishop 3, rook 5, queen 9*. The king is priceless. Before any capture, add up what you give and what you get.'},
  {'k': 'quiz', 'q': 'You can trade your knight for your opponent’s rook. Is that good?', 'opts': ['Yes, I gain about 2 points', 'No, knights are better than rooks', 'It is always equal'], 'a': 0, 'why': 'A rook (5) for a knight (3) is +2. This is called “winning the exchange”.'},
  {'k': 'info', 'pgn': 'e4 e5 Nf3 d6', 'arrows': ['f3e5:g', 'd6e5:r'], 'text': 'Count *attackers and defenders*. The e5 pawn is attacked once (by the knight) and defended once (by the d6 pawn). If White takes, Black takes back.'},
  {'k': 'quiz', 'pgn': 'e4 e5 Nf3 d6', 'q': 'White to move. Should White play Nxe5?', 'opts': ['Yes, it wins a pawn', 'No, after dxe5 White loses a knight (3) for a pawn (1)'], 'a': 1, 'why': 'Defended pawns are not free. You would give 3 points to get 1.'},
  {'k': 'move', 'fen': '7k/8/8/2r5/8/1N2B3/8/6K1 w - - 0 1', 'text': 'White to move. Black’s rook is attacked twice. Take it.', 'line': ['Nxc5'], 'accept': ['Bxc5'], 'hint': 'Nothing defends the black rook. A knight is worth 3, a rook 5.', 'done': 'Free material. Black’s rook was attacked and undefended.'},
  {'k': 'puzzle', 'theme': 'hangingPiece', 'r': [550, 900], 'text': 'Count the material. Win something.'},
], practice=['hangingPiece'])

lesson('u1', 'opening-principles', 'Opening principles', 'Centre, develop, castle: the simple recipe for the first 10 moves.', [
  {'k': 'info', 'fen': START, 'arrows': ['e2e4:g', 'd2d4:g', 'g1f3:b', 'b1c3:b'], 'text': 'Three rules for the opening: 1) take the *centre* with pawns (e4, d4), 2) *develop* knights and bishops toward the centre, 3) *castle* to keep your king safe. Aim to castle within the first 10 moves.'},
  {'k': 'quiz', 'pgn': 'e4 e5', 'q': 'White to move. Which move follows the principles best?', 'opts': ['Nf3', 'Qh5', 'h4', 'a3'], 'a': 0, 'why': 'Nf3 develops a piece, attacks e5 and gets ready to castle. Qh5 brings the queen out early, where it can be chased.'},
  {'k': 'info', 'pgn': 'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6', 'text': 'Both sides have done it right: pawns in the centre, knights and bishops out, and White has castled. This calm position (the Italian Game) is a great one to learn.'},
  {'k': 'info', 'pgn': 'e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6', 'arrows': ['f6g4:b'], 'text': 'Why not bring the queen out early? It gets chased. Here Black develops a knight *with tempo* by attacking the queen, and White has to waste another move.'},
  {'k': 'quiz', 'q': 'Which of these is usually a mistake in the opening?', 'opts': ['Castling early', 'Moving the same piece several times without a reason', 'Developing knights before bishops'], 'a': 1, 'why': 'Every move in the opening should bring a new piece into play. Moving one piece again and again gives your opponent free time.'},
  {'k': 'puzzle', 'theme': 'opening', 'r': [500, 950], 'text': 'Opening trap! Punish the mistake.'},
], practice=['opening'])

lesson('u1', 'scholars-mate', "Beating Scholar's Mate", 'Defend against the 4-move checkmate, then punish it.', [
  {'k': 'info', 'pgn': 'e4 e5 Bc4 Nc6 Qh5', 'arrows': ['h5f7:r', 'c4f7:r'], 'marks': {'f7': 'r'}, 'text': 'This is the Scholar’s Mate setup. The queen and bishop both aim at *f7*, which only the king defends. White threatens Qxf7 checkmate.'},
  {'k': 'move', 'pgn': 'e4 e5 Bc4 Nc6 Qh5', 'text': 'Black to move. Stop the checkmate and keep your e5 pawn.', 'line': ['g6'], 'accept': ['Qe7'], 'hint': 'Block the queen’s line to f7, or defend f7 again. Nf6?? loses to Qxf7#. And watch out, e5 is attacked too.', 'done': 'Mate stopped. Next you can develop with tempo: ...Nf6 attacks the queen.'},
  {'k': 'move', 'pgn': 'e4 e5 Bc4 Nc6 Qh5 Nf6', 'text': 'Black forgot the threat. White to move: finish it.', 'line': [], 'mate': True, 'hint': 'Which square do queen and bishop both attack?', 'done': 'Scholar’s Mate. Now you know it, and you will never fall for it.'},
  {'k': 'info', 'pgn': 'e4 e5 Bc4 Nc6 Qh5 g6 Qf3 Nf6 Ne2 Bg7', 'arrows': ['f6g4:b', 'c6d4:b'], 'text': 'After the right defence, White’s queen is out too early and Black is developing quickly. Early queen attacks feel scary, but they usually backfire against good defence.'},
  {'k': 'puzzle', 'theme': 'mateIn1', 'r': [400, 700], 'text': 'Find the checkmate in one move.'},
], practice=['mateIn1'])

lesson('u1', 'back-rank', 'The back-rank mate', 'When a king hides behind its own pawns, a single rook can finish it.', [
  {'k': 'info', 'fen': '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', 'arrows': ['a1a8:g'], 'marks': {'f7': 'r', 'g7': 'r', 'h7': 'r'}, 'text': 'Black’s king is trapped by its own pawns on f7, g7 and h7. A rook or queen on the back rank gives checkmate.'},
  {'k': 'move', 'fen': '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', 'text': 'White to move. Checkmate in one.', 'line': [], 'mate': True, 'done': 'Back-rank mate!'},
  {'k': 'info', 'fen': '6k1/5pp1/7p/8/8/7P/5PP1/R5K1 w - - 0 1', 'arrows': ['h7h6:g', 'h2h3:g'], 'text': 'The cure is *luft*, German for “air”. A quiet pawn move like h3 (or ...h6) gives the king an escape square. When the queens and rooks are still on the board, make luft at a calm moment.'},
  {'k': 'move', 'fen': '2r3k1/1Q3ppp/8/8/8/8/5PPP/6K1 b - - 0 1', 'text': 'Black to move. White grabbed a pawn with the queen and forgot about the back rank.', 'line': [], 'mate': True, 'done': 'Rc1#. White’s queen is too far away to help.'},
  {'k': 'puzzle', 'theme': 'backRankMate', 'r': [500, 1000], 'text': 'Spot the back-rank weakness.'},
  {'k': 'puzzle', 'theme': 'backRankMate', 'r': [600, 1100], 'text': 'One more back-rank idea.'},
], practice=['backRankMate'])

lesson('u1', 'mate-in-one', 'Seeing checkmate', 'Check every check. That is how you find mate in one.', [
  {'k': 'info', 'fen': '6k1/5ppp/8/8/8/8/8/3QK3 w - - 0 1', 'text': 'To find checkmate, list *every check* you have, then ask: can the king move, can the check be blocked, can the checking piece be captured? If the answer is no three times, it is mate.'},
  {'k': 'move', 'fen': '6k1/5ppp/8/8/8/8/8/3QK3 w - - 0 1', 'text': 'White to move. Checkmate in one.', 'line': [], 'mate': True, 'done': 'Qd8#: the same back-rank pattern, this time with a queen.'},
  {'k': 'puzzle', 'theme': 'mateIn1', 'r': [400, 700], 'text': 'Mate in one.'},
  {'k': 'puzzle', 'theme': 'mateIn1', 'r': [500, 800], 'text': 'Mate in one.'},
  {'k': 'puzzle', 'theme': 'mateIn1', 'r': [600, 900], 'text': 'Mate in one. Check every check!'},
], practice=['mateIn1'])

lesson('u1', 'kqk', 'Checkmate with king and queen', 'The box method: mate a lone king every time, without stalemate.', [
  {'k': 'info', 'fen': '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', 'text': 'With queen and king against a lone king you must win. Use the *box method*: place the queen a knight’s jump from the enemy king to shrink its box, then walk your own king up to help.'},
  {'k': 'info', 'fen': '8/8/8/4k3/8/2Q5/8/4K3 b - - 0 1', 'arrows': ['c3c8:b', 'c3h8:b'], 'text': 'After Qc3 the king is locked into the area above and to the right of the queen. Each time it steps back, shrink the box again, staying a knight’s jump away.'},
  {'k': 'info', 'fen': 'k7/2Q5/1K6/8/8/8/8/8 b - - 0 1', 'marks': {'a8': 'r'}, 'text': '*Danger: stalemate.* Black is not in check but has no legal move, so the game is a *draw*. When the king has only two squares left, stop squeezing and bring your king in.'},
  {'k': 'drill', 'fen': '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', 'goal': 'mate', 'max': 20, 'text': 'Your turn. Checkmate the engine within 20 moves, and no stalemate!'},
], practice=['mateIn1'])

lesson('u1', 'rook-mates', 'Checkmate with rooks', 'The ladder mate with two rooks, then king and one rook.', [
  {'k': 'info', 'fen': '8/8/8/4k3/8/8/R7/1R2K3 w - - 0 1', 'arrows': ['a2a8:b', 'b1b8:b'], 'text': '*Ladder mate:* the two rooks take turns cutting off one rank at a time, climbing like a ladder. If the king attacks a rook, move it far away along the same rank.'},
  {'k': 'drill', 'fen': '8/8/3k4/8/8/8/8/R3K2R w - - 0 1', 'goal': 'mate', 'max': 12, 'text': 'Ladder-mate the engine within 12 moves.'},
  {'k': 'info', 'fen': '4k3/8/4K3/8/8/8/8/7R w - - 0 1', 'arrows': ['h1h8:g'], 'text': 'With king and one rook, push the enemy king to the edge with your rook while your king follows. When the *kings face each other* (opposition), the rook check is mate.'},
  {'k': 'move', 'fen': '4k3/8/4K3/8/8/8/8/7R w - - 0 1', 'text': 'Kings face each other. Deliver mate.', 'line': [], 'mate': True, 'done': 'Rh8#. The white king covers d7, e7 and f7.'},
  {'k': 'drill', 'fen': '8/8/8/3k4/8/8/8/4K2R w - - 0 1', 'goal': 'mate', 'max': 30, 'text': 'King and rook vs king. Mate within 30 moves.'},
], practice=['mateIn2'])

# ---------------- UNIT 2 ----------------
lesson('u2', 'forks', 'Forks', 'One piece attacks two targets at once. Knights are the kings of forks.', [
  {'k': 'info', 'fen': 'r3k3/7p/8/3N4/8/8/P7/4K3 w - - 0 1', 'arrows': ['d5c7:g', 'c7e8:r', 'c7a8:r'], 'text': 'A *fork* attacks two things at once. The opponent can only save one. Knights are perfect forkers because they jump and their attacks are hard to see.'},
  {'k': 'move', 'fen': 'r3k3/7p/8/3N4/8/8/P7/4K3 w - - 0 1', 'text': 'White to move. Win the rook.', 'line': ['Nc7+', 'Kd7', 'Nxa8'], 'done': 'Check plus attack equals a fork. The king must move and the rook falls.'},
  {'k': 'move', 'fen': '7k/8/8/2n1b3/8/2PP4/8/4K3 w - - 0 1', 'text': 'Even pawns can fork. White to move.', 'line': ['d4'], 'done': 'The pawn attacks both pieces, and c3 protects it. One of them falls.'},
  {'k': 'puzzle', 'theme': 'fork', 'r': [600, 900], 'text': 'Find the fork.'},
  {'k': 'puzzle', 'theme': 'fork', 'r': [700, 1000], 'text': 'Find the fork.'},
  {'k': 'puzzle', 'theme': 'fork', 'r': [800, 1100], 'text': 'Find the fork.'},
], practice=['fork'])

lesson('u2', 'pins', 'Pins', 'Freeze a piece in front of something more valuable.', [
  {'k': 'info', 'pgn': 'e4 e5 Nf3 d6 Bb5+ Nc6', 'arrows': ['b5e8:r'], 'marks': {'c6': 'y'}, 'text': 'In an *absolute pin* the piece behind is the king, so the pinned piece *cannot legally move*. Black blocked the check with the knight, and now that knight is frozen on c6.'},
  {'k': 'info', 'pgn': 'd4 d5 c4 e6 Nc3 Nf6 Bg5', 'arrows': ['g5d8:r'], 'marks': {'f6': 'y'}, 'text': 'A *relative pin*: the f6 knight can move, but then the queen on d8 falls. Pinned pieces are great targets. Attack them again, ideally with a pawn.'},
  {'k': 'move', 'fen': '4k3/8/2n5/1B6/3P4/8/8/6K1 w - - 0 1', 'text': 'The c6 knight is pinned to the king. Attack it with something cheap. It cannot run away.', 'line': ['d5'], 'hint': 'Which pawn can attack c6?', 'done': 'The pinned knight is attacked by a pawn and cannot move. It falls next move.'},
  {'k': 'puzzle', 'theme': 'pin', 'r': [600, 950], 'text': 'Use the pin.'},
  {'k': 'puzzle', 'theme': 'pin', 'r': [750, 1100], 'text': 'Use the pin.'},
], practice=['pin'])

lesson('u2', 'skewers', 'Skewers', 'A pin in reverse: attack the big piece, win the one behind it.', [
  {'k': 'info', 'fen': '4q3/8/8/4k3/8/8/8/K6R w - - 0 1', 'arrows': ['h1e1:g', 'e1e8:r'], 'text': 'In a *skewer* the more valuable piece is in front. When it moves out of the attack, you capture the piece behind it.'},
  {'k': 'move', 'fen': '4q3/8/8/4k3/8/8/8/K6R w - - 0 1', 'text': 'White to move. Skewer the king and queen.', 'line': ['Re1+', 'Kd4', 'Rxe8'], 'done': 'The king had to step aside, and the queen behind it fell.'},
  {'k': 'puzzle', 'theme': 'skewer', 'r': [700, 1100], 'text': 'Find the skewer.'},
  {'k': 'puzzle', 'theme': 'skewer', 'r': [800, 1250], 'text': 'Find the skewer.'},
], practice=['skewer'])

lesson('u2', 'discovered', 'Discovered attacks', 'Move one piece to unleash another. Two threats in one move.', [
  {'k': 'info', 'fen': '4k3/8/8/8/4N3/2q5/8/4R1K1 w - - 0 1', 'arrows': ['e1e8:r'], 'marks': {'e4': 'y'}, 'text': 'The knight on e4 stands between White’s rook and Black’s king. When the knight moves, the rook gives a *discovered check*, and the knight is free to grab anything.'},
  {'k': 'move', 'fen': '4k3/8/8/8/4N3/2q5/8/4R1K1 w - - 0 1', 'text': 'White to move. Win the queen with a discovered check.', 'line': ['Nxc3+'], 'done': 'Discovered check: Black has to answer the rook check, and the queen is already gone.'},
  {'k': 'puzzle', 'theme': 'discoveredAttack', 'r': [700, 1100], 'text': 'Unleash a discovered attack.'},
  {'k': 'puzzle', 'theme': 'discoveredAttack', 'r': [850, 1250], 'text': 'Unleash a discovered attack.'},
], practice=['discoveredAttack'])

lesson('u2', 'double-check', 'Double check', 'The most forcing move in chess: the king must move.', [
  {'k': 'info', 'fen': '4k3/8/8/8/4N3/8/8/4R1K1 w - - 0 1', 'text': 'If the moving piece *also* gives check, it is a *double check*. You cannot block two checks or capture two pieces, so the king must move. That makes double checks deadly, even when the checking pieces are hanging.'},
  {'k': 'quiz', 'fen': '4k3/8/8/8/4N3/8/8/4R1K1 w - - 0 1', 'q': 'Which knight move gives double check?', 'opts': ['Nc5', 'Nd6', 'Ng3', 'Nf2'], 'a': 1, 'why': 'Nd6+ checks with the knight AND uncovers the rook on the e-file.'},
  {'k': 'puzzle', 'theme': 'doubleCheck', 'r': [800, 1400], 'text': 'Find the double check.'},
  {'k': 'puzzle', 'theme': 'doubleCheck', 'r': [900, 1500], 'text': 'Find the double check.'},
], practice=['doubleCheck', 'discoveredCheck'])

lesson('u2', 'remove-defender', 'Removing the defender', 'If one piece guards everything, take it away.', [
  {'k': 'info', 'fen': 'r2q1rk1/ppp2ppp/5n2/6B1/7Q/3B4/PPP2PPP/R4RK1 w - - 0 1', 'arrows': ['d3h7:r', 'h4h7:r'], 'marks': {'f6': 'y'}, 'text': 'Look at what each enemy piece is *protecting*. Here the f6 knight is the only thing stopping Qxh7 mate. If one defender holds everything together, capture it, chase it or distract it.'},
  {'k': 'move', 'fen': 'r2q1rk1/ppp2ppp/5n2/6B1/7Q/3B4/PPP2PPP/R4RK1 w - - 0 1', 'text': 'White to move. Remove the defender of h7.', 'line': ['Bxf6'], 'hint': 'Which black piece guards h7?', 'done': 'The knight is gone. If Black recaptures, Qxh7 is checkmate.'},
  {'k': 'puzzle', 'theme': 'capturingDefender', 'r': [800, 1300], 'text': 'Which piece is doing all the defending? Remove it.'},
  {'k': 'puzzle', 'theme': 'capturingDefender', 'r': [900, 1400], 'text': 'Remove the defender.'},
  {'k': 'puzzle', 'theme': 'deflection', 'r': [800, 1200], 'text': 'Drag the defender away.'},
], practice=['capturingDefender', 'deflection'])

lesson('u2', 'mating-patterns', 'Famous mating patterns', 'Smothered, Anastasia, Arabian: patterns you will see again and again.', [
  {'k': 'info', 'fen': '6rk/6pp/7N/8/8/8/8/6K1 b - - 0 1', 'arrows': ['h6f7:g'], 'text': '*Smothered mate:* the king is boxed in by its own pieces and a lone knight delivers mate. Classic finish: Nf7#.'},
  {'k': 'puzzle', 'theme': 'smotheredMate', 'r': [700, 1500], 'text': 'Smother the king.'},
  {'k': 'puzzle', 'theme': 'anastasiaMate', 'r': [700, 1600], 'text': 'Knight and rook (or queen) team up on the edge.'},
  {'k': 'puzzle', 'theme': 'arabianMate', 'r': [700, 1600], 'text': 'Rook and knight in the corner.'},
  {'k': 'puzzle', 'theme': 'mateIn2', 'r': [800, 1200], 'text': 'Mate in two.'},
], practice=['mateIn2', 'smotheredMate'])

lesson('u2', 'pawn-endgames', 'King and pawn endgames', 'Opposition and the rule of the square.', [
  {'k': 'info', 'fen': '8/8/8/2k5/5P2/8/8/K7 b - - 0 1', 'arrows': ['f4f8:b', 'f4b4:b'], 'text': '*Rule of the square:* draw a square from the pawn to its promotion rank. If the defending king can step inside it, it catches the pawn. Here the square is b4–f4–f8–b8, and the black king on c5 is already inside.'},
  {'k': 'quiz', 'fen': '8/8/8/2k5/5P2/8/8/K7 b - - 0 1', 'q': 'Black to move. Can the black king catch the pawn?', 'opts': ['Yes', 'No'], 'a': 0, 'why': 'Kd5/Kd6 heads for the pawn and arrives in time.'},
  {'k': 'info', 'fen': '8/8/4k3/8/4K3/8/4P3/8 w - - 0 1', 'arrows': ['e4e6:y'], 'text': '*Opposition:* kings facing each other with one square between them. The side NOT to move “has the opposition”. Here White can spend a spare pawn move (e3) to hand the move to Black, who then has to give way.'},
  {'k': 'drill', 'fen': '8/8/4k3/8/4K3/8/4P3/8 w - - 0 1', 'goal': 'promote', 'max': 25, 'text': 'Win this: make a queen without letting Black draw.'},
  {'k': 'puzzle', 'theme': 'pawnEndgame', 'r': [800, 1300], 'text': 'Pawn endgame: find the winning idea.'},
], practice=['pawnEndgame'])

# ---------------- UNIT 3 ----------------
lesson('u3', 'converting', 'Converting a winning position', 'Trade pieces when ahead, keep it simple, and stay alert.', [
  {'k': 'info', 'fen': START, 'text': 'When you are ahead in material: 1) *trade pieces, not pawns*, 2) keep your king safe and remove counterplay, 3) push passed pawns. Every trade makes your extra material count for more.'},
  {'k': 'quiz', 'q': 'You are a rook up. Your opponent offers a queen trade. Usually you should…', 'opts': ['Accept: fewer pieces means less counterplay', 'Avoid it: keep the queens for attack'], 'a': 0, 'why': 'Without queens, your opponent has almost no tricks left and your extra rook decides.'},
  {'k': 'puzzle', 'theme': 'crushing', 'r': [1000, 1300], 'text': 'Win decisive material.'},
  {'k': 'puzzle', 'theme': 'advantage', 'r': [1000, 1350], 'text': 'Find the move that keeps your advantage.'},
], practice=['crushing', 'advantage'])

lesson('u3', 'deflection-attraction', 'Deflection and decoy', 'Force enemy pieces onto bad squares, or off good ones.', [
  {'k': 'info', 'fen': '6k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1', 'text': '*Deflection* forces a defender away from its duty. *Attraction* (or decoy) forces a piece, often the king, onto a square where a tactic works. Both usually start with a sacrifice.'},
  {'k': 'puzzle', 'theme': 'deflection', 'r': [1000, 1400], 'text': 'Deflect the defender.'},
  {'k': 'puzzle', 'theme': 'attraction', 'r': [1000, 1400], 'text': 'Lure a piece onto a fatal square.'},
  {'k': 'puzzle', 'theme': 'attraction', 'r': [1100, 1500], 'text': 'Lure a piece onto a fatal square.'},
], practice=['deflection', 'attraction'])

lesson('u3', 'intermezzo', 'The in-between move', 'Before recapturing, look for a stronger move first.', [
  {'k': 'info', 'fen': START, 'text': 'A *zwischenzug* (in-between move) is a forcing move, usually a check or a big threat, played *instead of* the obvious recapture. Before every “automatic” move, ask: is there something even stronger?'},
  {'k': 'puzzle', 'theme': 'intermezzo', 'r': [1000, 1500], 'text': 'Don’t recapture yet!'},
  {'k': 'puzzle', 'theme': 'intermezzo', 'r': [1100, 1600], 'text': 'Find the in-between move.'},
], practice=['intermezzo'])

lesson('u3', 'trapped-pieces', 'Trapping pieces', 'Pieces with no safe squares can be hunted down.', [
  {'k': 'info', 'fen': START, 'text': 'A piece with *no safe squares* can be hunted down, even in the middle of the board. Pieces on the edge (a knight on a- or h-file, a bishop that grabbed a pawn on a7 or h7, a queen deep in enemy territory) are the usual victims. Before grabbing, check the escape route.'},
  {'k': 'puzzle', 'theme': 'trappedPiece', 'r': [900, 1500], 'text': 'Trap a piece.'},
  {'k': 'puzzle', 'theme': 'trappedPiece', 'r': [1000, 1600], 'text': 'Trap a piece.'},
], practice=['trappedPiece'])

lesson('u3', 'active-rooks', 'Active rooks', 'Open files and the seventh rank.', [
  {'k': 'info', 'fen': '2r3k1/pp3ppp/8/8/8/7P/PP3PP1/3R2K1 w - - 0 1', 'arrows': ['d1d7:g'], 'text': 'Rooks love *open files* (no pawns) and the *seventh rank*, where they attack pawns and trap the king. Here Rd7 attacks b7 and f7 at once, and h3 already gave White’s king some air.'},
  {'k': 'move', 'fen': '2r3k1/pp3ppp/8/8/8/7P/PP3PP1/3R2K1 w - - 0 1', 'text': 'White to move. Activate the rook.', 'line': ['Rd7'], 'done': 'A rook on the seventh rank: Black has to defend passively.'},
  {'k': 'puzzle', 'theme': 'rookEndgame', 'r': [1000, 1400], 'text': 'Rook endgame: find the best move.'},
], practice=['rookEndgame'])

lesson('u3', 'lucena', 'The Lucena position', 'The most important winning rook endgame: build a bridge.', [
  {'k': 'info', 'fen': '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', 'text': 'White’s king is stuck in front of its pawn. The winning plan is to *build a bridge*: check the king away, bring the rook to the 4th rank, then walk the king out and block the checks with the rook.'},
  {'k': 'move', 'fen': '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', 'text': 'Step 1: drive the black king further away with a check.', 'line': ['Rd1+', 'Ke7', 'Rd4'], 'done': 'Rook on the 4th rank: the bridge is ready. Now the king walks out and the rook blocks the checks.'},
  {'k': 'drill', 'fen': '1K6/1P2k3/8/8/3R4/8/r7/8 w - - 0 1', 'goal': 'promote', 'max': 15, 'text': 'Finish it: promote the pawn.'},
], practice=['rookEndgame'])

lesson('u3', 'philidor', 'The Philidor defence', 'How to draw a rook endgame a pawn down: the third-rank defence.', [
  {'k': 'info', 'fen': '4k3/8/r7/3KP3/8/8/8/7R w - - 0 1', 'arrows': ['a6h6:b'], 'text': 'The defender keeps the rook on the *third rank* (the 6th for Black) so the white king cannot come forward. As soon as the pawn advances to the 6th, the rook drops back and checks from behind.'},
  {'k': 'quiz', 'fen': '4k3/8/r7/3KP3/8/8/8/7R w - - 0 1', 'q': 'If White plays e6, what should Black do?', 'opts': ['Keep the rook on the 6th rank', 'Drop the rook back to check from far away (…Ra1)'], 'a': 1, 'why': 'Once the pawn is on e6, the white king has no shelter from checks from behind.'},
  {'k': 'drill', 'fen': '4k3/8/r7/3KP3/8/8/8/7R b - - 0 1', 'goal': 'hold', 'max': 15, 'side': 'b', 'text': 'You are Black. Hold the draw for 15 moves.'},
], practice=['rookEndgame'])

lesson('u3', 'pawn-structure', 'Pawn structure', 'Isolated, doubled and passed pawns, and why they matter.', [
  {'k': 'info', 'fen': '6k1/pp3ppp/8/3p4/8/2P5/P1P2PPP/6K1 w - - 0 1', 'marks': {'d5': 'y', 'c2': 'r', 'c3': 'r'}, 'text': 'An *isolated pawn* (d5) has no friendly pawns on the files beside it, so only pieces can defend it. *Doubled pawns* (c2, c3) cannot protect each other. Both are long-term weaknesses to aim at.'},
  {'k': 'info', 'fen': '6k1/5ppp/8/1P6/8/8/5PPP/6K1 w - - 0 1', 'marks': {'b5': 'g'}, 'text': 'A *passed pawn* has no enemy pawns in front of it or on the files beside it. “Passed pawns must be pushed.” In endgames they are often worth more than a piece.'},
  {'k': 'quiz', 'fen': '6k1/5ppp/8/1P6/8/8/5PPP/6K1 w - - 0 1', 'q': 'White to move. Who is better?', 'opts': ['White: the passed b-pawn runs to b8', 'Equal'], 'a': 0, 'why': 'The black king is too far away. b6-b7-b8 queens.'},
  {'k': 'puzzle', 'theme': 'advancedPawn', 'r': [1000, 1450], 'text': 'Use the advanced pawn.'},
  {'k': 'puzzle', 'theme': 'promotion', 'r': [1000, 1500], 'text': 'Promote!'},
], practice=['advancedPawn', 'promotion'])

# ---------------- UNIT 4 ----------------
lesson('u4', 'outposts', 'Outposts and bad bishops', 'Plant a knight where no pawn can kick it.', [
  {'k': 'info', 'fen': 'r4rk1/pp3ppp/3p4/3Np3/4P3/8/PPP2PPP/R4RK1 w - - 0 1', 'marks': {'d5': 'g'}, 'text': 'd5 is an *outpost*: protected by a pawn, and no black pawn can ever attack it. A knight there dominates the board.'},
  {'k': 'info', 'fen': '6k1/pp1b1ppp/3p4/3Pp3/4P3/8/PP3PPP/4B1K1 w - - 0 1', 'marks': {'d7': 'r'}, 'text': 'A *bad bishop* is blocked by its own pawns on its colour. Black’s d7 bishop is stuck behind d6 and e5. Put your pawns on the *opposite* colour to your bishop.'},
  {'k': 'quiz', 'q': 'Your only bishop is light-squared. Where should your centre pawns usually go?', 'opts': ['Light squares', 'Dark squares'], 'a': 1, 'why': 'Pawns on dark squares leave the light diagonals open for your bishop.'},
  {'k': 'puzzle', 'theme': 'quietMove', 'r': [1300, 1700], 'text': 'Find the strong quiet move.'},
], practice=['quietMove'])

lesson('u4', 'greek-gift', 'The Greek gift sacrifice', 'Bxh7+: the classic attack on the castled king.', [
  {'k': 'info', 'fen': 'r1bq1rk1/ppb2ppp/2n5/4p3/8/1R1B1N2/P1PB1PPP/3Q1RK1 w - - 6 14', 'arrows': ['d3h7:r', 'f3g5:b', 'd1h5:b'], 'text': 'The recipe: bishop on d3, knight that can reach g5, queen that can reach h5, and *no black knight on f6* to defend h7. All four are true here. Then Bxh7+! Kxh7, Ng5+ and Qh5 crash through.'},
  {'k': 'move', 'fen': 'r1bq1rk1/ppb2ppp/2n5/4p3/8/1R1B1N2/P1PB1PPP/3Q1RK1 w - - 6 14', 'text': 'White to move. Sacrifice!', 'line': ['Bxh7+', 'Kxh7', 'Ng5+'], 'hint': 'Check every check. Which one rips open the king?', 'done': 'Bishop takes h7 with check, the knight jumps in with check, and next Qh5 joins. The black king is exposed and White wins material back with interest.'},
  {'k': 'puzzle', 'theme': 'kingsideAttack', 'r': [1300, 1700], 'text': 'Attack the king.'},
  {'k': 'puzzle', 'theme': 'kingsideAttack', 'r': [1400, 1800], 'text': 'Attack the king.'},
], practice=['kingsideAttack', 'exposedKing'])

lesson('u4', 'prophylaxis', 'Prophylaxis', 'Ask what your opponent wants, then stop it.', [
  {'k': 'info', 'fen': START, 'text': 'Strong players start every think with one question: *what does my opponent want to do next?* Stopping their best idea before it happens is called prophylaxis, and it is how good players “never seem to get attacked”.'},
  {'k': 'puzzle', 'theme': 'defensiveMove', 'r': [1200, 1600], 'text': 'Find the only good defensive move.'},
  {'k': 'puzzle', 'theme': 'defensiveMove', 'r': [1300, 1700], 'text': 'Defend accurately.'},
  {'k': 'puzzle', 'theme': 'defensiveMove', 'r': [1400, 1800], 'text': 'Defend accurately.'},
], practice=['defensiveMove'])

lesson('u4', 'calculation', 'Calculation: candidate moves', 'Checks, captures, threats, then calculate each to the end.', [
  {'k': 'info', 'fen': START, 'text': 'In sharp positions: 1) list *candidate moves* (checks, captures, threats first), 2) calculate each one until the position is quiet, 3) compare and pick. Don’t move on the first good idea: look for a better one.'},
  {'k': 'puzzle', 'theme': 'long', 'r': [1300, 1650], 'text': 'Calculate it to the end.'},
  {'k': 'puzzle', 'theme': 'mateIn3', 'r': [1300, 1700], 'text': 'Mate in three.'},
  {'k': 'puzzle', 'theme': 'veryLong', 'r': [1400, 1800], 'text': 'A long, forcing line. Keep going.'},
], practice=['long', 'mateIn3'])

lesson('u4', 'endgame-technique', 'Endgame technique', 'Activate your king, cut off theirs.', [
  {'k': 'info', 'fen': '8/8/8/8/3k4/8/4K3/7R w - - 0 1', 'text': 'In endgames the king is a fighting piece: bring it to the centre. With a rook, *cut off* the enemy king along a rank or file so it cannot get back to the action.'},
  {'k': 'puzzle', 'theme': 'rookEndgame', 'r': [1300, 1700], 'text': 'Rook endgame technique.'},
  {'k': 'puzzle', 'theme': 'pawnEndgame', 'r': [1300, 1700], 'text': 'Pawn endgame precision.'},
  {'k': 'puzzle', 'theme': 'knightEndgame', 'r': [1300, 1800], 'text': 'Knight endgame.'},
], practice=['rookEndgame', 'pawnEndgame'])

# ---------------- UNIT 5 ----------------
lesson('u5', 'zugzwang', 'Zugzwang', 'When any move makes things worse.', [
  {'k': 'info', 'fen': '4k3/8/4K3/4P3/8/8/8/8 b - - 0 1', 'text': '*Zugzwang:* every legal move makes your position worse, and you would love to pass. Here Black must move: ...Kd8 allows Kf7, ...Kf8 allows Kd7, and the pawn walks through. Strong players steer toward positions where the opponent runs out of good moves.'},
  {'k': 'puzzle', 'theme': 'zugzwang', 'r': [1500, 2000], 'text': 'Put your opponent in zugzwang.'},
  {'k': 'puzzle', 'theme': 'zugzwang', 'r': [1600, 2100], 'text': 'Zugzwang.'},
], practice=['zugzwang'])

lesson('u5', 'interference', 'Interference and clearance', 'Cut lines between enemy pieces, and clear lines for your own.', [
  {'k': 'info', 'fen': START, 'text': '*Interference:* put a piece between an enemy piece and what it defends. *Clearance:* move your own piece out of the way, often with tempo, to open a line or square for another piece.'},
  {'k': 'puzzle', 'theme': 'interference', 'r': [1500, 2100], 'text': 'Interfere!'},
  {'k': 'puzzle', 'theme': 'clearance', 'r': [1500, 2100], 'text': 'Clear the way.'},
], practice=['interference', 'clearance'])

lesson('u5', 'sacrifices', 'Sacrifices', 'Give material for time, an attack or a winning endgame.', [
  {'k': 'info', 'fen': START, 'text': 'A sacrifice is an investment: you give material for something more valuable, like an attack, a passed pawn or a trapped king. Calculate the forcing lines, and if you can’t see the payoff, don’t play it.'},
  {'k': 'puzzle', 'theme': 'sacrifice', 'r': [1600, 2100], 'text': 'Sacrifice to win.'},
  {'k': 'puzzle', 'theme': 'sacrifice', 'r': [1700, 2200], 'text': 'Sacrifice to win.'},
], practice=['sacrifice'])

lesson('u5', 'xray-quiet', 'X-rays and quiet killers', 'Attacks through pieces, and silent moves that win.', [
  {'k': 'info', 'fen': START, 'text': 'An *X-ray* attacks or defends *through* another piece. A *quiet move* makes no check or capture but creates an unstoppable threat. These are the hardest tactics to see, so train them deliberately.'},
  {'k': 'puzzle', 'theme': 'xRayAttack', 'r': [1500, 2200], 'text': 'X-ray attack.'},
  {'k': 'puzzle', 'theme': 'quietMove', 'r': [1700, 2200], 'text': 'Find the quiet killer.'},
], practice=['xRayAttack', 'quietMove'])
