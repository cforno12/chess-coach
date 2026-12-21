import type { PracticeDef } from '../pools'
import { turned } from '../variants'

/** Hand-written practice for chapters 13 to 15. Turned copies reuse a lesson's pattern on a board that looks different. */
export const late: Record<string, PracticeDef[]> = {
  'ch13-minor': [
    {
      type: 'choice',
      fen: '8/5k2/5b2/8/2P1P3/3P1K2/8/8 w - - 0 1',
      text: 'Black has a dark-squared bishop, and White\'s pawns stand on light squares. Is that good for White?',
      options: ['Yes: the bishop can never attack them', 'No: the pawns should be on dark squares'],
      answer: 0,
      explain: 'Against a bishop, put your pawns on the other colour. It can then never touch them.',
    },
    {
      type: 'choice',
      fen: '8/8/8/2Kp4/3Pk3/8/8/8 b - - 0 1',
      text: 'The same mutual zugzwang as in the lesson, but now it is **Black** to move. What happens?',
      options: ['Black must step away from d5, and White wins that pawn', 'White loses the d4 pawn', 'Nothing changes'],
      answer: 0,
      explain: 'Every king move gives up the defence of d5 or is illegal. Here, having the move is the problem.',
    },
    {
      type: 'choice',
      text: 'All the pawns are on one side of the board and the position is closed. Which minor piece is at least as good as the other?',
      options: ['The knight', 'The bishop, always'],
      answer: 0,
      explain: 'A knight is short-range, so it is happiest when all the action is in one area and the bishop has no open diagonals.',
    },
    {
      type: 'choice',
      text: 'Each side has one bishop on different colours, and White is one pawn up. What is the most likely result?',
      options: ['A draw', 'An easy win for White'],
      answer: 0,
      explain: 'Opposite-coloured bishops cannot fight for the same squares, so the defender blocks the pawns on their colour.',
    },
    {
      type: 'choice',
      text: 'What is a passed pawn?',
      options: ['A pawn with no enemy pawn in front of it or on the neighbouring files', 'A pawn that has passed the middle of the board', 'Any pawn on the seventh rank'],
      answer: 0,
      explain: 'Only pieces can stop it, which makes it the most valuable pawn in an endgame.',
    },
    {
      type: 'choice',
      text: 'What should your king do in a minor-piece endgame?',
      options: ['Come to the centre and join the fight', 'Stay behind its pawns on the back rank'],
      answer: 0,
      explain: 'With the queens gone the king is safe enough, and it is a strong piece. Activate it.',
    },
    {
      type: 'choice',
      text: 'What is zugzwang?',
      options: ['A position where any move you make worsens your position, but you have to move', 'A check that cannot be blocked', 'A draw by agreement'],
      answer: 0,
      explain: 'It mostly happens in endgames, where there are few pieces left to make harmless moves with.',
    },
    {
      type: 'choice',
      text: 'Your bishop is "bad": your own pawns stand on its colour. How do you improve it?',
      options: ['Get it outside the pawn chain, or move the pawns to the other colour over time', 'Leave it where it is', 'Trade it for a pawn'],
      answer: 0,
      explain: 'A bishop in front of its pawns can still be active. Behind them it is a tall pawn.',
    },
  ],

  'ch13-rook': [
    ...turned(
      { type: 'move', fen: '8/8/8/1P3k2/8/8/5K2/7R w - - 0 1', solution: ['Rb1'], text: '' },
      { text: (side) => `${side} to move. Put your rook behind your passed pawn.`, explain: 'From behind, the rook supports every step the pawn takes and controls more squares as it advances.' },
    ),
    ...turned(
      { type: 'sequence', fen: '4k3/7R/8/3KP3/8/8/8/r7 b - - 0 1', line: ['Ra6', 'e6', 'Ra1', 'Kd6', 'Rd1+', 'Ke5', 'Re1+'], text: '' },
      { text: (side) => `You are ${side}, a pawn down. Hold the draw: rook to your third rank first. When the pawn steps onto that rank, go to the far end of the board and check from behind.`, explain: 'That is the Philidor defence. Once the pawn has advanced, the attacking king has no shelter from checks.' },
    ),
    {
      type: 'choice',
      text: 'What is the first job of a rook in an endgame with a passed pawn?',
      options: ['Cut the enemy king off along a file or rank', 'Check the king as often as possible', 'Stay on the back rank'],
      answer: 0,
      explain: 'A king that cannot cross the line can never catch or block the pawn.',
    },
    {
      type: 'choice',
      text: 'In the Philidor defence, where does the defending rook wait at first?',
      options: ['On its own third rank, so the enemy king cannot advance', 'On the back rank', 'Behind the enemy pawn'],
      answer: 0,
      explain: 'Only when the pawn steps onto that rank does the rook leave, to check from far away.',
    },
    {
      type: 'choice',
      text: 'Your opponent has a passed pawn. Where is your rook best placed?',
      options: ['Behind it as well', 'In front of it on the promotion square', 'Next to your king'],
      answer: 0,
      explain: 'Rooks belong behind passed pawns, your own and your opponent\'s.',
    },
  ],

  'ch13-queen': [
    ...turned(
      { type: 'sequence', fen: '8/1K6/8/8/3Q4/8/4p3/5k2 w - - 0 1', line: ['Qf4+', 'Kg2', 'Qe3', 'Kf1', 'Qf3+', 'Ke1', 'Kc6'], text: '' },
      { text: (side) => `${side} to move. Check, then stop the pawn, then check again so the king has to step in front of its own pawn, and use that free move to bring your king closer.`, explain: 'Each time the king blocks its own pawn, you gain one move for your king. Repeat until your king arrives and wins the pawn.' },
    ),
    {
      type: 'choice',
      fen: 'K7/8/8/8/8/6Q1/5p2/7k w - - 0 1',
      text: 'The black king ran into the corner and left the pawn on f2. What happens if the queen takes it?',
      options: ['White wins', 'Stalemate'],
      answer: 1,
      explain: 'After the capture the king is not in check and has no square left. With a rook or bishop pawn the defender gets this trick.',
    },
    {
      type: 'choice',
      text: 'Queen against a pawn on its seventh rank, your king far away. The pawn is a centre pawn (on the d- or e-file). Usual result?',
      options: ['A win for the queen', 'A draw'],
      answer: 0,
      explain: 'Against b, d, e and g pawns the checks always force the king in front of its pawn.',
    },
    {
      type: 'choice',
      text: 'Same situation, but the pawn is on the a- or h-file. Usual result?',
      options: ['A win for the queen', 'A draw'],
      answer: 1,
      explain: 'The defending king hides in the corner, and taking the pawn would be stalemate.',
    },
    {
      type: 'choice',
      text: 'Why do you force the king onto the square in front of its own pawn?',
      options: ['It blocks the pawn, which gives your king a free move to come closer', 'It is checkmate', 'It wins the pawn at once'],
      answer: 0,
      explain: 'The pawn cannot move while its king stands on its promotion square.',
    },
    {
      type: 'choice',
      text: 'You are a pawn up in a queen ending. What must you watch out for on every move?',
      options: ['Perpetual check: keep your king sheltered', 'The 50-move rule', 'Castling rights'],
      answer: 0,
      explain: 'Queens give checks from everywhere. An exposed king can be checked forever.',
    },
  ],

  'ch14-mate3-defender': [
    ...turned(
      { type: 'sequence', fen: 'r4rk1/5Npp/8/q7/2Q5/8/5PPP/6K1 w - - 0 1', line: ['Nh6+', 'Kh8', 'Qg8+', 'Rxg8', 'Nf7#'], mate: true, text: '' },
      { text: (side) => `${side} to move. Mate in three: a double check, a queen sacrifice, and a smothered mate.`, explain: 'A double check can only be answered by a king move. Then the queen is sacrificed on a square the knight guards, the rook must take, and the knight mates.' },
    ),
    ...turned(
      { type: 'move', fen: 'r4rk1/ppp2ppp/5n2/8/6P1/3Q4/PPB2P1P/6K1 w - - 0 1', solution: ['g5'], text: '' },
      { text: (side) => `${side} to move. The queen and bishop want to mate next to the king, but a knight guards that square. Attack the defender.`, explain: 'Chase away the knight and the battery mates. Ask what stops your mate, then remove it.' },
    ),
    ...turned(
      { type: 'move', fen: 'r3n1k1/ppp2ppp/8/8/8/2Q5/PB3PPP/4R1K1 w - - 0 1', solution: ['Rxe8+'], text: '' },
      { text: (side) => `${side} to move. One knight is the only defender of the square next to the king. Remove it.`, explain: 'The rook is a fair price: after the recapture, the queen and bishop battery mates.' },
    ),
    {
      type: 'choice',
      text: 'A check would be mate if one enemy piece were not guarding the square. What are your options?',
      options: ['Capture that guard, chase it away, or lure it elsewhere', 'Forget the idea'],
      answer: 0,
      explain: 'Removing the defender turns "almost mate" into mate.',
    },
  ],

  'ch14-zwischenzug-discovered': [
    ...turned(
      { type: 'sequence', fen: 'r3k2r/1ppn1ppp/p7/1B6/8/2b5/PPP2PPP/R4RK1 w - - 0 1', line: ['Bxd7+', 'Kxd7', 'bxc3'], text: '' },
      { text: (side) => `${side} to move. Your knight has just been captured. Before recapturing, slip in a capture with check.`, explain: 'The check has to be answered, and the recapture is still there afterwards: an in-between move that wins a piece.' },
    ),
    ...turned(
      { type: 'sequence', fen: 'r7/p4ppp/5k2/8/4P3/8/PP3PBP/6K1 w - - 0 1', line: ['e5+', 'Kxe5', 'Bxa8'], text: '' },
      { text: (side) => `${side} to move. Give a pawn check that uncovers your bishop, and collect what it hits.`, explain: 'The pawn check forces the king to deal with it, and the bishop behind takes the rook.' },
    ),
    ...turned(
      { type: 'sequence', fen: 'r3k2r/ppp2ppp/3q4/8/8/3B4/PPP2PPP/R2Q1RK1 w - - 0 1', line: ['Bb5+', 'c6', 'Qxd6'], text: '' },
      { text: (side) => `${side} to move. The queens face each other with your bishop in between. Move the bishop **with check** and win the queen.`, explain: 'A quiet bishop move would let the other queen take yours first. With check, you get to capture first.' },
    ),
    {
      type: 'choice',
      text: 'What makes an in-between move work?',
      options: ['It is forcing, so the opponent must answer it, and your original move is still there afterwards', 'It is quiet and hard to see'],
      answer: 0,
      explain: 'Checks and bigger threats are the usual in-between moves.',
    },
  ],

  'ch14-sacrifices': [
    ...turned(
      { type: 'sequence', fen: '3r2k1/5ppp/3q4/8/8/8/5PPP/3QR1K1 w - - 0 1', line: ['Qxd6', 'Rxd6', 'Re8#'], text: '' },
      { text: (side) => `${side} to move. One enemy rook protects the queen and guards the back rank. Overload it.`, explain: 'If the rook recaptures, the back rank is unguarded and the other rook mates. If it does not, you are a queen up.' },
    ),
    ...turned(
      { type: 'sequence', fen: '3q2k1/5pp1/8/4N3/8/8/5PP1/6KR w - - 0 1', line: ['Rh8+', 'Kxh8', 'Nxf7+', 'Kg8', 'Nxd8'], text: '' },
      { text: (side) => `${side} to move. Sacrifice the rook to drag the king into the corner, then fork the king and queen.`, explain: 'Attraction: the king is lured onto the square where the knight fork hits it.' },
    ),
    {
      type: 'choice',
      text: 'What is deflection?',
      options: ['Forcing a defender away from the piece or square it protects', 'Luring the king onto a bad square', 'Moving a piece to uncover an attack'],
      answer: 0,
      explain: 'Attraction lures a piece onto a square; deflection drags it off one.',
    },
    {
      type: 'choice',
      text: 'What is attraction?',
      options: ['A sacrifice that lures an enemy piece, often the king, onto a square where a tactic hits it', 'Trading your queen for a rook', 'Attacking two pieces at once'],
      answer: 0,
      explain: 'Once the piece stands there, a fork, pin or mate follows.',
    },
    {
      type: 'choice',
      text: 'When is a piece overloaded?',
      options: ['When it has two defensive jobs and can only do one of them', 'When it is attacked twice', 'When it has moved more than three times'],
      answer: 0,
      explain: 'Make it carry out one job, and the other one fails.',
    },
  ],

  'ch15-minor': [
    ...turned(
      { type: 'move', fen: 'r2q1rk1/pp1nbppp/3p4/4p3/4P3/2N5/PPP2PPP/R1BQ1RK1 w - - 0 1', solution: ['Nd5'], text: '' },
      { text: (side) => `${side} to move. One central square can never be attacked by an enemy pawn. Put your knight on that outpost.`, explain: 'From an outpost a knight cannot be chased away by pawns, and it controls squares deep in the enemy camp.' },
    ),
    {
      type: 'choice',
      fen: '6k1/pp3ppp/4p3/3pP3/3P1P2/2P1B3/PP4PP/6K1 w - - 0 1',
      text: 'Is White\'s bishop good or bad?',
      options: ['Good', 'Bad: White\'s own centre pawns stand on its colour and block it'],
      answer: 1,
      explain: 'A bishop is "bad" when its own fixed pawns sit on the squares it travels on.',
    },
    {
      type: 'choice',
      text: 'Why is the bishop pair an advantage?',
      options: ['Together the two bishops cover both colours at long range', 'They protect each other', 'It is not an advantage'],
      answer: 0,
      explain: 'It shines most in open positions.',
    },
    {
      type: 'choice',
      text: 'Your opponent has the bishop pair. Which structure takes the sting out of it?',
      options: ['A closed one, with pawns fixed where they block the bishops', 'An open one'],
      answer: 0,
      explain: 'Keep the position closed and the bishops have nowhere to go.',
    },
    {
      type: 'choice',
      text: 'Where is a knight weakest?',
      options: ['On the edge or in a corner', 'In the centre'],
      answer: 0,
      explain: '"A knight on the rim is dim": in the corner it controls only two squares.',
    },
    {
      type: 'choice',
      text: 'Should you trade your bishop for an enemy knight whenever you can?',
      options: ['Yes, three for three', 'No, not without a reason: bishops are usually slightly more useful as the board opens'],
      answer: 1,
      explain: 'Trade when it gains something, such as removing a key defender or wrecking the pawns.',
    },
  ],

  'ch15-heavy': [
    ...turned(
      { type: 'move', fen: '6k1/ppp2pp1/7p/8/8/8/PPP2PPP/R5K1 w - - 0 1', solution: ['Rd1', 'Re1'], text: '' },
      { text: (side) => `${side} to move. Put your rook on an open file.`, explain: 'A file with no pawns lets the rook see all the way into the enemy position.' },
    ),
    ...turned(
      { type: 'move', fen: '6k1/ppp2pp1/7p/8/8/8/PPP2PPP/3R2K1 w - - 0 1', solution: ['Rd7'], text: '' },
      { text: (side) => `${side} to move. Use the open file: invade on the seventh rank.`, explain: 'On the seventh rank the rook attacks the pawns from the side, where they are hardest to defend.' },
    ),
    {
      type: 'choice',
      text: 'What does doubling rooks mean?',
      options: ['Lining both rooks up on the same file, one behind the other', 'Trading both rooks', 'Putting one rook on each wing'],
      answer: 0,
      explain: 'Doubled on an open file, they control it completely.',
    },
    {
      type: 'choice',
      text: 'Why is the queen usually kept back in the opening?',
      options: ['Every cheaper piece that attacks her gains a move', 'She cannot move before move ten', 'She is weak in the opening'],
      answer: 0,
      explain: 'She is too valuable to be chased around while the other pieces develop.',
    },
    {
      type: 'choice',
      text: 'When is the queen at her most dangerous?',
      options: ['Combined with another piece, such as a bishop battery or a knight near the king', 'Alone, far from the other pieces', 'On her starting square'],
      answer: 0,
      explain: 'Most mates are delivered by the queen with help.',
    },
  ],

  'ch15-trading': [
    {
      type: 'choice',
      text: 'You are a clear piece ahead. What is your trading policy?',
      options: ['Trade pieces: the fewer remain, the more your extra piece counts', 'Avoid all trades', 'Trade only pawns'],
      answer: 0,
      explain: 'Simplify into an endgame where the extra piece decides.',
    },
    {
      type: 'choice',
      text: 'You are a piece behind. What is your trading policy?',
      options: ['Avoid piece trades and keep the position complicated', 'Trade everything'],
      answer: 0,
      explain: 'Every trade brings the opponent closer to an easy endgame.',
    },
    {
      type: 'choice',
      text: 'You are attacking the enemy king with several pieces. Your opponent offers to trade queens. Usually…',
      options: ['Decline: the attack needs the queen', 'Accept: equal trades are always fine'],
      answer: 0,
      explain: 'Trading attackers is how the defender gets relief.',
    },
    {
      type: 'choice',
      text: 'You are under attack. Which trade helps you most?',
      options: ['Trading off the attacking pieces, especially the queen', 'Trading your defenders for pawns'],
      answer: 0,
      explain: 'Remove the attackers and the attack is over.',
    },
    {
      type: 'choice',
      text: 'You are a pawn up in an endgame. What should you trade?',
      options: ['Pieces, not pawns', 'Pawns, not pieces'],
      answer: 0,
      explain: 'With fewer pieces the extra pawn is harder to stop. With fewer pawns there is less to win with.',
    },
    {
      type: 'choice',
      text: 'You can trade your bad bishop, blocked by your own pawns, for the opponent\'s active bishop. Should you?',
      options: ['Yes: your worst piece for their best one is a good deal', 'No, never trade bishops'],
      answer: 0,
      explain: 'An even trade on paper can be a big gain on the board.',
    },
    {
      type: 'choice',
      text: 'Your pieces are cramped for lack of space. Trades are…',
      options: ['Good for you', 'Bad for you'],
      answer: 0,
      explain: 'Fewer pieces need fewer squares.',
    },
    {
      type: 'choice',
      text: 'Before you start an exchange, what should you check?',
      options: ['Whether an in-between move, yours or theirs, changes the result', 'Nothing, a trade is a trade'],
      answer: 0,
      explain: 'Count the whole sequence, including checks that can be slipped in.',
    },
  ],

  'ch15-checklist': [
    {
      type: 'choice',
      text: 'Your opponent has just moved. What do you ask first?',
      options: ['What does my opponent want?', 'Can I trade queens?', 'What is my plan?'],
      answer: 0,
      explain: 'Their last move tells you what they threaten or prepare. Miss it and nothing else matters.',
    },
    {
      type: 'choice',
      text: 'After the opponent\'s idea, what comes next on the checklist?',
      options: ['Checks, captures and attacks, for both sides', 'Improving your worst piece', 'Pushing a pawn'],
      answer: 0,
      explain: 'Forcing moves first: they are where games are won and lost.',
    },
    {
      type: 'choice',
      text: 'There are no forcing moves and nothing is threatened. What kind of move do you look for?',
      options: ['An improving move: a better square for a piece, a rook to an open file, more space', 'A random pawn push', 'A sacrifice'],
      answer: 0,
      explain: 'When nothing is happening, make your worst piece better.',
    },
    {
      type: 'choice',
      text: 'You see a check. What do you do with it?',
      options: ['Work out what follows: does it lead somewhere, or does it just drive the king to a better square?', 'Play it at once, checks are always good'],
      answer: 0,
      explain: 'A pointless check can help the opponent.',
    },
    {
      type: 'choice',
      text: 'Which step finds targets for a long-term plan?',
      options: ['Looking for weaknesses: loose pieces, weak pawns and holes', 'Counting the material', 'Looking at the clock'],
      answer: 0,
      explain: 'Weaknesses tell you where to aim when there are no tactics.',
    },
    {
      type: 'choice',
      text: 'You have chosen a move. What is the last thing to do before playing it?',
      options: ['Check that it does not hang a piece or allow a tactic', 'Nothing, just play it'],
      answer: 0,
      explain: 'A quick blunder check catches most of the mistakes that lose games.',
    },
    {
      type: 'choice',
      text: 'Put the checklist in order.',
      options: ['Opponent\'s idea; checks, captures, attacks; weaknesses; improve my position', 'Improve my position; checks; opponent\'s idea; weaknesses', 'Checks; trade queens; improve'],
      answer: 0,
      explain: 'Defence first, then forcing moves, then targets, then improvement.',
    },
  ],
}
