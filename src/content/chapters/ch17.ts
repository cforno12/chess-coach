import { bookChapter } from '../book/chapter'

/* "How to Reassess Your Chess", Part Two, chapter "Bishops / Speed Demons of the Diagonals" (pp. 54–76), with its tests
   (answers pp. 443–455).
   Positions and moves come from the book's diagrams; the explanations are paraphrased study notes. The content is that
   of chapters/part2.js in cforno12/reassess-chess, so a correction belongs in both places. Three things differ: the text
   for a passed test no longer names the next chapter of the book, the exercises on diagrams 49, 51, 56 and 63 don't
   name the idea behind the move, and each bishop to sort in "Active, useful or Tall-Pawn?" comes with its own position.
   The idea is explained once the move is found, not in the question, the title or the card before it. On diagram 56,
   17.Bf3 is accepted too. */

const D = {
  d48: 'r1bq1rk1/pp1nbppp/2pp1n2/4p3/P1BPP3/2N2N2/1PP2PPP/R1BQR1K1 b - - 0 1',
  d49: 'r4rk1/pp2qn1p/3p2p1/5p2/2P1p3/1P2P2P/P2RBPP1/Q2R2K1 w - - 0 1',
  d50: '7k/6p1/5pBp/3Pp3/3p4/2p5/1p5K/8 w - - 0 1',
  d51: 'r2q1rk1/pb2bpp1/1pnpp2p/4P3/3P4/P1PB1N2/4QPPP/R1B2RK1 w - - 0 1',
  d52: 'r1b1k2r/p1qp1ppp/1p2pn2/8/3QP3/2P1BP2/P1P3PP/R3KB1R w KQkq - 0 11',
  d53: '5rk1/1p1b1rp1/p1n1p2p/3p3q/1P1P4/P2B1N1P/3QRPP1/4R1K1 w - - 0 1',
  d55: '8/8/8/7p/pkp3pP/5pP1/1PK2P1B/8 b - - 0 1',
  d56: 'r2q1rk1/1p1b1pbp/p1np2p1/2pNpPPn/2P1P3/3PB2P/PP2N1BK/R2Q1R2 w - - 3 17',
  d57: 'r3k2r/pp1qbp1p/1np1p1b1/5p2/3P3N/1BP2QP1/PP1B1P1P/R4RK1 w kq - 0 16',
  d58: '1k1r4/ppr2p2/2pqp1b1/4Rp1p/1PBP3P/2P2QP1/P4P2/4R1K1 w - h6 0 26',
  d59: 'r2qr1k1/pp3pbp/3p1np1/3Pp1B1/3pP3/3P2P1/PP1Q1PBP/R4RK1 w - - 2 14',
  d60: 'r3r1k1/pp1n2bp/1q1p1ppB/3PpP2/3pP3/3P2P1/PP1Q2BP/2R2RK1 b - - 1 17',
  d61: '8/4K1B1/2k3p1/1pP3Pb/pP3B1P/P1B5/5B2/8 w - - 0 1',
  d62: '8/4K2b/2k1p3/1pP1P3/pP1P4/P7/7B/8 b - - 0 1',
  d63: '7b/p3kp2/1p1pn3/3B4/3PP3/1P1K2P1/P3N3/8 w - - 0 29',
  d64: '5rk1/3R1pp1/7p/p3P3/PbB1KP2/1P4P1/7P/8 b - - 0 1',
  d65: '6k1/5pp1/7p/p3P3/PbB1KP2/1P4P1/7P/8 b - - 0 1',
  d66: 'r2qnrk1/5pbp/2npb1p1/p1pNpP2/1pP1P3/1P1PB1PP/P2QNRB1/1R4K1 b - - 0 1',
  d67: '4r1k1/pp2rpbp/3q2p1/2p5/8/5B2/PPQ2PPP/3R1RK1 b - - 5 21',
  d68: 'r1q3k1/1b3pbp/p1p2np1/1pPpr3/1P6/2N3P1/P1QBPPBP/1R1R2K1 w - - 0 21',
  d69: 'b6k/4b1pp/p1q5/1pp5/4pB2/8/PPP2PPP/RN2R1K1 w - - 0 21',
  d70: 'r5rk/pp1b1n1p/8/3qPpp1/3P4/PP1Q1N1P/1B5K/4RR2 w - - 0 1',
  d71: 'r2q1rk1/p2b1n2/np1p2p1/2pPp1pp/2P1P3/P1NBQP2/1P1N2PP/1R3RK1 w - - 0 1',
  d72: 'r1r5/pb2kp1p/1pn1p1p1/8/3P4/3BPN2/P3KPPP/1RR5 w - - 4 17',
}

// The first lesson's line 1…c5 2.dxe5, up to the position where White's c4-bishop has a2–g8 to itself.
const FIRE_BREATHER = ['c5', 'dxe5', 'Nxe5', 'Nxe5', 'dxe5', 'Qe2']

// Daniel S–metapuff from Diagram 59 to the position before 17.Bh6.
const METAPUFF = ['Rac1', 'Qb6', 'f4', 'Nd7', 'f5', 'f6']

const RULE = (kind: string, text: string) => `<p class="rule"><b>${kind}</b>${text}</p>`

export default bookChapter({
  id: 'bishops',
  num: 17,
  part: 2,
  title: 'Bishops',
  blurb: 'How to tell active, useful and bad bishops apart, how to put a lazy one to work, and who gains from opposite-coloured bishops.',
  pages: 'pp. 54–76',
  lessons: [

  /* ───────────── BISHOPS 1: TYPES ───────────── */
  { id: 'bishop-types', title: 'Active, useful or Tall-Pawn', pages: 'pp. 54–56', steps: [
    { t: 'read', fen: D.d48, orient: 'b', title: 'Speed demons of the diagonals',
      body: `<p>Knights slowly hop and leap to where they want to go. A bishop roars across the board in a single move: a little Formula 1 racecar that makes anything stepping onto its diagonal potential road-kill.</p>
<p>Silman no longer uses “good” and “bad” bishops. Those terms confuse: a bad bishop can be active and very strong, or a critically useful defender. So the book calls a bishop:</p>
<ul><li><b>Active</b> if it’s outside the pawn chain and/or on a reasonably clutter-free diagonal (pieces aren’t clutter).</li>
<li><b>Useful</b> if it’s doing an important defensive or dynamic job. It can be ugly to look at, but without it your position would be in serious trouble.</li>
<li>a <b>Tall-Pawn</b> if it serves no useful function and is trapped behind its own pawns: an overgrown pawn that, sadly, can’t become a queen.</li></ul>` },
    { t: 'choice', multi: true, fen: D.d48, orient: 'b', title: 'Which bishops are active?',
      q: 'Black to move. Which bishops does Silman count as active here? Tick all that apply.',
      opts: [
        { x: 'White’s c4-bishop, eyeing the f1–a6 and a2–g8 diagonals', ok: true },
        { x: 'White’s c1-bishop, patrolling the c1–h6 diagonal', ok: true },
        { x: 'Black’s c8-bishop on c8–h3, since the d7-knight can step aside', ok: true },
        { x: 'Black’s e7-bishop, which sweeps the long f8–a3 diagonal', fb: 'Black’s own d6-pawn blocks that diagonal. The bishop still eyes d8–h4 and supports d6, so it’s far from a Tall-Pawn, but it isn’t active yet.' } ],
      after: { arrows: [['c4','g8','g'],['c4','a6','g'],['c1','h6','g'],['c8','h3','g']], marks: { e7: 'y', d6: 'y' },
        text: 'Three are active. The e7-bishop is blocked by d6, but it keeps an eye on d8–h4 and gives d6 solid support. It could become something special after …d6–d5 frees f8–a3, or if White ever plays dxe5, since …dxe5 would unlock it.' } },
    { t: 'choice', fen: D.d48, orient: 'b', title: 'Why so lively?',
      q: 'Why are all four bishops at least reasonably active?',
      opts: [
        { x: 'The center is fluid and can open further if pawns are exchanged', ok: true },
        { x: 'All the center pawns stand on dark squares, out of the light bishops’ way', fb: 'White’s e4-pawn and Black’s c6-pawn stand on light squares. It’s the fluid center that keeps every bishop alive.' },
        { x: 'Both kings have castled, so the bishops can roam without defensive duties', fb: 'Castling isn’t what decides it. A bishop lives or dies by the pawns on its diagonals, and here the pawn center can still open up.' } ],
      after: { text: 'A bishop can become active at the drop of a hat, and an innocent-looking pawn exchange (dxe5) can turn a dormant enemy piece into an active one. But a couple of poor moves can change everything.' } },
    { t: 'line', fen: D.d48, orient: 'b', title: 'Two poor moves',
      lines: [
        { name: 'The game of errors', moves: [
          'c5?|I’m sure the e7-bishop didn’t appreciate this move, says Silman. It also turns d5 into a gaping hole.',
          'd5?|White is oblivious to the needs of his minor pieces too: with one push the d5-hole is plugged and the c4-bishop is blocked. Talk about self-defeating!' ] },
        { name: 'Instead: 2.dxe5', moves: [
          'c5', 'dxe5', 'Nxe5', 'Nxe5', 'dxe5',
          'Qe2|Black is left with the hole on d5, the e7-bishop’s potential is greatly reduced, and White’s light-squared bishop is a real fire breather on a2–g8.' ] } ] },
    { t: 'read', fen: D.d48, orient: 'b', title: 'Look after your bishops',
      body: RULE('Rule', 'Bishops are usually strongest in open positions. The fewer pawns in a bishop’s way, the greater its scope.') +
        RULE('Rule', 'Every time you move a pawn, check how it affects the activity of your bishops! Turning an open position into a closed one has a serious effect on them, so train yourself to always take their health into account.') +
        '<p>Silman tried clicking his Birkenstocks together and repeating “There’s nothing like an active Bishop.” When he opened his eyes, the bishop was still sitting there doing nothing. An inactive bishop stays inactive unless you do something about it: bishop-awareness (knowledge) plus willpower.</p>' }
  ]},

  /* ───────────── BISHOPS 2: ACTIVE ───────────── */
  { id: 'active-bishop', title: 'Put the lazy bishop to work', pages: 'pp. 56–58', steps: [
    { t: 'square', fen: D.d49, title: 'MrSchlock–purplecoyote, Internet 2006',
      body: `<p>A student of Silman’s was playing White. Here he stopped and thought: “I have pressure against d6 but it’s defended by the knight and the rooks will soon come to its defense too. My bishop isn’t doing anything…” Then he remembered how Silman constantly yells at him about letting his pieces stay out of play, got really angry, and thought: “Not this time!”</p>`,
      q: 'Where would the e2-bishop be incredibly active? Click the square.',
      ok: ['c4'],
      near: { d3: 'Black’s e4-pawn covers d3.', f3: 'Black’s e4-pawn covers f3.', f1: 'That’s a retreat, not a job.' },
      nudge: 'Look along the a2–g8 diagonal. Something of White’s own is standing on the square.',
      after: { arrows: [['e2','c4','g']], marks: { c4: 'g' },
        text: 'c4, where White’s own pawn stands. From there the bishop would be incredibly active.' } },
    { t: 'move', fen: D.d49, title: 'Not this time!',
      q: 'White to move. Find the strongest move.',
      seq: [ { ok: ['c5'], hints: ['Which square does the e2-bishop dream of?', 'Clear the way for the bishop, even if it costs a pawn.'] } ],
      after: { arrows: [['e2','c4','g'],['d2','d7','g']],
        text: '1.c5! The kind of move that makes teachers proud: the slacker on e2 will jump to c4, and the pawn sacrifice also blows open the d-file for the doubled rooks.' } },
    { t: 'line', fen: D.d49, pre: ['c5'], title: 'From lump of wood to slayer',
      lines: [
        { name: '1…dxc5??', moves: [
          'dxc5??|This leads to annihilation.', 'Rd7', 'Qe8', 'Bc4', 'Rb8', 'Qf6', 'b5',
          'Be6|White’s pieces work together beautifully, and the bishop has gone from a useless lump of wood on e2 to a slayer of all things on e6. Black resigned.' ] },
        { name: '1…Rad8', moves: [
          'Rad8|Black had to try this.', 'cxd6', 'Rxd6', 'Rxd6', 'Nxd6', 'Qd4', 'Nf7',
          'Qxa7|White’s extra pawn, combined with Black’s loose king, should ensure victory.', 'Ne5',
          'Ba6|If this tactic weren’t there, White would play 6.Rd5 with a huge advantage.', 'Rf7', 'Qb8+', 'Kg7', 'Bxb7', 'Qc7', 'Qxc7', 'Rxc7', 'Bd5', 'Rc2', 'b4', 'Nd3',
          'Bb3|White is winning.' ] },
        { name: '2…Nxd6', moves: ['Rad8', 'cxd6', 'Nxd6', 'Qd4', 'a6', 'Bc4+', 'Nxc4', 'Qxd8', 'Rxd8', 'Rxd8+', 'Kf7', 'R1d7|Game over.'] } ] },
    { t: 'move', fen: D.d50, title: 'Ruler of the b1–h7 diagonal',
      body: '<p>An active bishop can do two more things for you. Here’s the first, in a highly exaggerated position.</p>',
      q: 'White to move and win.',
      seq: [ { ok: ['d6'], hints: ['Black’s passed pawns all have to cross the b1–h7 diagonal.', 'Run with your own passed pawn.'] } ],
      after: { marks: { b1: 'g', c2: 'g', d3: 'g', d8: 'y' },
        text: 'An active bishop stops enemy passed pawns from a distance. This one stamps the whole b1–h7 diagonal with its authority: nothing may safely step there. Meanwhile White’s lone pawn waltzes to d8 and makes a new queen.' } },
    { t: 'move', fen: D.d51, title: 'A more everyday position',
      q: 'White to move. Find the strongest move.',
      seq: [ { ok: ['Qe4'], hints: ['Aim at h7.', 'Line the queen up behind the bishop.'] } ],
      after: { arrows: [['e4','h7','g']],
        text: '1.Qe4! A common but important idea, and the second thing an active bishop can do for you: the queen uses it as a catapult (usually called a battery, a term Silman avoids because it reminds him of a marital debacle) to land deep and decisively on h7. It’s also known as “riding the Bishop’s vapors.”' } },
    { t: 'line', fen: D.d51, pre: ['Qe4'], title: 'Riding the vapors',
      lines: [
        { name: '1…f5', moves: [
          'f5', 'exf6|2.exf6 e.p.', 'Rxf6', 'Re1', 'Na5|There’s no real defense.', 'Qh7+', 'Kf7', 'Bg5!',
          'Qg8|Black has nothing better.', 'Bxf6', 'Qxh7', 'Bxh7', 'Bxf6', 'Be4|Black doesn’t have enough compensation for the lost Exchange.' ] },
        { name: '1…g6', moves: [
          'g6|No salvation here.', 'Bxh6', 'Nxe5|This makes a bad situation worse.', 'Qxb7', 'Nxd3', 'Qa6', 'Nb2', 'Bxf8', 'Bxf8',
          'Rfb1|Black loses the knight, leaving White an extra rook.' ] },
        { name: '3…Qd7', moves: [
          'f5', 'exf6', 'Rxf6', 'Re1', 'Qd7|Trying to hold on to e6 falls on its face.', 'Qh7+', 'Kf7',
          'Bg5!|(5…Rxf3 6.Bg6+ Kf8 7.Qh8 is mate.)', 'hxg5', 'Nxg5+', 'Ke8', 'Qg8+', 'Rf8', 'Nxe6', 'Rxg8',
          'Bg6|This would make Black’s toes curl. (7…Bf8 8.Nxe6 is a mercy killing.)' ] },
        { name: '5…hxg5', moves: [
          'f5', 'exf6', 'Rxf6', 'Re1', 'Na5', 'Qh7+', 'Kf7', 'Bg5!', 'hxg5', 'Nxg5+', 'Ke8', 'Nxe6', 'Rxe6', 'Qg8+', 'Kd7', 'Qxe6+', 'Kc7',
          'Qxe7+|No hope at all.' ] } ] }
  ]},

  /* ───────────── BISHOPS 3: USEFUL ───────────── */
  { id: 'useful-bishop', title: 'Useful beats pretty', pages: 'pp. 58–62', steps: [
    { t: 'square', fen: D.d52, title: 'Volokitin–Pelletier, Biel 2005',
      body: `<p>Active bishops are nice, but at times they merely claim domination of unimportant real estate. The dream bishop is both useful and active.</p>
<p>White’s e3-bishop is active, eyeing two diagonals. But g1–a7 is blocked (“the b6-pawn is a rock”), and c1–h6 has nothing to do with the battle for the central dark squares.</p>`,
      q: 'Which square is screaming for the bishop’s attention? Click it.',
      ok: ['d6'],
      near: { c5: 'Black’s b6-pawn covers c5.', d4: 'White’s queen already sits there.' },
      nudge: 'Look for a central dark square that no Black pawn can ever cover.',
      after: { marks: { d6: 'r' },
        text: 'd6. White’s potential dark-square control is offset by his weak c-pawns, so Black has chances too. But it’s up to White to milk his positive imbalances for all they’re worth.' } },
    { t: 'move', fen: D.d52, title: 'Twenty-six minutes',
      q: 'After 26 minutes’ thought, Volokitin played the most principled move. Find it.',
      seq: [ { ok: ['Bc1'], hints: ['The bishop is on the wrong diagonal for d6.', 'Step back, so it can come again via a3.'] } ],
      after: { arrows: [['e3','c1','g'],['c1','a3','g'],['a3','d6','g']],
        text: '11.Bc1! heading for a3 and, ultimately, d6. Now Black has to be very careful that his king doesn’t get stuck in the center.' } },
    { t: 'line', fen: D.d52, pre: ['Bc1'], title: 'Active, and now useful',
      lines: [
        { name: 'Game', moves: [
          'e5!|A fine move: it stops e4–e5 ideas and chases White’s queen off its powerful central post.',
          'Qd2', 'O-O', 'Ba3', 'Re8', 'Bb5',
          'a6|14…Re6! 15.c4 Bb7 16.0-0-0 would have been more or less equal.',
          'Bd6|The bishop has arrived.', 'Qa7', 'Bc4', 'b5', 'Bb3', 'Bb7', 'O-O-O', 'a5', 'a3', 'Rac8', 'g4', 'Rc6', 'g5', 'Nh5', 'Bxe5', 'Qc5', 'Qxd7', 'Qxe5', 'Bxf7+', 'Kf8', 'Bxe8', 'Rc7', 'Qd8', 'Qf4+', 'Kb1', 'Rc8',
          'Qb6|1–0.' ] },
        { name: '11…Qc5?', moves: [
          'Qc5?', 'Qxc5', 'bxc5', 'Ba3', 'd6', 'O-O-O', 'Ke7', 'e5', 'dxe5', 'Bxc5+', 'Ke8', 'Bb5+', 'Bd7', 'Rxd7', 'Nxd7', 'Rd1', 'Rd8',
          'c4|Volokitin’s analysis: “with the idea of Ba4, Ba3, c5 and c6 and wins.”' ] },
        { name: '11…Bb7?', moves: [
          'Bb7?', 'Ba3', 'Rc8', 'c4', 'Ba6', 'e5', 'Ng8', 'Bd3!', 'Bxc4', 'O-O', 'Bxd3',
          'cxd3|Black’s lack of development and central king leave him with serious long-term difficulties.' ] } ] },
    { t: 'read', fen: D.d52, pre: ['Bc1'], arrows: [['c1','a3','g'],['a3','d6','g']], title: 'Style vs. substance',
      body: RULE('Rule', 'An active bishop might look good, but a useful bishop trades style for substance: it addresses the deeper needs, both dynamic and defensive, of the position.') +
        '<p>A useful bishop can also be purely defensive, as the next game shows.</p>' },
    { t: 'choice', multi: true, fen: D.d53, title: 'Gamera16–MrSchlock, Internet 2006',
      body: `<p>You’d think White stands better. His bishop is far more active than Black’s silly-looking one, the e6-pawn is weak on an open file facing a pair of rooks, e5 is a gaping wound in the middle of the board, and it’s White’s move.</p>`,
      q: 'Why isn’t White simply better? Tick all that apply.',
      opts: [
        { x: 'Black threatens …Rxf3, shattering White’s king position', ok: true },
        { x: 'White’s d4-pawn isn’t as safe as it looks', ok: true },
        { x: 'Black’s ugly d7-bishop single-handedly keeps e6 intact', ok: true },
        { x: 'White’s active bishop is guarding both e5 and d4', fb: 'It proudly rules the b1–h7 diagonal, but neither e5 nor d4 is on it. It helps with none of White’s problems.' },
        { x: 'White’s rooks will win the e6-pawn next move', fb: 'Black’s d7-bishop defends it: one bishop is holding off two enemy rooks.' } ],
      after: { arrows: [['d7','e6','g'],['f7','f3','r']],
        text: 'One bishop is holding off two rooks. And once e6 is no longer in peril, that “inactive” piece can emerge via …Bb5, …Ba4, …Bd7–e8–g6 or …Bd7–e8–h5. White can avoid …Rxf3 with 1.Re3 or 1.Ne5.' } },
    { t: 'line', fen: D.d53, title: 'The defender becomes an attacker',
      body: '<p>The book’s main line follows the game to 5…Qh5, then continues with Silman’s analysis of 6.Kh2. The second tab shows what actually happened.</p>',
      lines: [
        { name: 'Silman’s line', moves: [
          'Ne5|(1.Re3 runs into 1…Rxf3!, see the last tab.)', 'Nxe5|Not 1…Nxd4? 2.Bg6 Nxe2+ 3.Rxe2.',
          'Rxe5|2.dxe5 makes no sense: it fills the hole on e5, turns the d5-pawn into a passer and blocks both rooks. Make moves that do good things for your position, not for your opponent’s!',
          'Qh4', 'R1e2', 'Qf4', 'R5e3', 'Qg5', 'g3', 'Qh5',
          'Kh2|From here it’s analysis: the game went 6.f4 (second tab).', 'e5', 'dxe5|Not 7.Rxe5?? Qxh3+ 8.Kg1 Bg4.', 'Qxh3+', 'Kg1', 'd4',
          'Re4|(9.e6 dxe3 10.exf7+ Rxf7 11.Rxe3 Bc6 12.Be4 Bxe4 13.Rxe4 Qf5 peters out to equality.)', 'Rf3', 'Bc4+', 'Kh8', 'Qe1', 'd3', 'Rd2',
          'Bc6|Once a useful defender, now Black’s bishop has morphed into a fierce attacker!',
          'Rh4', 'Qf5', 'Bxd3', 'Rxd3', 'Rf4', 'Qh3', 'Rxf8+', 'Kh7', 'f3', 'Rxd2', 'Qxd2', 'Qxg3+', 'Qg2', 'Qe1+|The book’s line ends in a draw.' ] },
        { name: 'The game', moves: [
          'Ne5', 'Nxe5', 'Rxe5', 'Qh4', 'R1e2', 'Qf4', 'R5e3', 'Qg5', 'g3', 'Qh5',
          'f4|In the actual game White set a trap…', 'Qxh3??|…and Black fell right into it. 6…g5 was correct, with mutual chances in a complex battle.',
          'Rh2|“Here I was hit by that ‘I’m going to vomit’ feeling I always get when I realize I’ve hung my face,” said MrSchlock.', 'Qg4', 'Rh4|1–0, since the queen is lost.' ] },
        { name: '1.Re3', moves: [
          'Re3', 'Rxf3!|MrSchlock had missed this idea earlier, when he blitzed a move to save time; he insisted he wouldn’t miss it again.',
          'Rxf3', 'Rxf3', 'Be2', 'Rxf2', 'Kxf2', 'Qh4+', 'Kg1', 'Qxd4+', 'Qxd4',
          'Nxd4|With two good center pawns for the Exchange, Black has no reason to be unhappy.' ] } ] }
  ]},

  /* ───────────── BISHOPS 4: TALL-PAWN ───────────── */
  { id: 'tall-pawn', title: 'The Tall-Pawn', pages: 'pp. 62–65', steps: [
    { t: 'move', fen: D.d55, orient: 'b', title: 'The entombed bishop',
      body: '<p>The worst Tall-Pawns are entombed bishops. In the middlegame or the endgame, the side with one is in effect playing a piece down. Here White’s h2-bishop is a true nightmare.</p>',
      q: 'Black to move. His only concern is getting his king to e2, where it can vacuum up White’s kingside pawns, and there’s only one way. Find it.',
      seq: [ { ok: ['c3'], hints: ['Black’s a-pawn could become an outside passed pawn.', 'A pawn sacrifice drags White’s king away.'] } ],
      after: { text: '1…c3! turns the a4-pawn into an outside passed pawn. Once White’s king is forced to the a-file to capture it, Black’s king has a clear path to e2.' } },
    { t: 'line', fen: D.d55, pre: ['c3'], orient: 'b', title: 'The road to e2',
      lines: [
        { name: '3.Bg1', moves: ['bxc3+', 'Kc4', 'Bg1', 'a3', 'Bh2', 'a2', 'Kb2', 'a1=Q+', 'Kxa1', 'Kxc3', 'Kb1', 'Kd2', 'Bg1', 'Ke2', 'Kc1', 'Kf1', 'Kd2', 'Kxg1', 'Ke3', 'Kg2|…and f2 falls.'] },
        { name: '3.Kb2', moves: ['bxc3+', 'Kc4', 'Kb2', 'a3+', 'Kxa3', 'Kxc3', 'Ka4', 'Kd3', 'Kb4', 'Ke2', 'Bg1', 'Kf1|0–1.'] } ] },
    { t: 'move', fen: D.d56, title: 'Daniel S–Gong, ICC 2007',
      body: '<p>Silman taught his student Daniel S the Botvinnik setup in the English Opening and pointed out a typical device. To his surprise, it turned up in many of Daniel’s blitz games and reeled in one point after another. Here Black has badly misplayed the opening.</p>',
      q: 'White to move. What’s the device?',
      seq: [ { ok: ['f6'], alt: { Bf3: 'Daniel played this too, one move later. The device comes first.' },
        hints: ['Which Black piece could White bury for the rest of the game?', 'A pawn can attack the g7-bishop, and its only retreat is h8.'] } ],
      after: { marks: { h8: 'r' },
        text: '17.f6 forces the bishop to h8, where it lies like someone buried alive for the rest of the game: the most common kind of entombed bishop. With, in effect, a piece more, White can play anywhere: 17…Bh8 18.Bf3 Nf4 19.Bxf4 exf4 20.Nexf4 Ne5 21.Ne7+, 1–0.' } },
    { t: 'choice', multi: true, fen: D.d57, title: 'Grischuk–Bauer, Port Barcares 2005',
      body: '<p>Entombed bishops are the exception. The most common Tall-Pawns are simply trapped behind, and blocked by, their own pawns.</p>',
      q: 'White to move. Why is Black’s g6-bishop a Tall-Pawn? Tick all that apply.',
      opts: [
        { x: 'It can’t emerge on h5, which White’s queen controls', ok: true },
        { x: 'Escaping to f7 or e8 via …f7–f6 would leave e6 a seriously weak target', ok: true },
        { x: 'White’s queen pins it against Black’s king', fb: 'There’s no pin: the f3-queen shares no line with the bishop and the king. It does keep h5 under wraps, though.' },
        { x: 'White can win it at once with h2–h4–h5', fb: 'Not at once: White’s own knight stands on h4. Ng2 first prepares h4–h5 to torment the bishop, but that’s a plan, not a trap.' } ],
      after: { marks: { g6: 'r', h5: 'y', e6: 'y' },
        text: 'It can’t come out on h5, and if it tries for f7 or e8 (not great squares either), the e6-pawn turns into a weak target. It really does look like a Tall-Pawn, doesn’t it?' } },
    { t: 'line', fen: D.d57, title: 'Kill the counterplay first',
      body: '<p>White isn’t in any hurry. First he kills Black’s counterplay (why let a tied-up opponent shed his chains?), then he prepares his own decisive queenside breakthrough.</p>',
      lines: [
        { name: 'Game', moves: [
          'Ng2|Stopping …Bxh4, heading for f4, and preparing h2–h4–h5 to torment the bishop.', 'Nd5', 'Nf4', 'O-O-O',
          'Rfe1|The rook eyes e5 and rules out …f7–f6 right away.', 'Nxf4', 'Bxf4', 'Bd6', 'Bxd6', 'Qxd6',
          'Re5|White’s bishop will be active in the center and on the queenside, never challenged by the lump on g6. The rook prepares to double and stops a …c6–c5 break.',
          'Kb8', 'Bc4|Making way for the b-pawn.', 'Rhe8|Hoping for …f7–f6 and …e6–e5.', 'Rae1!|Access denied! No counterplay allowed!', 'Re7',
          'b4|Preparing a queenside pawn storm.', 'Rc7?|Staying passive leaves Black no hope of survival.', 'h4', 'h5|A classic Tall-Pawn on g6.' ] },
        { name: '24…Rde8', moves: [
          'Ng2', 'Nd5', 'Nf4', 'O-O-O', 'Rfe1', 'Nxf4', 'Bxf4', 'Bd6', 'Bxd6', 'Qxd6', 'Re5', 'Kb8', 'Bc4', 'Rhe8', 'Rae1', 'Re7', 'b4',
          'Rde8|Silman’s recommendation: go all out for …f7–f6 and …e6–e5, even at the cost of a pawn.', 'Qf4!', 'f6!',
          'Rxf5!|Not 26.Rxe6? Qxf4 27.gxf4 Rxe6 28.Rxe6 Rg8 29.Kf1 Bf7, winning the Exchange.', 'e5', 'dxe5', 'fxe5', 'Qh6', 'Rd7', 'Rf3', 'e4', 'Rfe3',
          'Rf8|White is a solid pawn up, but all of Black’s pieces are dancing to their own tune. An active army always gives you at least some fighting chances.' ] } ] },
    { t: 'move', fen: D.d58, title: 'The shot the game missed',
      q: 'White to move. The game went 26.a4. Find the winning move White missed.',
      seq: [ { ok: ['Bxe6'],
        wrong: { a4: { fb: 'That’s the game move, and it misses a tactic.' } },
        hints: ['Look at the e6-pawn.', 'Take it with the bishop.'] } ],
      after: { text: '26.Bxe6! wins: 26…f4 (26…fxe6 27.Rxe6) 27.Bh3 fxg3 28.Qxg3.' } },
    { t: 'line', fen: D.d58, title: 'Alone and forgotten',
      lines: [ { moves: [
        'a4', 'Qf8', 'Qf4|This freezes the f5-pawn, aims at Black’s king along h2–b8 and denies Black’s queen h6.', 'Rdc8', 'Bf1', 'Bh7', 'Be2', 'Bg6', 'Bf3', 'Ka8', 'b5', 'Qa3', 'a5', 'cxb5', 'Rxb5', 'a6', 'Rxb7', 'Rxb7', 'Rb1',
        'Qe7|(35…Rcb8 36.Qc7.)', 'Rxb7', 'Qxb7', 'Bxb7+', 'Kxb7', 'Qd6', 'Rc6', 'Qb4+', 'Kc8',
        'f4|1–0. Even at the end, the black bishop is still sitting on g6, alone and forgotten. Think twice before putting your pawns on your bishop’s color: do it only if the bishop can get outside the chain, or is useful inside it.' ] } ] }
  ]},

  /* ───────────── BISHOPS 5: CURES ───────────── */
  { id: 'tall-pawn-cures', title: 'Curing a Tall-Pawn', pages: 'pp. 66–68', steps: [
    { t: 'choice', multi: true, fen: D.d59, title: 'Three cures',
      body: '<p>All the knowledge and good intentions in the world won’t stop you from ending up with a Tall-Pawn from time to time.</p>',
      q: 'You’re stuck with a Tall-Pawn. What does Silman tell you to do? Tick all that apply.',
      opts: [
        { x: 'Get your pawns off the color of your bishop, unblocking it', ok: true },
        { x: 'Get your bishop outside the pawn chain', ok: true },
        { x: 'Exchange it for an enemy bishop or knight', ok: true },
        { x: 'Put more pawns on its color, so that it has something to defend', fb: 'That makes it worse. Think twice before placing pawns on your bishop’s color at all.' },
        { x: 'Avoid trading it, since a bishop is worth more than a knight', fb: 'Trade your bad pieces for your opponent’s good ones: a Tall-Pawn is a bad piece, whatever the point count says.' } ] },
    { t: 'choice', fen: D.d59, title: 'Daniel S–metapuff, ICC 2007',
      body: '<p>A slow game, so there was plenty of time to think, yet both sides ignored all three cures. Black was used to opponents trying to swap dark-squared bishops, and had learned to avoid it: after 13…Re8, Bh6 can be met by …Bh8, with no rook left on f8 to be won.</p>',
      q: 'Is 13…Re8 a good idea?',
      opts: [
        { x: 'No: the g7-bishop is a Tall-Pawn, so Black should welcome the exchange', ok: true },
        { x: 'Yes: the g7-bishop guards the dark squares around Black’s king and must be kept', fb: 'It does defend some squares, but all in all it’s a pretty ugly piece, trapped behind its chain.' },
        { x: 'Yes: after a trade on g7, a White knight would take over the dark squares', fb: 'White has no knights left. Black should be glad to swap his bad bishop for White’s good one.' } ],
      after: { text: 'Black should welcome the exchange of dark-squared bishops with open arms: the g7-bishop is a Tall-Pawn trapped behind its chain. This misconception rears its head again a few moves later.' } },
    { t: 'move', fen: D.d59, title: 'White’s bishop exam',
      body: RULE('Rule', 'Don’t hesitate to exchange your bad pieces for the opponent’s good ones!') + '<p>White fails his bishop exam too. His g2-bishop isn’t very happy either.</p>',
      q: 'White to move. Find the move that cures White’s own bishop.',
      seq: [ { ok: ['Bh3'],
        wrong: { Rac1: { fb: 'That’s the game move: White also fails his bishop exam. His g2-bishop needed help first.' } },
        hints: ['The g2-bishop is stuck behind its own pawns.', 'Get it outside the pawn chain.'] } ],
      after: { arrows: [['g2','h3','g'],['h3','c8','g']],
        text: '14.Bh3 is correct: outside the pawn chain, it also stops …Ng4 ideas after White pushes his f-pawn to f4, and keeps Black from posting a rook on the open c-file.' } },
    { t: 'move', fen: D.d59, pre: METAPUFF, title: 'Feel the bishop’s pain',
      body: '<p>The game went 14.Rac1 Qb6 15.f4 Nd7 (15…Ng4, heading for e3, was better) 16.f5 (16.Bh3 was still screaming for attention) 16…f6. White, thinking only of mate, has now blocked the h3–c8 diagonal himself.</p>',
      q: 'White to move. The game went 17.Bh6??. What did White need to play?',
      seq: [ { ok: ['fxg6'],
        wrong: { Bh6: { fb: 'That’s the game move. 17…g5! 18.Bxg7 Kxg7 would have got rid of Black’s Tall-Pawn and kept White’s pawn on f5, turning the g2-bishop into one.', line: ['Bh6??', 'g5', 'Bxg7', 'Kxg7'] } },
        hints: ['White’s light-squared bishop needs the h3–c8 diagonal back.', 'It costs a piece, but unlock the diagonal.'] } ],
      after: { text: '17.fxg6! It sacrifices a piece, but White blocked the diagonal with f4–f5, so now he has to unlock it. Try not to entomb your own bishop behind its pawn chain.' } },
    { t: 'line', fen: D.d59, pre: METAPUFF, title: 'The light-squared bishop decides',
      body: '<p>Notice the huge role White’s ignored light-squared bishop plays in all these lines.</p>',
      lines: [
        { name: '17…fxg5', moves: ['fxg6', 'fxg5', 'gxh7+', 'Kh8|Trying to hide behind White’s pawn. (18…Kxh7 19.Rf7 Qd8 20.Rc7 Qxc7 21.Qxg5 is game over.)', 'Rf7', 'Qd8', 'Bh3', 'Nc5', 'b4', 'Na6', 'Bc8!!', 'Rxc8', 'Rxc8', 'Qxc8', 'Qxg5|Devastating.'] },
        { name: '17…hxg6', moves: ['fxg6', 'hxg6', 'Bh3|Strong.'] },
        { name: '17…Qd8', moves: ['fxg6', 'Qd8', 'gxh7+', 'Kxh7', 'Bh3', 'fxg5', 'Rf7', 'Re7', 'Rxe7', 'Qxe7', 'Rc7', 'Rd8', 'Rxb7|A winning attack for White.'] } ] },
    { t: 'move', fen: D.d60, orient: 'b', title: 'Black’s bishop exam',
      body: '<p>“Both sides are getting solid Fs in Bishops 101,” says Silman. After 17.Bh6??, Black has a chance to cure his own Tall-Pawn.</p>',
      q: 'Black to move. Get rid of the g7-bishop on good terms.',
      seq: [ { ok: ['g5'],
        wrong: { Bh8: { fb: 'That’s the game move, 17…Bh8??: poor metapuff is still trying to keep his Tall-Pawn. Now White wakes up and smells the stagnating bishops.', line: ['Bh8??', 'fxg6', 'hxg6', 'Bh3'] } },
        hints: ['Keep White’s pawn on f5, so White’s light-squared bishop stays blocked.', 'Offer the trade of dark-squared bishops.'] } ],
      after: { text: '17…g5! 18.Bxg7 Kxg7: Black gets rid of his inactive bishop while keeping White’s pawn on f5, which turns the g2-bishop into the Tall-Pawn. With a safe king and a knight against an inactive bishop in a closed position, Black would be very comfortable.' } },
    { t: 'line', fen: D.d60, orient: 'b', title: 'Outside the chain',
      body: '<p>The rest of the game shows how strong a bishop becomes once you get it outside the pawn chain.</p>',
      lines: [ { moves: [
        'Bh8??', 'fxg6|Suddenly White wakes up and smells the stagnating bishops!', 'hxg6', 'Bh3|(19.h4 followed by 20.Bh3 was probably even more accurate.)',
        'Nc5', 'b4', 'Na6', 'a3', 'Nc7', 'Qc2', 'Re7', 'Qd2', 'Nb5', 'Be6+', 'Kh7', 'h4', 'Nxa3', 'Kg2', 'Nb5', 'Rh1', 'Nc3', 'Rcf1', 'Qxb4', 'h5', 'g5', 'Bxg5', 'fxg5', 'Qxg5', 'Rg7', 'Qf5+', 'Kh6', 'Qf6+', 'Kh7', 'Bf5+', 'Kg8', 'Qe6+', 'Rf7', 'Bh7+', 'Kxh7',
        'Qxf7+|(37.Rxf7+ mates.)', 'Bg7', 'h6', 'Qb2+', 'Rf2', 'Qxf2+', 'Kxf2', 'Nxe4+', 'Kg2|1–0.' ] } ] },
    { t: 'sort', fen: D.d48, pre: FIRE_BREATHER, marks: { c4: 'b' }, title: 'Active, useful or Tall-Pawn?',
      q: 'Five bishops from this chapter, one position at a time. What does Silman call the bishop with the blue frame?',
      bins: ['Active', 'Useful', 'Tall-Pawn'],
      items: [
        ['White’s c4-bishop from the first lesson, on the a2–g8 diagonal', 0, 'Outside the chain on a clutter-free diagonal, “a real fire breather”.'],
        ['White’s e3-bishop in Volokitin–Pelletier before 11.Bc1, eyeing two diagonals that don’t matter', 0, 'Active, as Silman says, but not useful: it has nothing to do with d6.',
          { fen: D.d52, marks: { e3: 'b' } }],
        ['Black’s d7-bishop in Gamera16–MrSchlock, holding e6 against two rooks', 1, 'Ugly to look at, but its absence would cause serious difficulties.',
          { fen: D.d53, marks: { d7: 'b' } }],
        ['Black’s g6-bishop in Grischuk–Bauer, unable to come out on h5', 2, 'Trapped behind its own pawns with no useful function.',
          { fen: D.d57, marks: { g6: 'b' } }],
        ['Black’s h8-bishop in Daniel S–Gong, sent there by 17.f6', 2, 'Entombed: the worst kind of Tall-Pawn.',
          { fen: D.d56, pre: ['f6', 'Bh8'], marks: { h8: 'b' } }] ] },
    { t: 'read', fen: D.d59, title: 'Knowing isn’t doing',
      body: `<p>Knowing a concept in theory is one thing; noticing it and using it in a real game is another, and that goes right up the rating ladder. One 2150 FIDE student got angry when Silman began to talk about minor pieces: “I already know all that stuff!” Yet as they went through his games, he failed to apply any of it.</p>
<p>The cure Silman prescribes:</p>
<ul><li>Learn the basic ideas and concepts.</li><li>Reinforce them by constant repetition.</li><li>Solve as many imbalance problems as you can.</li><li>Go through your own games looking for where you could have improved the “life” of your minor pieces.</li></ul>` }
  ]},

  /* ───────────── BISHOPS 6: OPPOSITE COLORS ───────────── */
  { id: 'opposite-bishops', title: 'Bishops of opposite colors', pages: 'pp. 69–74', steps: [
    { t: 'choice', fen: D.d61, title: 'An insane position',
      body: '<p>Bishops of opposite colors are a battle between creatures in different dimensions. They can’t touch each other, can’t defend what the other attacks, and pawns or a king on the other color are out of the ghost-bishop’s reach.</p>',
      q: 'White is two pawns and three pieces up, and his king is better placed. Yet it’s a dead draw. Why?',
      opts: [
        { x: 'White’s bishops can’t touch a light square, and his king alone can’t fight for both c6 and the g6-pawn', ok: true },
        { x: 'Black’s king and bishop have built an unbreakable blockade on the dark squares', fb: 'Black’s king on c6 and bishop on h5 both stand on light squares. The point is that every White bishop runs on dark ones.' },
        { x: 'White’s pawns are all blocked, so he can never create a passed pawn', fb: 'His c5-pawn is already passed; Black’s king just blocks it on c6. He would get a second passer with h4–h5 the moment Black’s bishop lost touch with h5, but Black never lets that happen.' },
        { x: 'Black is so short of moves that every line ends in stalemate', fb: 'Black always has a pass move: with his king (…Kc6–d7 or d5 and back) or his bishop (…Bh5–d1–h5).' } ],
      after: { text: 'White has two targets: the c6-square, where Black’s king blocks the passed c5-pawn, and the pawn on g6. Both are light squares, and White’s armada of dark-squared bishops can’t touch a light square to save their lives. That leaves only his king, and it can’t go after both at once, so Black always has a pass move with his king or bishop.' } },
    { t: 'line', fen: D.d61, title: 'Pass, pass, pass',
      lines: [
        { name: 'Main line', moves: [
          'Ke6', 'Bd1', 'Kf7',
          'Bh5|The bishop has two jobs: defend g6 if it’s attacked, and never lose contact with h5, so that h4–h5 can always be met by …Bxh5.',
          'Bce5', 'Kd7', 'Bd6', 'Kc6', 'Kf6', 'Kd5', 'Ke7|Threatening to take over c6 with Kd7.',
          'Kc6|Whenever White’s king challenges for c6, Black’s king must scurry back and let the bishop take over the passing.',
          'Bc3', 'Bd1', 'Ke6', 'Bg4+', 'Kf7', 'Bh5', 'Kf6', 'Kd7|½–½: White can’t make any progress.' ] },
        { name: '2…Bc2??', moves: ['Ke6', 'Bd1', 'Kf7', 'Bc2??', 'h5', 'gxh5', 'g6|Black’s remaining piece will soon have to sacrifice itself on g6 or g8.'] },
        { name: '7…Kd5??', moves: ['Ke6', 'Bd1', 'Kf7', 'Bh5', 'Bce5', 'Kd7', 'Bd6', 'Kc6', 'Kf6', 'Kd5', 'Ke7', 'Kc6', 'Bc3', 'Kd5??', 'Kd7', 'Bg4+', 'Kc7|White has taken over c6, freeing the c5-pawn.'] } ] },
    { t: 'move', fen: D.d62, pre: ['Bf5'], title: 'Two targets, one step apart',
      body: `<p>Remove three of White’s bishops from the last position and you get a realistic ending where two healthy extra pawns don’t win. That’s where the quasi-truth comes from: opposite-colored bishops <i>often</i> let the defender draw a lost ending. Often, not always.</p>
<p>Here the dynamics are the same: White wins if he wins the e6-pawn, takes over c6, or makes his e5-pawn a passer. But this time the two targets are just a step apart. (With Black’s bishop on a2, b3, c4 or d5, it would be a draw.)</p>`,
      q: 'Black has played 1…Bf5. White to move and win.',
      seq: [
        { ok: ['d5+'], reply: 'exd5', say: '2…Kxd5 gives up c6 after 3.Kd7, when 4.c6 follows.',
          hints: ['Black’s king guards c6 and his e6-pawn guards d5. Overload them.', 'A pawn check on d5.'] },
        { ok: ['e6'], hints: ['The e-pawn is now a passed pawn.'] } ],
      after: { text: '2.d5+! exd5 3.e6 d4 4.Kf7 d3 5.e7 Bd7 6.Bf4, 1–0.' } },
    { t: 'line', fen: D.d62, title: 'If 1…Bg8',
      lines: [
        { name: '2…exd5', moves: [
          'Bg8|No better.', 'd5+!|The key: Black takes with the king and gives up c6, or takes with the pawn and gives White a passed e-pawn.',
          'exd5', 'e6', 'd4|(3…Bh7 4.Kf6.)', 'Kf6', 'd3', 'e7', 'Kd7', 'c6+', 'Ke8', 'c7|A pawn queens.' ] },
        { name: '2…Kxd5', moves: ['Bg8', 'd5+', 'Kxd5', 'Kd7', 'Bf7', 'c6', 'Be8+', 'Kxe8', 'Kxc6', 'Ke7', 'Kd5', 'Kd7'] } ] },
    { t: 'move', fen: D.d63, title: 'Reprintsev–Guo, Ottawa 2007',
      body: '<p>White has a solid extra pawn and the superior king, which would love to rush in via Kd3–c4–b5–a6. But the d4-pawn is under pressure, a possible …Nc7 would keep White’s king out of b5, and the bishops are of opposite colors.</p>',
      q: 'White to move. Find the strongest move.',
      seq: [ { ok: ['Bxe6'], hints: ['Opposite-colored bishops could make winning a nightmare. Does White have to keep them?', 'Which Black piece can the bishop take?'] } ],
      after: { text: '29.Bxe6! snaps off the knight and ends the opposite-bishops “threat”. If you have an extra pawn or two and opposite-colored bishops might make winning a nightmare, go out of your way to exchange one of the bishops. It sounds obvious, but Silman has seen many players miss the chance and pay for it with a lost half point. The game went 29…fxe6 30.Nf4 (threatening Ng6+ and tying Black’s king to e6) 30…Bg7 31.a4 e5 32.dxe5 dxe5 (32…Bxe5 33.Ng6+ and 34.Nxe5 leads to a hopelessly lost king-and-pawn ending) 33.Nd5+ Kd6 34.Kc4, 1–0. No muss, no fuss.' } },
    { t: 'choice', multi: true, fen: D.d64, orient: 'b', title: 'With rooks on, the attacker’s friend',
      body: '<p>Opposite bishops raise the defender’s chances in many inferior endings. But the same opposite bishops favor the attacker, in the middlegame or the endgame, once more pieces are on the board.</p>',
      q: 'Black to move. White is two pawns up. What makes Black’s life a living hell? Tick all that apply.',
      opts: [
        { x: 'White’s rook and bishop both hit f7, immobilizing Black’s army', ok: true },
        { x: 'White’s extra pawn on the kingside', ok: true },
        { x: 'White’s queenside majority is about to make a passed pawn', fb: 'It’s frozen by Black’s a-pawn and bishop.' },
        { x: 'Black’s bishop is a Tall-Pawn, stuck behind its own pawns', fb: 'It’s actively placed on b4, freezing White’s queenside. Black’s trouble is f7.' } ],
      after: { arrows: [['d7','f7','r'],['c4','f7','r']],
        text: 'The heat against f7 immobilizes Black completely, and with the extra kingside pawn White wins easily, improving his position while Black waits helplessly.' } },
    { t: 'line', fen: D.d64, orient: 'b', title: 'Perfect order',
      lines: [ { moves: [
        'g6', 'g4', 'Bc3', 'f5', 'gxf5+', 'gxf5', 'Bb4', 'f6', 'Bc3',
        'Kf5|White calmly brings every piece to its best square before the final assault. When your opponent is helpless, enjoy the luxury of putting every part of your position in perfect order.',
        'Bb4|The bishop has to keep a permanent eye on b4: 6…Bb2 allows 7.b4! axb4 8.a5, and the a-pawn heads for a8.',
        'e6', 'fxe6+', 'Bxe6+', 'Kh8', 'Kg6|Black will soon be mated.' ] } ] },
    { t: 'line', fen: D.d65, orient: 'b', title: 'Same position, no rooks',
      body: '<p>To see how much the rooks mattered, look at the same position without them.</p>',
      lines: [ { moves: ['Kf8', 'f5', 'Ke7|Black’s king is free, and White won’t be able to win against correct defense (though he’d be a fool not to try for a long, long time).'] } ] },
    { t: 'read', fen: D.d64, orient: 'b', title: 'Bishop lessons',
      body: `<ul><li>A bishop is <b>active</b> outside the pawn chain or on a clutter-free diagonal, <b>useful</b> when it does an important job, and a <b>Tall-Pawn</b> when it’s trapped behind its pawns doing nothing.</li>
<li>Bishops are usually strongest in open positions. Every time you move a pawn, check how it affects your bishops.</li>
<li>A useful bishop trades style for substance.</li>
<li>Think twice before putting your pawns on your bishop’s color. If you end up with a Tall-Pawn: get the pawns off its color, get it outside the chain, or trade it.</li>
<li>Opposite-colored bishops often help the defender in a pure bishop ending, but favor the attacker when more pieces remain. With extra pawns, trade one of the bishops off.</li></ul>
<p>Ready to test yourself? The next module is the book’s own set of seven Bishops tests.</p>` }
  ]},
  ],

  test: { title: 'Bishops test', pages: 'pp. 75–76, 443–455', pass: 'Your bishops are ready.', questions: [
    { t: 'move', ref: 'tall-pawn', fen: D.d66, orient: 'b', q: 'Test 10 [level 1600–1800]. Black to move.',
      seq: [ { ok: ['Bxd5'],
        wrong: { Bd7: { fb: 'The retreat looks natural, but 2.f6 can’t be taken (2…Bxf6?? 3.Nxf6+ Nxf6 4.Bg5, or 2…Nxf6?? 3.Bg5), and after 2…Bh8 3.Bh6 White wins the Exchange and entombs the bishop.', line: ['Bd7?', 'f6', 'Bh8', 'Bh6'] } } } ],
      after: { text: 'Like it or not, 1…Bxd5 followed by …Nd4 had to be played. Giving up a useful bishop and letting White recapture on d5 favors White, but this is damage control: Black is already worse, and the retreat 1…Bd7? 2.f6 leads to something far worse. Don’t allow your pieces to be entombed!' } },
    { t: 'choice', multi: true, ref: 'opposite-bishops', fen: D.d67, orient: 'b', q: 'Test 11 [level 1400–1600]. Black to move. What factors combine to give Black a decisive advantage? Tick all that apply.',
      opts: [
        { x: 'A solid extra pawn', ok: true },
        { x: 'His bishop can sit safely on d4, eyeing f2 and blocking the d-file', ok: true },
        { x: 'Iron control of the e-file', ok: true },
        { x: 'With pieces still on, his bishop can attack what White’s bishop can’t defend', ok: true },
        { x: 'Black already has a passed pawn on the queenside', fb: 'White’s b2-pawn still covers c3, so the c-pawn isn’t passed.' },
        { x: 'Trading queens would make the win easy', fb: 'The opposite: in a pure opposite-bishops ending, White would have real drawing chances a pawn down.' } ],
      after: { text: '21…Bd4. Black’s extra pawn lets his bishop sit safely on d4, where it eyes f2 and blocks the d-file, a luxury White’s bishop doesn’t have. Black keeps pieces on, tightens up, and provokes weaknesses: 22.a4 b6 23.b3 Re5 24.Rd2 h5 … 30.Bg4? Bxf2! 31.Qe2 Rd2!, and Black won. (Averbakh–Tal, USSR Championship 1958.)' } },
    { t: 'move', ref: 'active-bishop', fen: D.d68, q: 'Test 12 [level 1400–1600]. White to move.',
      seq: [ { ok: ['e4'] } ],
      after: { text: 'Black’s b7-bishop is a true Tall-Pawn, but White’s g2-bishop is hitting granite on d5. So crack the center open and activate it: 21.e4 dxe4 (21…d4 22.Ne2 and the d-pawn falls) 22.Nxe4 Nxe4 23.Bxe4. The d-file opens for White’s rook, the hole on d6 becomes accessible, and c6 stays weak for the rest of the game. More often than not you have to make a bishop active; you can’t count on it happening by itself. (Sakaev–Malakhov, Russian Championship 2007.)' } },
    { t: 'move', ref: 'bishop-types', fen: D.d69, q: 'Test 13 [level 1400–1600]. White to move.',
      seq: [ { ok: ['Be3'] } ],
      after: { text: '21.Be3! White has two rooks for a queen, but he’s behind in development, Black’s bishops look active, and …e4–e3, opening the terrifying h1–a8 diagonal, is in the air. Blocking the e-pawn keeps that diagonal shut, so White’s rooks can take over. The battle lines were then clear: White’s rooks against Black’s light-squared bishop and queen. White won. (Ivanchuk–Leko, Morelia 2008.)' } },
    { t: 'move', ref: 'tall-pawn-cures', fen: D.d70, q: 'Test 14 [level 2100 and up]. White to move.',
      seq: [ { ok: ['e6', 'Qc4'] } ],
      after: { text: 'White’s b2-bishop is a Tall-Pawn, while Black would love a permanent blockade on e6 and d5. With Black’s king on the bishop’s diagonal, freeing it decides the game. Capablanca, then twelve, played 1.e6!! (1…Bxe6 2.Rxe6 Qxe6 3.d5+ wins the queen) 1…Bb5 2.Qxb5!! Qxb5 3.d5+ Rg7 4.exf7, and won. A far simpler win was 1.Qc4! Be6 2.Qxd5 Bxd5 3.e6. Every route busts Black’s blockade of the d4-pawn and rips open a1–h8 for the bishop. (Capablanca–Corzo, Havana 1900.)' } },
    { t: 'move', ref: 'tall-pawn-cures', fen: D.d71, q: 'Test 15 [level 1400–1800]. White to move.',
      seq: [ { ok: ['Bc2'] } ],
      after: { arrows: [['c2','a4','g']],
        text: 'Trade your bad pieces for your opponent’s good ones! White’s bishop is a Tall-Pawn, while Black’s actively patrols e8–a4 and c8–h3. 1.Bc2! prepares Ba4: 1…Qe7 (1…Qe8, preventing the trade, deserved serious thought) 2.Ba4 Bxa4 3.Nxa4 Nd8 4.b4, and White’s queenside play gave him a marked advantage. (Ehlvest–Novik, St Petersburg 1994.)' } },
    { t: 'move', ref: 'tall-pawn', fen: D.d72, q: 'Test 16 [level 2100 and up]. White to move.',
      seq: [ { ok: ['g4'] } ],
      after: { text: '17.g4! The main imbalance is White’s central majority against Black’s queenside majority, but there’s also a battle of the bishops: Black’s center and kingside pawns all stand on light squares. If that were permanent, they would be targets for White’s bishop, so White fixes them there with g4–g5 (17…f5 18.gxf5 gxf5 19.Rg1; 17…f6 18.g5 f5 19.h4). Finding subtle ways to create things that don’t yet exist is very advanced. The plan was a resounding success: White won, with Black’s pawns still on light squares, where the bishop could get at them. (Aronian–Svidler, Morelia/Linares 2006.)' } },
  ]},
})
