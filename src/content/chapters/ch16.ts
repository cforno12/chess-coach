import { bookChapter } from '../book/chapter'

/* "How to Reassess Your Chess", Part One, chapter "Imbalances: Learning the ABCs" (pp. 3–28).
   Positions and moves come from the book's diagrams; the explanations are paraphrased study notes. The content started
   as that of chapters/part1.js in cforno12/reassess-chess, so a correction belongs in both places. It has moved on since:
   exercises whose answer an earlier card had already given ask something else, Topalov's plan is a question, the book's
   3…Qxc6+ line and its remark on the c7-pawn are in, each thought in "Who said it?" comes with its position, and the
   last lesson ends with a checklist.
   Steps are numbered by their place, and saved reviews go by that number: change a step where it is, or add one at the
   end of its lesson. */

const D = {
  d1: 'r1q2rk1/p1p2n1p/P1Pp2p1/3P1p2/3B1P2/3Q2P1/7P/R4RK1 w - - 0 1',
  d2: 'r1q3k1/p1p1br1p/P1PpN1pP/3P1pP1/5P2/3Q4/8/R4RK1 w - - 0 1',
  d3: '3rr1k1/3q1pbp/pP4p1/8/3p1B1P/5QP1/5PK1/1RR5 w - - 0 1',
  d4: '2q1r1k1/1p2r2p/p1nbp1p1/2p5/2P1RP2/1P3NP1/P3R1BP/4Q1K1 w - - 0 1',
  d5: 'r2qbrk1/pppnbnp1/3p1p1p/P2PpP2/1PP1P1PP/1N1BBN2/1K1Q2R1/2R5 w - - 0 1',
  d6: '3r1rk1/pppq2bp/3p2p1/5b2/8/2P3P1/PP2QPBP/2BRR1K1 w - - 0 1',
  d7: '2qr1rk1/p1p2ppp/1p1p1b2/1P6/P1PP3P/3Q2P1/4RPBK/4R3 w - - 0 1',
  d8: '2qr1r1k/p3b1pp/1p1p1p2/1Pp2P2/P1P1P1PP/5Q2/8/2N1R1RK w - - 0 1',
  d9: 'r1bqkb1r/pp2pppp/2np1n2/4P3/2B5/2N2N2/PP3PPP/R1BQK2R b KQkq - 0 7',
  d10: '3r1rk1/1ppnq1p1/2n1bp1p/p1b1p3/2N1P2N/2P1B1P1/PP2QPBP/3R1RK1 b - - 0 1',
  d11: 'r1bqk2r/pp1nbppp/2p1pn2/4N3/2B5/2N5/PPP1QPPP/R1B2RK1 w kq - 0 1',
  d12: 'r1bq1rk1/pp2bppp/2n1p3/3n4/3P4/2NB1N2/PP3PPP/R1BQ1RK1 w - - 0 1',
  d13: 'r2q2k1/1bpn1ppp/1p1br3/pP1p4/P2Pn3/3BPN2/1B2NPPP/R2Q1RK1 w - a6 0 15',
  d14: '2rq2k1/1b3ppp/1p1prn2/pP1p4/P2Pn3/3BPN1P/4NPP1/2RQ1RK1 b - - 0 18',
  d15: '4rrk1/1bpR1p2/1pq1pQp1/p3P2p/P1PR3P/5NK1/2P2PP1/8 w - - 0 1',
  d16: 'r1bqkb1r/pp2pppp/2n2n2/8/2P5/8/PP1P1PPP/RNBQKBNR w KQkq - 0 5',
  d17: 'r2qk2r/pp3ppp/2n5/5b2/1bP1n3/2N2N2/PP2BPPP/R1BQK2R w KQkq - 2 10',
  d18: 'r2qkb1r/pp2np1p/2n1p1p1/3pP3/8/4BN2/PPP1BPPP/R2Q1RK1 w kq - 0 12',
  d19: '1r3k2/2b2pn1/p2q2pB/2pP4/2B1p2Q/1P6/P1K2P1P/6R1 w - - 0 1',
  start: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
}

const IMB = ['Superior minor piece','Pawn structure','Space','Material','Control of a key file','Control of a hole/weak square','Lead in development','Initiative','King safety','Statics vs. dynamics']

const M = (O: string) => `<b class="vo m">Metallic:</b> ${O}`
const P = (O: string) => `<b class="vo p">Pink:</b> ${O}`
const R = (O: string) => `<b class="vo o">Orange:</b> ${O}`

export default bookChapter({
  id: 'imbalances',
  num: 16,
  part: 2,
  title: 'Imbalances: learning the ABCs',
  blurb: 'The ten differences to look for between White\'s position and Black\'s, and how to build your plans on them.',
  pages: 'pp. 3–28',
  lessons: [

  /* ───────────── INTRO ───────────── */
  { id: 'intro', title: 'What is an imbalance?', pages: 'pp. 3–5', steps: [
    { t: 'read', fen: D.d2, title: 'An imbalance is any significant difference between the two positions',
      body: `<p>That one sentence is the foundation of the whole book. Most players spend the game asking “what does he threaten?” and “what can I threaten?” Silman wants you to ask a different question first: <b>what is different about White’s position and Black’s?</b></p>
<p>Those differences are a roadmap. If one side has more queenside space and the other is staring at a weak pawn, the imbalances already tell each player what to do.</p>
<p>Silman’s “extremely important concept”: <b>base your moves and plans on the imbalances in the position, not on your mood, your taste, or your fears.</b></p>
<p class="how">How this works: each lesson asks before it tells, so guess first. You can also tap <b>Try moves</b> under the board at any time to experiment.</p>` },
    { t: 'choice', multi: true, fen: D.d2, title: 'Spot the differences',
      q: 'White to move. Which of these are imbalances? Tick all that apply.',
      opts: [
        { x: 'White’s knight on e6 is far stronger than Black’s bishop on e7', ok: true },
        { x: 'White has more space in the center and on both wings', ok: true },
        { x: 'Black’s pawns on a7 and c7 can become targets', ok: true },
        { x: 'Both kings have castled', fb: 'That’s something the sides have in common, not a difference.' },
        { x: 'White is a pawn up', fb: 'Count again: six pawns each, and knight against bishop. Material is level.' },
        { x: 'Black owns the open b-file', fb: 'No rook stands on it yet, and both sides can reach it in one move, so it isn’t a difference.' } ],
      after: { arrows: [['e6','c7','g'],['e6','g7','g'],['e6','f8','g'],['e6','d8','g']], marks: { e7: 'r', a7: 'r', c7: 'r' },
        text: 'Three real imbalances, all in White’s favor. Silman says Black should resign as quickly as possible. You’ll meet each of the ten imbalances in the lessons ahead.' } },
    { t: 'choice', fen: D.d2, title: 'Which thought comes from the board?',
      q: 'White to move. Which of these thoughts starts from the imbalances?',
      opts: [
        { x: '“My knight rules from e6 and a7 is weak, so I’ll bring a rook to b7.”', ok: true },
        { x: '“I haven’t attacked anyone all day, so I’ll go straight for his king.”', fb: 'That’s mood: the “emotional” choice Silman sees in almost every amateur game.' },
        { x: '“I like quiet positions, so I’ll trade queens as soon as I can.”', fb: 'That’s taste. The board doesn’t care about your taste.' },
        { x: '“His queen may break out one day, so I’ll pull my pieces back.”', fb: 'That’s fear. Look at the board: Black is the one with the problems.' } ],
      after: { text: 'Mood, taste and fear are the three things that push players away from the board’s real needs. A thought that starts from a difference (“my knight is better, that pawn is weak”) already points to a move.' } },
    { t: 'read', fen: D.start, title: 'The ten imbalances',
      body: `<p>Here is the full list. Each one has its own lesson, so work through them in order or jump around from the chapter page.</p>
<ol class="imb">${IMB.map(x => `<li>${x}</li>`).join('')}</ol>
<p>Silman’s long-term goal for you is <b>Imbalance Consciousness</b>: noticing imbalances becomes so natural you do it without thinking.</p>` }
  ]},

  /* ───────────── 1 MINOR PIECE ───────────── */
  { id: 'minor-piece', title: 'Superior minor piece', n: 1, pages: 'pp. 4–5', steps: [
    { t: 'choice', fen: D.d1, title: 'Bishop vs. knight',
      q: 'Compare White’s bishop on d4 with Black’s knight on f7. Who is winning the minor-piece battle?',
      opts: [
        { x: 'White’s bishop', ok: true },
        { x: 'Black’s knight', fb: 'Silman calls it a “slacker” knight. Look how much more the d4-bishop sees.' },
        { x: 'They’re about equal', fb: 'Count the squares each piece influences in the enemy camp. It isn’t close.' } ],
      after: { arrows: [['d4','a7','g'],['d4','h8','g']], marks: { f7: 'r' },
        text: 'The bishop eyes two position-penetrating diagonals cutting into Black’s camp, toward a7 and toward g7/h8. The knight on f7 just sits there.' } },
    { t: 'read', fen: D.d1, title: 'Add up the other imbalances',
      body: `<p>The bishop is only the start. White also has more space in the center and on the queenside, plus two concrete targets. Tap each view below.</p>`,
      views: [
        { label: 'Target on a7', arrows: [['a1','b1','y'],['b1','b7','y']], marks: { a7: 'r' }, text: 'Ra1–b1–b7 gobbles the a7-pawn: the rook walks in along the b-file.' },
        { label: 'Target on g7', arrows: [['d4','g7','g']], marks: { g7: 'r' }, text: 'The bishop already looks at g7, right next to Black’s vulnerable king. White would love to aim a second piece at it.' } ] },
    { t: 'move', fen: D.d1, title: 'Build the battery',
      q: 'White wants the queen in front of the bishop on the a1–h8 diagonal, both aimed at g7. Make the first move.',
      seq: [ { ok: ['Bc3'],
        wrong: { Rab1: { fb: 'That’s White’s <i>other</i> good plan (Rb1–b7 against a7). Here, go for the diagonal battery.' } },
        hints: ['The queen can’t go to d4 while the bishop is standing there.', 'Move the bishop backward along the same long diagonal.'] } ],
      nudge: 'Think queen + bishop on the long dark diagonal, aimed at g7.',
      after: { arrows: [['c3','h8','g'],['d3','d4','g']], marks: { g7: 'r' }, text: 'Next comes Qd4: queen and bishop line up on the long diagonal against g7 and Black’s vulnerable king. Add the a7 target and the extra space, and Black is lost.' } },
    { t: 'choice', fen: D.d2, title: 'Here to stay',
      q: 'You know this position from the first lesson. Why can’t Black get rid of the knight on e6?',
      opts: [
        { x: 'No Black pawn can attack it, and Black’s bishop only moves on dark squares', ok: true },
        { x: 'None of Black’s pieces can reach e6, not even his queen or his rooks', fb: 'The queen on c8 already attacks it. But the d5-pawn protects the knight, so taking it would cost Black his queen.' },
        { x: 'Black could chase it with a pawn, but that would expose his own king', fb: 'Check the pawns. Only a pawn on the d- or f-file could do it, and those on d6 and f5 have already gone past.' } ],
      after: { arrows: [['e6','c7','g'],['e6','d8','g'],['e6','f8','g'],['e6','g7','g']], marks: { e7: 'r', e6: 'g' },
        text: 'The knight rules the board for as long as it likes. Black’s bishop is caged: its own pawn on d6 blocks one diagonal, and White’s pawns on f4, g5 and h6 smother the other.' } },
    { t: 'read', fen: D.d2, title: 'Compare the minor pieces',
      arrows: [['a1','b1','y'],['b1','b7','y']], marks: { e6: 'g', a7: 'r', c7: 'r' },
      body: `<p>Bishops want <b>open diagonals</b>. Knights want <b>advanced, protected squares</b> that enemy pawns can’t attack. Every time you look at a position, compare your bishop or knight with your opponent’s and ask whose is better, and whether you can widen the gap.</p>
<p>Here White adds space everywhere, control of the e6-hole, and pressure on a7 and c7 after Rab1–b7. The book covers minor pieces in depth in Part Two.</p>` }
  ]},

  /* ───────────── 2 PAWN STRUCTURE ───────────── */
  { id: 'pawn-structure', title: 'Pawn structure', n: 2, pages: 'pp. 5–6', steps: [
    { t: 'choice', fen: D.d3, title: 'Two passed pawns against one',
      q: 'Black is a pawn up and has two passed pawns (a6, d4) to White’s one (b6). Who is better?',
      opts: [
        { x: 'White', ok: true },
        { x: 'Black', fb: 'Counting pawns misleads here. Compare how far each passed pawn has gone, and how many pieces support it.' },
        { x: 'Equal', fb: 'Look at the b6-pawn: two steps from queening, with every White piece ready to help.' } ],
      after: { marks: { b6: 'g', b8: 'y', a6: 'r', d4: 'r' }, arrows: [['b6','b8','g'],['f4','b8','g']],
        text: 'White’s passed pawn is further advanced, and all White’s pieces work to escort it to b8. Quality beats quantity.' } },
    { t: 'move', fen: D.d3, title: 'Touchdown',
      q: 'Find White’s crushing move.',
      seq: [ { ok: ['b7'], hints: ['Which pawn is closest to promotion?', 'Push it: it attacks c8 and threatens to queen on b8.'] } ],
      nudge: 'White’s biggest plus is the passed pawn. Use it.',
      after: { text: '1.b7 threatens to queen on b8, and Black can’t stop it for long. Play through the finish next.' } },
    { t: 'line', fen: D.d3, title: 'How the pawn scores',
      body: 'Step through the book’s line with ▶ (or your arrow keys).',
      lines: [ { name: 'Main line', moves: [
        'b7|Threatening to win a whole rook with 2.b8=Q.',
        'Rb8|Black blockades on b8…',
        'Bxb8|…so the bishop simply removes the blockader.',
        'Rxb8|Black’s other rook takes over on b8.',
        'Qc6|The queen heads for c8 to support the touchdown. (Trading queens doesn’t help Black either: see the other tab.)',
        'Qd8',
        'Qc8|All White’s pieces work with the pawn to get it to b8.',
        'Be5',
        'Qxd8+',
        'Rxd8',
        'Rc8|Black resigned: his “extra” passed pawns never moved.' ] },
        { name: '3…Qxc6+', moves: [
          'b7','Rb8','Bxb8','Rxb8','Qc6',
          'Qxc6+|The queens come off, but the b7-pawn still ties Black down.',
          'Rxc6','Be5','Rc8+','Kg7',
          'f4|White pushes the bishop off the long diagonal…',
          'Bd6',
          'Rxb8|…and cashes in: he keeps a rook against a bishop.',
          'Bxb8','Ra1','d3',
          'Kf3|This stops the d-pawn. Next come Rxa6 and Ra8, and the b7-pawn decides after all.' ] } ] },
    { t: 'square', fen: D.d4, title: 'Find the target',
      q: 'New position. Click Black’s weakest pawn.',
      ok: ['e6'],
      near: { a6: 'No White piece is aiming at it.', c5: 'It’s defended by the d6-bishop and not under any pressure.', h7: 'Not much is attacking it.', g6: 'Defended by h7 and not under pressure.', b7: 'Safe at home.' },
      nudge: 'Look for a pawn that no other pawn can defend, standing on a file White controls.',
      after: { marks: { e6: 'r' }, arrows: [['e4','e6','r']],
        text: 'e6 is <b>isolated</b>: Black has no d- or f-pawn to protect it. It sits on a half-open file where White’s queen and both rooks are already lined up.' } },
    { t: 'move', fen: D.d4, title: 'Chess is a team game',
      q: 'White’s queen and two rooks already hit e6. Bring a fourth attacker.',
      seq: [ { ok: ['Bh3'],
        hints: ['Which White piece is doing nothing right now?', 'The g2-bishop can reach a diagonal that hits e6.'] } ],
      nudge: 'Find a piece that isn’t yet attacking e6 and can join in one move.',
      after: { arrows: [['h3','e6','r'],['e4','e6','r']], text: 'A fourth attacker. Now the knight can join too.' } },
    { t: 'line', fen: D.d4, title: 'Piling up',
      body: 'Watch White pile up on e6, then change gears.',
      lines: [ { moves: [
        'Bh3|A fourth piece joins the assault on e6.',
        'Nd8|Black adds a defender.',
        'Ng5|And a fifth White piece enters the fight.',
        'Bb8?|This allows a trick that makes Black’s game even worse.',
        'f5!|Opening lines toward e6 and toward Black’s king.',
        'gxf5',
        'Bxf5|e6 will still fall, and now Black’s king is in the open air: another imbalance White can use.' ] } ] },
    { t: 'read', fen: D.d4, marks: { e6: 'r' }, title: 'What the pawns taught us',
      body: `<p>Two lessons from these pages:</p>
<ul><li><b>Passed pawns</b> want to run, and need escorts. Count their distance and support, not just their number.</li>
<li><b>Weak pawns</b> (isolated, backward, doubled) are targets. Once you find one, aim everything at it: chess is a team game.</li></ul>
<p>Part Five of the book (“Target Consciousness”) goes much deeper into weak pawns, and Part Eight covers passed pawns.</p>` }
  ]},

  /* ───────────── 3 SPACE ───────────── */
  { id: 'space', title: 'Space', n: 3, pages: 'pp. 6–7', steps: [
    { t: 'choice', fen: D.d5, title: 'Size up Black’s camp',
      q: 'Look at Black’s pieces. How would you describe Black’s position?',
      views: [ { label: 'Pieces only' }, { label: 'Show territory', overlay: 'territory', text: 'Shaded squares are each side’s territory: the squares behind its own pawn front on every file.' } ],
      opts: [
        { x: 'Cramped, with almost no room to move', ok: true },
        { x: 'Solid and comfortable', fb: 'Solid, maybe, but count Black’s free squares. The pieces are packed into a tiny box.' },
        { x: 'Fine for Black, because White is overextended', fb: 'Silman calls this a nightmare for Black. White has more space in virtually every sector.' } ],
      after: { text: 'White has claimed space in virtually every sector. Black’s pieces sit in a tight little box while White’s roam free. Tap <b>Show territory</b> to count it.' } },
    { t: 'move', fen: D.d5, title: 'Break in',
      q: 'With this much space, White will almost certainly win if he can break into Black’s camp. Find a logical move.',
      views: [ { label: 'Pieces only' }, { label: 'Show territory', overlay: 'territory' } ],
      seq: [ { ok: ['c5','g5','Rcg1','Rh1'],
        okfb: { c5: 'Queenside entry: c4–c5 opens lines and grabs even more space.', g5: 'Kingside slaughter: g4–g5 rips open lines toward Black’s king.', Rcg1: 'A rook behind the g4–g5 break.', Rh1: 'A rook ready for the h-file once g4–g5 comes.' },
        hints: ['The side with more space avoids trades and opens a path into the enemy camp.', 'Look for a pawn advance on either wing, or a rook that supports one.'] } ],
      nudge: 'The book opens lines with the c-pawn or the g-pawn, or first puts a rook behind the advance.',
      after: { text: 'Silman’s suggestions are 1.c5, 1.g5, 1.Rcg1 and 1.Rh1. They prepare a queenside entry via c4–c5 or a kingside slaughter via g4–g5, pawn advances that demand even more space.' } },
    { t: 'choice', fen: D.d5, title: 'Who wants to trade?',
      q: 'In a cramped position, which side usually wants to exchange pieces?',
      opts: [
        { x: 'The cramped side', ok: true },
        { x: 'The side with more space', fb: 'Each trade gives the cramped side’s remaining pieces more room. The spacious side should usually keep pieces on.' },
        { x: 'Neither: it doesn’t matter', fb: 'It matters a lot. Fewer pieces means less crowding.' } ],
      after: { text: 'Space means mobility. The cramped side looks for exchanges and pawn breaks; the spacious side avoids trades and cracks the position open. Silman makes this point on p. 13, and Part Seven of the book is all about space.' } }
  ]},

  /* ───────────── 4 MATERIAL ───────────── */
  { id: 'material', title: 'Material', n: 4, pages: 'p. 7', steps: [
    { t: 'move', fen: D.d6, title: 'The philosophy of greed',
      body: '<p>White is solid, but Black looks active. If Black’s c-pawn stood on c6 he’d have no problems at all. It’s still on c7.</p>',
      q: 'Embrace your inner greed: grab a pawn safely.',
      seq: [ { ok: ['Bxb7'], hints: ['Which Black pawn has no protection?', 'The g2-bishop’s long diagonal runs all the way to b7.'] } ],
      nudge: 'Look along White’s long light-squared diagonal for something loose.',
      after: { text: '1.Bxb7! takes a pawn, and Black can’t punish the bishop.' } },
    { t: 'choice', multi: true, fen: D.d6, pre: ['Bxb7'], title: 'Why grab it?',
      q: 'Why is 1.Bxb7 so strong? Tick all that apply.',
      opts: [
        { x: 'Every trade now brings White closer to a won pawn-up endgame', ok: true },
        { x: 'It creates a hole on c6 and gives White the long light diagonal', ok: true },
        { x: 'It puts psychological pressure on Black to justify the lost pawn', ok: true },
        { x: 'It opens the b-file for White’s rooks', fb: 'White’s own pawn still stands on b2, so the file isn’t open for his rooks.' },
        { x: 'It gives White a lead in development', fb: 'White’s c1-bishop hasn’t moved yet, while all Black’s pieces are out. The plus here is material.' } ],
      after: { marks: { c6: 'y' }, arrows: [['b7','h1','g']],
        text: 'Silman calls this “endgame odds”: the more pieces the materially challenged side trades, the closer White gets to a winning endgame. Black’s attempts to trap the bishop fail too. 1…c6 2.Qc4+ picks up the c6-pawn.' } },
    { t: 'move', fen: D.d6, pre: ['Bxb7','Bg4'], title: 'Survive the fallout',
      body: '<p>Black tries to punish the bishop. 1…Bg4 attacks White’s queen.</p>',
      q: 'Find White’s answers. There are three moves to find.',
      seq: [
        { ok: ['Qc4+'], alt: { f3: 'Also strong, and the book says so too. We’ll follow the main line.' }, reply: 'Kh8', say: 'The queen escapes with check.',
          hints: ['Move the queen with tempo.', 'A check along the a2–g8 diagonal.'] },
        { ok: ['Bc6'], alt: { Rd4: 'A nice alternative, says the book. Main line:' }, reply: 'Qf5', say: 'The bishop settles on the c6 hole, on the long light diagonal. Now Black’s g4-bishop eyes the d1-rook.',
          hints: ['Get the b7-bishop to a safe, useful square.', 'c6 is the hole 1.Bxb7 created.'] },
        { ok: ['Rd2'], say: 'Out of the bishop’s reach, with f2–f4 to follow. Black doesn’t have enough for the pawn.',
          hints: ['Something is attacked. What?', 'The d1-rook is on the g4-bishop’s diagonal.'] } ],
      nudge: 'Check what Black is attacking first.' },
    { t: 'read', fen: D.d6, pre: ['Bxb7'], title: 'Material is a long-term plus',
      body: `<p>An extra pawn doesn’t go away. Grab it when you can do so safely, and the burden of proof shifts to your opponent, who has to make something happen or slowly lose.</p>
<p>Even the quiet 1…Kh8 2.Bg2 (a “reset”, if White gets nervous) or 2.Qc4 leaves White clearly on top. Part Four explores the fear of taking and of giving up material.</p>` }
  ]},

  /* ───────────── 5 KEY FILE ───────────── */
  { id: 'open-file', title: 'Control of a key file', n: 5, pages: 'p. 8', steps: [
    { t: 'square', fen: D.d7, title: 'Roads for rooks',
      body: '<p>White’s rooks are doubled on the e-file, the only open file. White also has more space and a bishop that rules the long h1–a8 diagonal. But a lot of material is gone and the bishops are of opposite colors, so Black hopes to hold by trading rooks.</p>',
      q: 'Click the square Black needs to contest the e-file.',
      ok: ['e8'],
      near: {
        d8: 'That’s one of the rooks that wants to fight for the file. Where would it go?',
        f8: 'The book’s plan uses the other rook. Where does it go?',
        e7: 'No Black rook can reach e7 in one move.',
        ...Object.fromEntries(['e3','e4','e5','e6'].map(s => [s, 'No Black rook can get there in one move. Look closer to Black’s rooks.'])),
        e2: 'That’s White’s end of the file. Where can Black step onto it?',
        e1: 'That’s White’s end of the file. Where can Black step onto it?' },
      nudge: 'Black needs a square on the e-file that a rook can reach in one move, where it’s protected.',
      after: { arrows: [['d8','e8','r']], marks: { e8: 'y' },
        text: 'Black intends …Rde8. After …Rde8 the rooks start coming off, just what Black wants: with so much material gone and bishops of opposite colors, he hopes to hold.' } },
    { t: 'move', fen: D.d7, title: 'Lock the door',
      q: 'Black wants …Rde8 to contest the file. Find the move that claims the e-file for good.',
      seq: [
        { ok: ['Bc6'], reply: 'Qg4', say: 'The bishop guards e8, so no Black rook can ever challenge the file.',
          hints: ['Which White piece could control e8?', 'A light-squared piece on the long diagonal, where Black has no bishop to trade it off.'] },
        { ok: ['Re4'], say: 'Now Black has no active plan and can only wait.',
          hints: ['The d4-pawn is attacked along the 4th rank.', 'Put a rook in the way, with tempo.'] } ],
      nudge: 'Black needs e8 to contest the file. Take it away.' },
    { t: 'read', fen: D.d7, pre: ['Bc6','Qg4','Re4'], arrows: [['c6','e8','g']], title: 'Two results vs. two results',
      body: `<p>After 1.Bc6! Black has no active plan and can only wait. White is playing for <b>a win or a draw</b>; Black is playing for <b>a draw or a loss</b>. Nobody wants to be Black here.</p>
<p>An open file is a road into the enemy camp. Own it, and take away every square your opponent could use to contest it (here e8). Part Three of the book covers rooks and files.</p>` }
  ]},

  /* ───────────── 6 HOLE ───────────── */
  { id: 'weak-square', title: 'Control of a hole/weak square', n: 6, pages: 'pp. 8–9', steps: [
    { t: 'square', fen: D.d8, title: 'Homes for horses',
      body: '<p>Both minor pieces are in trouble. Black’s e7-bishop is boxed in by its own pawns. White’s knight sits on c1, far from the action, but a knight doesn’t have to stay there.</p>',
      q: 'Click the dream square for White’s knight.',
      ok: ['e6'],
      near: { d5: 'A mansion: a great square no Black pawn can attack. But there’s an even better one nearby.', f4: 'A nice stepping stone, but think bigger.', e5: 'Black’s d6 and f6 pawns control e5.', c6: 'It’s a hole too, but the knight can’t get there: Black’s pawns guard a5, b4, d4 and e5. Look closer to his king.' },
      nudge: 'A hole is a square no enemy pawn can ever attack. Where is the deepest one?',
      after: { marks: { e6: 'y', d5: 'y', e7: 'r' },
        text: 'Two holes beckon: the mansion on d5 and the mega-mansion on e6. On e6 the knight is protected by the f5-pawn, and no Black pawn can ever chase it away. Nor can Black trade it for his bishop, which only moves on dark squares.' } },
    { t: 'move', fen: D.d8, title: 'Plan the journey',
      q: 'Once you know the destination, finding the path is easy. Make the first step.',
      seq: [ { ok: ['Nd3'], alt: { Ne2: 'Also good, the book says. The main route is Nd3–f4–e6.' },
        hints: ['Count backward from e6: which squares does a knight reach e6 from?', 'f4 leads to e6. What reaches f4 from c1?'] } ],
      nudge: 'Find a knight route from c1 to e6.',
      after: { arrows: [['c1','d3','y'],['d3','f4','y'],['f4','e6','y'],['g4','g5','b']], marks: { e6: 'y' },
        text: 'Nd3, Nf4 and Ne6. Once the knight lands, a well-timed g4–g5 finishes Black off.' } },
    { t: 'read', fen: D.d8, arrows: [['c1','d3','y'],['d3','f4','y'],['f4','e6','y']], marks: { e6: 'y', d5: 'y' }, title: 'Destination first, path second',
      body: `<p>A <b>hole</b> is a square that enemy pawns can no longer attack. Knights especially love holes deep in enemy territory, because there they’re strong and can’t be chased away.</p>
<p>The thinking order matters: see which piece needs a better home, pick its destination, then find the route.</p>` }
  ]},

  /* ───────────── 7 DEVELOPMENT ───────────── */
  { id: 'development', title: 'Lead in development', n: 7, pages: 'pp. 9–10', steps: [
    { t: 'line', fen: D.start, title: 'A gambit is a trade',
      body: 'Opening gambits trade material for development. Step through.',
      lines: [ { moves: ['e4','c5','d4','cxd4','c3|A gambit: White offers a pawn for quick development.','dxc3','Nxc3','Nc6','Nf3','d6','Bc4|Count the pieces in play: three for White, one for Black. White’s others can come out faster too.'] } ] },
    { t: 'choice', fen: D.start, pre: ['e4','c5','d4','cxd4','c3','dxc3','Nxc3','Nc6','Nf3','d6','Bc4'], orient: 'b', title: 'A pawn up, two pieces behind',
      q: 'You’re Black. What should you aim for over the next few moves?',
      opts: [
        { x: 'Keep the position closed until your king has castled', ok: true },
        { x: 'Win a second pawn while White is busy developing', fb: 'That’s how gambits get their quick wins: every capture opens another line for White’s pieces.' },
        { x: 'Open the center to get your own bishops into play', fb: 'Open lines help the side with more pieces out, and that’s White: three against one.' } ],
      after: { text: 'This is the material vs. development imbalance behind every gambit. Black’s extra pawn will still be there later, but White’s lead won’t. So keep things closed until the king is castled and the other pieces join in.' } },
    { t: 'move', fen: D.d9, orient: 'b', title: 'Keep it closed',
      body: '<p>Black played 6…Nf6?! (6…e6 and 6…a6 were more prudent), and White hit back with <b>7.e5!</b>, offering a second pawn to rip open the center.</p>',
      q: 'Black to move. Find the reply that refuses to open the position.',
      seq: [ { ok: ['Ng4'],
        wrong: {
          dxe5: { fb: 'This is exactly what White wants: the d-file opens, the queens come off with check, and Black’s king is caught in the middle. It’s the book’s main line.', line: ['dxe5','Qxd8+'] },
          Nxe5: { fb: '7…Nxe5?? 8.Nxe5 dxe5 9.Bxf7+ lets White pick up the black queen.', line: ['Nxe5','Nxe5','dxe5','Bxf7+'] } },
        hints: ['Don’t capture anything: capturing opens lines.', 'Move the attacked knight forward instead of retreating it.'] } ],
      nudge: 'Black should avoid opening lines while his king is still in the middle.',
      after: { text: '7…Ng4! sidesteps the attack without opening any lines.' } },
    { t: 'move', fen: D.d9, pre: ['dxe5','Qxd8+','Nxd8'], title: 'Punish the central king',
      body: '<p>In the book’s line Black took on e5, and after 8.Qxd8+ recaptured with 8…Nxd8? (8…Kxd8 was a better try).</p>',
      q: 'White to move. Find all three moves to checkmate.',
      seq: [
        { ok: ['Nb5'], reply: 'Kd7??', say: 'Threatening Nc7+, forking king and rook. 9…Rb8 would still fight; 9…Kd7?? loses at once.',
          hints: ['Which square would fork Black’s king and a8-rook?', 'The c3-knight can reach c7 via b5.'] },
        { ok: ['Nxe5+'], reply: 'Ke8', say: 'Another knight joins with check.',
          hints: ['Use your other knight.', 'Capture with check.'] },
        { ok: ['Nc7#'], say: 'Checkmate! Lead in development, open lines and a king in the center.',
          hints: ['Look at the squares around e8. Which are covered?', 'A knight check from c7.'] } ],
      nudge: 'Use the knights against the king stuck in the middle.' },
    { t: 'read', fen: D.d9, pre: ['dxe5','Qxd8+','Nxd8','Nb5','Kd7','Nxe5+','Ke8','Nc7#'], title: 'You’re outnumbered!',
      body: `<p>A lead in development means <b>more pieces fighting</b> right now. Silman’s advice:</p>
<ul><li><b>Ahead in development?</b> Open the position before your opponent catches up.</li>
<li><b>Behind?</b> Keep it closed until your king is castled and your army has joined in.</li></ul>
<p>A lead in development doesn’t last. It’s a <b>dynamic</b> plus, as you’ll see in lesson 10.</p>` }
  ]},

  /* ───────────── 8 INITIATIVE ───────────── */
  { id: 'initiative', title: 'Initiative', n: 8, pages: 'pp. 10–11', steps: [
    { t: 'read', fen: D.d10, orient: 'b', title: 'Calling the shots',
      arrows: [['h4','g6','r'],['c4','e3','b'],['e3','d5','b']], marks: { c4: 'y', a2: 'y' },
      body: `<p>Silman calls the initiative <b>a physical manifestation of a psychological battle</b>: each side pushes its own view of the position, hoping the other will drop its plans and react. That’s why he prefers the name <b>Pushing Your Own Agenda</b>.</p>
<p>Here White has just played 1.Nh4, threatening 2.Ng6 (hitting queen and rook) and later Nf5. White would also like to swing the c4-knight to e3 and then d5. Black, meanwhile, would love to exploit that loose knight on c4 and the unprotected a2-pawn.</p>` },
    { t: 'move', fen: D.d10, orient: 'b', title: 'Defend and push your agenda',
      q: 'Black to move. Find the move that stops 2.Ng6 <i>and</i> creates a threat of its own.',
      seq: [ { ok: ['Qf7'],
        wrong: { Kh7: { fb: 'It stops Ng6, but it’s purely defensive, so White keeps pushing his agenda: 2.Bxc5 Qxc5 3.Ne3 Nb6 4.Nd5!, and White calls the shots.', line: ['Kh7','Bxc5','Qxc5','Ne3','Nb6','Nd5'] } },
        hints: ['Which Black pieces could cover g6?', 'Put the queen on a square that guards g6 and lines up behind the e6-bishop toward c4.'] } ],
      nudge: 'Ask two questions: does it stop 2.Ng6, and does it give White something to worry about?',
      after: { arrows: [['f7','c4','r'],['f7','g6','g']],
        text: '1…Qf7! stops Ng6 and adds a second attacker on c4. It defends and pushes Black’s agenda at the same time.' } },
    { t: 'choice', multi: true, fen: D.d10, pre: ['Qf7'], orient: 'b', title: 'Who’s reacting now?',
      q: 'After 1…Qf7, which statements are true? Tick all that apply.',
      opts: [
        { x: '2.Ng6 is stopped', ok: true },
        { x: 'The c4-knight is attacked twice: the bishop, with the queen behind it', ok: true },
        { x: 'The e3-square isn’t available for the c4-knight', ok: true },
        { x: 'Any other knight retreat drops the a2-pawn', ok: true },
        { x: 'Black’s king has been weakened', fb: 'The queen still guards the kingside. Black’s king is fine.' },
        { x: 'Black now threatens …Qxf2+ down the f-file', fb: 'Black’s own pawn on f6 blocks the f-file, so f2 is safe. Look at the other diagonal the queen now uses.' } ],
      after: { marks: { c4: 'r', a2: 'r' }, text: 'Suddenly Black dictates the game, and White has to scramble to hold his position together.' } },
    { t: 'line', fen: D.d10, pre: ['Qf7'], orient: 'b', title: 'White’s unappetizing choices',
      body: 'Pick a tab to see each of White’s options.',
      lines: [
        { name: '2.Rxd7', moves: ['Rxd7','Rxd7','Bxc5','Bxc4','Qg4','Bxf1','Bxf1|(5.Bxf8 Bxg2 is no better.)','Rfd8|Black is two exchanges up.'] },
        { name: '2.Bxc5', moves: ['Bxc5','Bxc4'] },
        { name: '2.Rd5!?', moves: ['Rd5|An imaginative try to regain the initiative. White hopes for 2…Bxd5 3.exd5 Ne7 4.Nxa5 Bxe3 5.fxe3 Nxd5 6.Nf5.','b6!|This ends the nonsense and leaves White in a quandary.'] },
        { name: '2.b3', moves: ['b3','Bxc4','bxc4','Bxe3','fxe3|White is left with an exceptionally ugly pawn formation.'] } ] },
    { t: 'read', fen: D.d10, pre: ['Qf7'], orient: 'b', title: 'Push your own agenda',
      body: `<p>When you must defend, look for the defensive move that <b>also makes a threat</b>. A purely passive move hands your opponent the initiative, and you end up reacting to his plans.</p>
<p>The book returns to this in Part Four, in the chapter “Macho Chess”.</p>` }
  ]},

  /* ───────────── 9 KING SAFETY ───────────── */
  { id: 'king-safety', title: 'King safety', n: 9, pages: 'pp. 11–12', steps: [
    { t: 'choice', multi: true, fen: D.d11, title: 'The price of a pawn',
      q: 'White has sacrificed a pawn. What does he have for it? Tick all that apply.',
      opts: [
        { x: 'A lead in development', ok: true },
        { x: 'Black’s king is still in the center', ok: true },
        { x: 'The bishop pair', fb: 'Both sides still have both bishops.' },
        { x: 'More space in the center', fb: 'White has no central pawns left, while Black’s pawns on c6 and e6 hold the middle.' } ],
      after: { marks: { e8: 'r', g1: 'g' }, text: 'A lead in development plus an uncastled enemy king: time to strike before Black gets castled.' } },
    { t: 'move', fen: D.d11, title: 'Drag down the king',
      q: 'Punish the central king. Find White’s moves all the way to mate (4 moves).',
      seq: [
        { ok: ['Nxf7'], reply: 'Kxf7', say: 'This rips away the king’s shelter. 1…Qc7 2.Nxh8 was the lesser evil, but Black’s game is over either way.',
          hints: ['Which Black pawn is shielding the king?', 'Sacrifice a knight on f7.'] },
        { ok: ['Qxe6+'], reply: 'Kg6', say: 'The queen crashes in with check. (2…Kf8 3.Qf7# is even quicker.)',
          hints: ['The queen’s path to e6 is clear now.', 'Capture on e6 with check.'] },
        { ok: ['Bd3+'], reply: 'Kh5', say: 'Another piece joins with check.',
          hints: ['Bring a bishop in with check.', 'The c4-bishop can check from d3.'] },
        { ok: ['Qh3#'], say: 'Checkmate. The king never got to castle.',
          hints: ['Which squares can the king still use?', 'A queen check on the h-file.'] } ],
      nudge: 'Black’s king is still in the center. Rip away its shelter.' },
    { t: 'read', fen: D.d11, pre: ['Nxf7','Kxf7','Qxe6+','Kg6','Bd3+','Kh5','Qh3#'], title: 'Avoid it like the plague',
      body: `<p>Silman says an uncastled king should usually be avoided like the plague. This book isn’t about attacking technique. The goal is to <b>recognize</b> the danger of a central king, so you can punish it in your opponent’s games and never allow it in your own.</p>` }
  ]},

  /* ───────────── 10 STATICS VS DYNAMICS ───────────── */
  { id: 'statics-dynamics', title: 'Statics vs. dynamics', n: 10, pages: 'pp. 12–13', steps: [
    { t: 'read', fen: D.d12, title: 'Short-term vs. long-term',
      body: `<p>Every imbalance is one of two kinds:</p>
<ul><li><b>Dynamic</b>: temporary. It has to be used quickly, either to score a knockout or to turn it into a lasting advantage before it fades.</li>
<li><b>Static</b>: long-lasting. It can be built into an opening system, set the tune for the middlegame, and still matter in the endgame.</li></ul>
<p>Statics and dynamics show up in every phase of the game.</p>` },
    { t: 'read', fen: D.d12, title: 'One pawn, two opinions',
      body: '<p>White has an <b>isolated d-pawn</b>. Tap each player’s view.</p>',
      views: [
        { label: 'Black: a static weakness', marks: { d4: 'r', d5: 'y' }, arrows: [['c6','d4','r']],
          text: 'For Black, d4 is a static target that several pieces can gang up on, and the fine d5-square is a plus too.' },
        { label: 'White: a dynamic strength', marks: { e5: 'g', c5: 'g' }, arrows: [['f3','e5','g'],['d3','h7','g']],
          text: 'For White, d4 gains central space and controls c5 and e5. The extra room makes White’s pieces more active, ready to build a nasty kingside attack.' } ] },
    { t: 'sort', fen: D.d12, title: 'Static or dynamic?',
      q: 'Sort each advantage. Tap a bin for every item, then check.',
      bins: ['Static (long-term)','Dynamic (short-term)'],
      items: [
        ['An extra pawn', 0, 'Material lasts into the endgame.'],
        ['A lead in development', 1, 'Your opponent will eventually finish developing.'],
        ['A weak, isolated enemy pawn', 0, 'Pawns can’t move backward. The weakness stays.'],
        ['The enemy king stuck in the center', 1, 'Once it castles, the chance is gone.'],
        ['A knight on a permanent hole', 0, 'No pawn can ever chase it away.'] ] },
    { t: 'choice', fen: D.d12, title: 'Use it or lose it',
      q: 'You have a dynamic advantage, such as a lead in development. What kind of move should you look for?',
      opts: [
        { x: 'A forceful move that uses it before it fades', ok: true },
        { x: 'A quiet, solid move that improves your worst piece', fb: 'A quiet positional move usually won’t meet the needs of a dynamic position. By the time you’re done, the advantage is gone.' },
        { x: 'An early queen trade to head for the endgame', fb: 'Trades usually kill dynamic chances. That suits a static plus, such as an extra pawn.' } ],
      after: { text: 'A dynamic advantage calls for dynamic moves. Part Six of the book explores statics vs. dynamics in depth.' } }
  ]},

  /* ───────────── PLANNING ───────────── */
  { id: 'planning', title: 'Planning: creating your own future', pages: 'pp. 13–18', steps: [
    { t: 'read', fen: D.d13, title: 'Imbalances are the doorway to planning',
      body: `<p>Silman dropped complex planning systems from this edition. His conclusion: if you really understand the imbalances, they will usually <b>tell you what to do</b>:</p>
<ul><li>Have a dynamic advantage? Your move probably needs to be dynamic too.</li>
<li>Opponent has a weak pawn on an open file? You’ll want your rooks on that file.</li>
<li>Have a huge space advantage? Think twice before trading pieces.</li></ul>
<p>Next: Topalov–Sasikiran, Sofia 2007. White to move.</p>` },
    { t: 'choice', multi: true, fen: D.d13, title: 'The glance of a master',
      q: 'Which of these are true? Tick all that apply.',
      opts: [
        { x: 'White has more space on the queenside', ok: true },
        { x: 'Black’s c7-pawn is potentially weak', ok: true },
        { x: 'Black’s d5-pawn is weak, because no pawn can defend it', ok: true },
        { x: 'Black’s counterplay is on the kingside (Bd6, Re6, Ne4 and queen all eye it)', ok: true },
        { x: 'Black’s d6-bishop is a key piece: it guards c7 and supports any kingside attack', ok: true },
        { x: 'White’s b2-bishop is inactive', ok: true },
        { x: 'Black’s b7-bishop is his best piece', fb: 'It only defends d5, and that pawn blocks its diagonal. The d6-bishop is the one doing the work.' },
        { x: 'The e4-knight is on a permanent outpost: White can never challenge it', fb: 'White’s d3-bishop can take it at any moment, so it’s no permanent post.' } ],
      after: { marks: { b2: 'r', d6: 'y', c7: 'r', d5: 'r' }, text: 'Why is c7 weak if Black can push it? Because White’s b5-pawn takes on c6 either way (en passant after …c5), which leaves Black with a weak pawn on b6 and a hole on b5.<br>With this breakdown in hand, one idea jumps out: swap White’s worst piece for one of Black’s best.' } },
    { t: 'move', fen: D.d13, title: 'Trade your worst for their best',
      q: 'Exchange White’s worst piece for one of Black’s best.',
      seq: [ { ok: ['Ba3'], hints: ['White’s worst piece is the b2-bishop, staring at its own d4-pawn.', 'Black’s best is the d6-bishop. Offer a trade on the a3–f8 diagonal.'] } ],
      nudge: 'First name White’s worst piece and Black’s best, then find a way to swap them.',
      after: { arrows: [['a3','d6','g']], text: '15.Ba3! No calculation needed: the imbalances made the choice.' } },
    { t: 'line', fen: D.d13, title: 'The trade, and what it leaves behind',
      lines: [ { moves: [
        'Ba3!|White forces the exchange of his worst piece for the critical d6-bishop.',
        'Rc8',
        'Bxd6',
        'cxd6|16…Rxd6 would leave c7 as a permanent worry. After …cxd6 that problem is gone and e5 is covered, which ends all Nf3–e5–c6 ideas. But d5 is weak for the rest of the game.',
        'Rc1',
        'Ndf6',
        'h3|Quiet and patient. Topalov: this isn’t about concrete lines, but about clear positional weaknesses.' ] } ] },
    { t: 'choice', multi: true, fen: D.d14, title: 'Build Topalov’s plan',
      body: '<p>Topalov, one of the most aggressive players in the world, says he knew it didn’t matter how long this took.</p>',
      q: 'Look past the next move. Which ideas belong in White’s long-term plan? Tick all that apply.',
      opts: [
        { x: 'Chase the e4-knight away with f2–f3', ok: true },
        { x: 'Aim two pieces at the d5-pawn, with the bishop on b3', ok: true },
        { x: 'Trade the rooks on the c-file', ok: true },
        { x: 'Gain space by pushing the kingside pawns', ok: true },
        { x: 'Trade the d3-bishop for the e4-knight', fb: 'Black takes back with the d-pawn, and his weakness on d5 is gone. Chase the knight instead.' },
        { x: 'Go for a quick mating attack, his specialty', fb: 'That’s taste. Black’s weaknesses are here to stay, so the board asks for a slow buildup.' } ],
      after: { arrows: [['f2','f3','g'],['d3','c2','b'],['c2','b3','b'],['b3','d5','r'],['g2','g4','y'],['h3','h4','y']], marks: { d5: 'r', e4: 'y' },
        text: 'Every part comes straight from the imbalances. Knights need advanced squares, so kick the knight. d5 is weak, so aim at it. Once the rooks are off, Black’s structural problems stand out even more. And kingside space is one more plus.' } },
    { t: 'line', fen: D.d14, title: 'The plan in action',
      body: 'Watch each move serve the plan. After move 32 it becomes a time-trouble scramble.',
      lines: [ { moves: [
        'Re7','Qb3','h6','Rxc8','Qxc8','Rc1','Rc7','Rxc7','Qxc7',
        'Qc2|The rooks are gone, just as Topalov predicted.',
        'Qe7',
        'Qc1|The queen holds the c-file and also defends e3, preparing f2–f3.',
        'g6','Nh2','Kg7',
        'h4|Kingside space, takes g5 from the e4-knight, and threatens to win with f2–f3.',
        'Ne8',
        'f3|The advanced knight gets chased away.',
        'N4f6','Nf1','h5',
        'Nf4',
        'Nd7|29…Nc7 followed by …Ne6 was a better setup.',
        'Qe1','Nf8','Qg3','Kh6',
        'Nxh5!?|Upping the ante in Black’s time pressure. The patient 32.Kf2 and Nf1–d2–b1–c3 would have kept the grind going.',
        'gxh5|32…Kxh5?? 33.Qf4 wins outright.',
        'Qg8','f5|The only move.',
        'Ng3','Ng7','Bxf5','Ng6','Bxg6','Kxg6',
        'Nxh5!','Qxe3+','Kh2',
        'Qe7??|Black cracks in time trouble. 38…Qxd4 would most likely have drawn.',
        'Nf4+','Kf6','g4','Qf7','Qd8+','Qe7','Qg8','Qf7','Qd8+','Qe7',
        'Qxe7+|(44.Qxb6 was even stronger.)',
        'Kxe7','Kg3','Ne6','Nxe6','Kxe6','f4','Bc8','f5+','Kf7','h5','Bd7','h6','Kg8','Kf4','Be8','Kg5','Kf7','h7','Kg7','h8=Q+','Kxh8','Kf6','Bxb5','Ke7','Bd3','f6','Bg6','f7','Bxf7','Kxf7|1–0.' ] } ] },
    { t: 'read', fen: D.d15, title: 'Short–Timman, Tilburg 1991',
      body: `<p>White is in complete control. He owns the d-file, which turns Black’s rooks into spectators, and his queen sits on one of Black’s weakened kingside dark squares. Black can hardly move, so White doesn’t have to fear any counterattack.</p>
<p>Agonizing over a plan without consulting the imbalances can be frustrating. Ask the imbalance question instead: <b>“I own the kingside dark squares. What other pieces can penetrate on them?”</b></p>` },
    { t: 'move', fen: D.d15, title: 'Down the dark-square highway',
      q: 'Find the move that sends a new piece onto the dark squares.',
      seq: [ { ok: ['Kf4'],
        wrong: {
          Ng5: { fb: 'It jumps to a dark square and threatens f7, but 1…Qxg2+ spoils the party.', line: ['Ng5','Qxg2+'] },
          Rf4: { fb: 'It heads for f7, but 1…Qxd7 is embarrassing. The d4-rook was protecting d7.', line: ['Rf4','Qxd7'] } },
        hints: ['Candidates: Ng5? Rf4? What’s left?', 'If a bishop on d2 could go to h6 and force mate, you’d play it. Why not use the king the same way?'] } ],
      nudge: 'Which White piece can walk along the dark squares toward Black’s king and can’t be stopped?',
      after: { arrows: [['f4','g5','y'],['g5','h6','y']], text: '1.Kf4! shocks many players, because beginner training says keep the king home until the endgame. But if it’s safe, why not use it?' } },
    { t: 'move', fen: D.d15, pre: ['Kf4','Bc8'], title: 'Keep walking',
      q: 'Black attacks the d7-rook. Ignore it and continue the plan.',
      seq: [ { ok: ['Kg5'], say: 'Threatening Kh6 followed by mate on g7. Timman resigned.',
        hints: ['The king isn’t finished yet.', 'Next stop: g5, then h6.'] } ],
      nudge: 'The rook doesn’t matter. The king walk does.' },
    { t: 'line', fen: D.d15, pre: ['Kf4','Bc8','Kg5'], title: 'Why Black resigned',
      lines: [
        { name: '2…Kh7 3.Qxg6+', moves: ['Kh7','Qxg6+','Kh8','Qh6+','Kg8','Kf6|Mate follows: White dominates the kingside dark squares.'] },
        { name: '2…Kh7 3.Rxf7+', moves: ['Kh7','Rxf7+','Rxf7','Qxf7+','Kh8','Kh6|The king finishes its journey with deadly effect.'] } ] },
    { t: 'read', fen: D.d15, pre: ['Kf4','Bc8','Kg5'], title: 'Plan, or imbalance consciousness?',
      body: `<p>Was Short’s king walk a plan, or just imbalance consciousness at work? Silman says call it anything you like. What matters is <b>what found the move: the imbalances.</b></p>` }
  ]},

  /* ───────────── THREE THINKERS ───────────── */
  { id: 'three-thinkers', title: 'Mr. Metallic, Mr. Pink & Mr. Orange', pages: 'pp. 18–23', steps: [
    { t: 'read', fen: D.start, title: 'Meet the three thinkers',
      body: `<p>Silman’s fun game from “Fantasyland 2009” has three kinds of players:</p>
<ul><li><b class="vo m">Mr. Metallic</b> wants to think like a machine and quotes engine numbers (+0.18!) without understanding them.</li>
<li><b class="vo p">Mr. Pink</b> knows nothing of imbalances. For him, chess is material and threats.</li>
<li><b class="vo o">Mr. Orange</b> is an imbalance aficionado.</li></ul>
<p>Metallic and Pink team up as White; Orange plays Black. White calculates better, but Black knows the opening better. Comments are paraphrased.</p>` },
    { t: 'line', fen: D.start, title: 'The opening',
      lines: [ { moves: [
        `e4|${M('Any sensible move keeps us 0.12–0.18 ahead. I’ll take the 0.18!')}<br>${P('Does it hang anything? No. Once the bishop and queen come out, we’ll shred him.')}<br>${R('Central space, open lines for the bishop and queen, and control of d5.')}`,
        `d5|${R('They seem like aggressive sorts, so I’ll throw a bit of violence back.')}<br>${M('An inferior reply. We’re 0.37 up!')}<br>${P('Our e-pawn is hanging! Take it, and when he recaptures we’ll hit his queen.')}`,
        `exd5|${R('The best reply. I’ll develop and recapture with my knight.')}`,
        `Nf6|${M('By definition I eat everything that’s offered.')}<br>${P('He didn’t allow …Qxd5 Nc3. Now we keep the pawn with c4.')}`,
        `c4|${R('If they meet …c6 with d4, it’s a Caro-Kann Panov, which I play anyway.')}`,
        `c6|${M('He’s giving us a pawn! At least +0.26.')}<br>${P('And if 4.dxc6 Bg4? Then 5.cxb7!! Bxd1 6.bxa8=Q. I’m a genius!')}`,
        `dxc6|${R('They took it! I’m a pawn down, but after I recapture I’ll have real assets.')}` ] } ] },
    { t: 'choice', multi: true, fen: D.d16, orient: 'b', title: 'Think like Mr. Orange',
      q: 'After 4…Nxc6, Black is a pawn down. What did Mr. Orange get for it? Tick all that apply.',
      opts: [
        { x: 'A lead in development (a dynamic plus)', ok: true },
        { x: 'Control of the hole on d4 (a long-term static plus)', ok: true },
        { x: 'Pressure on White’s backward d-pawn (another static plus)', ok: true },
        { x: 'A safer king', fb: 'Neither side has castled yet. That isn’t Orange’s trump.' },
        { x: 'Pressure down the half-open e-file', fb: 'Black’s own pawn still stands on e7, so the e-file isn’t his to use.' } ],
      after: { marks: { d4: 'y', d2: 'r' }, text: 'Mr. Orange sees a mix of dynamic and static compensation. To Mr. Metallic it’s just “a pawn is a pawn”.' } },
    { t: 'line', fen: D.d16, orient: 'b', title: 'Development vs. the pawn',
      lines: [ { moves: [
        `Nc3|${M('A pity: the other recapture was +0.72. Still, a pawn is a pawn.')}<br>${P('We’re a pawn up. Any threats? Just …Bg4. Get our guys out, castle, and win the endgame.')}`,
        `e5|${R('More control of d4, and my bishop is free. It weakens d5, but he’s too far behind in development to use it for a long time.')}<br>${M('+0.09. Still in charge, still a pawn up.')}`,
        `d3|${P('This stops …e4 after Nf3. Then Nf3, Be2, castle, and on to glory.')}`,
        `Bf5|${R('It targets his weakness on d3 and prepares a well-timed …e4. …Qd7 and …0-0-0 could pile up on d3 later. I don’t want to trade my dark-squared bishop on c3: the b-pawn would take back and cover the d4-hole.')}`,
        `Nf3|${P('Can we make threats? Qf3 runs into …Nd4. Just develop, castle, and slide into the pawn-up endgame.')}`,
        `e4|${R('His king is still in the middle, so I’ll play aggressively.')}<br>${M('8.Nh4 keeps us 0.17 ahead. We’re doing well after 8…Bg4 9.f3 exf3 10.Nxf3 Bc5 11.Qe2+!')}<br>${P('No way. 11…Kd7! and …Re8 scares me to death. Take on e4.')}`,
        `dxe4|${R('Any opening of the position favors my lead in development.')}`,
        `Nxe4|${M('9.Be3 Bb4 10.Qb3 Qf6 11.Rc1 Bh3… +0.22 for us!')}<br>${P('Who plays a move like …Bh3? This is insane. Just play Be2 and castle!')}`,
        'Be2' ] } ] },
    { t: 'move', fen: D.d16, pre: ['Nc3','e5','d3','Bf5','Nf3','e4','dxe4','Nxe4','Be2'], orient: 'b', title: 'Develop with a threat',
      q: 'Mr. Orange to move. White is about to castle. Play with as much energy as possible: develop with a threat!',
      seq: [ { ok: ['Bb4'], hints: ['Which Black piece is still undeveloped?', 'Pin the c3-knight.'] } ],
      nudge: 'Before White castles, develop a piece and create a threat at the same time.',
      after: { text: '9…Bb4 develops with a threat, and 10.Qb3 runs into 10…Nc5.' } },
    { t: 'line', fen: D.d17, orient: 'b', title: 'Mr. Orange cashes in',
      lines: [ { moves: [
        `Bd2|${M('10.Qb3 Nc5 11.Qd1 Bxc3+… is −0.34, so we play Bd2.')}<br>${R('He wants to trade a lot of stuff. I’ll take on d2 and leave him in a nasty pin.')}`,
        'Nxd2','Nxd2','Nd4',
        'Rc1|(12.0-0 Bc2 13.Qe1 0-0 and White’s in bad shape.)',
        'O-O','Nf1|(13.0-0 loses the exchange to 13…Nxe2+ 14.Qxe2 Bd3.)',
        'Qg5|(13…Qb6 might have been best.)',
        'Ne3','Rad8',
        'h4|It turns out we were following a real game: B. Savchenko–K. Asrian, Moscow 2007.',
        'Qf6|Silman’s move for Black, and very strong. (16.Nd5 Rxd5 17.cxd5 Re8 doesn’t save White.)',
        'O-O','Nxe2+','Qxe2',
        'Bd3|Black wins material. Imbalances beat engine-parroting and threat-counting.' ] } ] },
    { t: 'sort', fen: D.start, pre: ['e4','d5','exd5','Nf6','c4','c6'], orient: 'b', title: 'Who said it?',
      q: 'Five moments of the game, one at a time. Who had this (paraphrased) thought?',
      bins: ['Metallic','Pink','Orange'],
      items: [
        ['After 3…c6: “We’re 0.26 up and a pawn ahead. Still looks nice for us.”', 0, 'A number with no understanding behind it.'],
        ['After 5.Nc3: “Any threats? No? Then let’s castle and win the pawn-up endgame.”', 1, 'Only threats and material.',
          { fen: D.d16, pre: ['Nc3'] }],
        ['After 5…e5: “…e5 weakens d5, but he’s too far behind in development to use it.”', 2, 'Weighing a static weakness against a dynamic plus.',
          { fen: D.d16, pre: ['Nc3','e5'] }],
        ['After 6…Bf5: “…Bf5 targets his weak d3-pawn and prepares …e4.”', 2, 'A move chosen because of the imbalances.',
          { fen: D.d16, pre: ['Nc3','e5','d3','Bf5'] }],
        ['After 8…Nxe4, on hearing 9.Be3 Bb4 10.Qb3 Qf6 11.Rc1 Bh3: “I didn’t understand those moves. Let’s just castle!”', 1, 'Caveman basics: attack, defend, threats and calculation.',
          { fen: D.d16, pre: ['Nc3','e5','d3','Bf5','Nf3','e4','dxe4','Nxe4'] }] ] },
    { t: 'read', fen: D.d17, pre: ['Bd2','Nxd2','Nxd2','Nd4','Rc1','O-O','Nf1','Qg5','Ne3','Rad8','h4','Qf6','O-O','Nxe2+','Qxe2','Bd3'], title: 'Be Mr. Orange',
      body: `<p><b class="vo m">Mr. Metallic</b> is the engine pandemic: fans parrot “Topalov is 1.02 up!” without understanding why. Ask him “What’s going on here?” and he can’t answer. <b>A chess engine can be very useful, but it can also become a crutch that stops you improving.</b></p>
<p><b class="vo p">Mr. Pink</b> has only caveman basics: attack, defend, threats and calculation. Everyone needs those, but they aren’t enough.</p>
<p><b class="vo o">Mr. Orange</b> couldn’t calculate as deeply as his opponents, but he saw far more, because he understood both quiet static positions and sharp dynamic ones.</p>` }
  ]},

  /* ───────────── TALK TO THE BOARD ───────────── */
  { id: 'talk-to-the-board', title: 'Talk to the board', pages: 'pp. 23–28', steps: [
    { t: 'read', fen: D.d18, title: 'Your internal dialogue',
      body: `<p>Most players stare at the board thinking “I go there, he goes there…” That’s pure calculation, driven by fear, aggression, or the hunt for <i>anything</i> that seems reasonable.</p>
<p>Silman’s test: at any moment, could you <b>lecture someone about the pros and cons of the position for both sides</b>? If not, finding the right move is like asking for driving directions to an unknown place.</p>
<p>The routine:</p>
<ol class="steps3"><li><b>Armageddon Discourse.</b> Check for crude threats and basic tactics. (Players over about 1800 do this subconsciously; do it deliberately if you blunder.)</li>
<li><b>List the imbalances</b> for both sides.</li>
<li><b>Ask the board:</b> “What move or series of moves tries to take advantage of these factors?”</li></ol>
<p>Don’t hunt for “plans”. Hunt for moves that cater to the imbalances, and plans will often appear by themselves.</p>` },
    { t: 'choice', multi: true, fen: D.d18, title: 'Kamsky–Topalov, Sofia 2009',
      q: 'White to move. Step 2: which pluses does White have? Tick all that apply.',
      opts: [
        { x: 'A hole on f6, created by …g6', ok: true },
        { x: 'A lead in development', ok: true },
        { x: 'Black’s king is still in the center', ok: true },
        { x: 'A passed pawn on e5', fb: 'Black’s e6-pawn stands right in front of it, so it isn’t passed.' },
        { x: 'Control of the open d-file', fb: 'Black’s d5-pawn still stands on the file, so it isn’t open.' } ],
      after: { marks: { f6: 'y', e8: 'r', e5: 'b' }, text: 'Black intends …Bg7, tying White to the e5-pawn, then …0-0, which fixes most of his problems. White’s pluses are dynamic. He has to get something going now.' } },
    { t: 'move', fen: D.d18, title: 'Step 3: ask the board',
      q: 'Which move tries to use White’s pluses before …Bg7 and …0-0?',
      seq: [ { ok: ['c4'],
        wrong: {
          Bg5: { fb: 'It eyes f6 but achieves nothing after 12…Bg7: 13.Bf6? Bxf6 14.exf6 Ng8 just wins White’s pawn.', line: ['Bg5','Bg7','Bf6','Bxf6','exf6','Ng8'] },
          Qd2: { fb: 'Possible: 12…Bg7 13.Bh6 trades the dark-squared bishops (that might highlight the weak f6-square and leave his king a bit loose). But after 13…Bxh6 14.Qxh6 Nf5 15.Qd2 Nh4 it isn’t much.', line: ['Qd2','Bg7','Bh6','Bxh6','Qxh6','Nf5','Qd2','Nh4'] } },
        hints: ['Black is one or two moves from castling. White needs open lines now.', 'Strike at the d5-pawn with a pawn.'] } ],
      nudge: 'Find a move that tries to rip open the position while Black’s king is still in the center.',
      after: { text: 'Kamsky chose 12.c4, trying to rip the position open before Black castles.' } },
    { t: 'line', fen: D.d18, title: 'Both players talk to the board',
      body: 'Every thought in this game is about imbalances (paraphrased).',
      lines: [ { moves: [
        'c4|<b>Black:</b> Makes sense. But if he takes on d5, my knight gets a great home there, and in a bishop-vs-knight battle I want my knights well placed. I’ll continue with …Bg7.',
        'Bg7|<b>White:</b> He’s about to castle, so I have to follow through.',
        'cxd5','Nxd5|<b>Black:</b> I can’t be worse with a knight like this!',
        'Bc5|<b>Black:</b> My king is in the center, so no 14…Nxe5?? 15.Nxe5 Bxe5 16.Bb5+. But I don’t mind trading dark-squared bishops.',
        'Bf8|<b>White:</b> I won’t take on f8, because that helps his king reach g7. Instead 15.Qc1, intending Bxf8 and Qh6+.',
        'Qc1|<b>Black:</b> Interesting. But his queen is on a file my rook can use. After 15…Rc8 16.Bxf8 I have a little tactic.',
        'Rc8','Bxf8','Nd4|The little tactic: the c8-rook hits the queen, and …Nxe2+ comes with check. Black wins his piece back before White can give a check on h6.<br><b>White:</b> When a guy plays well, he plays well. He didn’t let me achieve any of my goals.',
        'Qd1',
        'Nxe2+','Qxe2','Kxf8','Rac1',
        'Kg7|<b>White:</b> I have nothing. Time to tighten up and draw.<br>The game was drawn in 43 moves.' ] } ] },
    { t: 'read', fen: D.d19, title: 'Nisipeanu–Milov, Warsaw 2005',
      marks: { g7: 'r', h8: 'y', f6: 'y', d6: 'y' }, arrows: [['h6','f8','r'],['c4','g8','b']],
      body: `<p>A sharp, double-edged position. White could think about Black’s potentially weak pawns on a6, c5 and e4 (or his own on f2 and h2), but a <b>dynamic position calls for a dynamic solution</b>.</p>
<p>What catches the eye:</p>
<ul><li>The g7-knight is pinned.</li><li>If the bishop weren’t on h6, <b>Qh8+</b> would win.</li><li>If <b>Qf6</b> were possible, it would win the knight.</li><li>If <b>d5–d6</b> could be played, the a2–g8 diagonal would open for the c4-bishop.</li></ul>` },
    { t: 'choice', fen: D.d19, title: 'The ideal move',
      q: 'Which bishop move deals with all of these factors at once?',
      opts: [
        { x: '1.Bf4', ok: true },
        { x: '1.Bg5', fb: 'It clears the h-file, but does it hit the queen or support d6? Look for a square that does everything.' },
        { x: '1.Bxg7+', fb: 'It gives up the bishop that’s pinning the knight, and Black recaptures with the king.' } ],
      after: { arrows: [['f4','d6','g'],['h4','h8','g']],
        text: '1.Bf4 opens the h-file for Qh8+, attacks the queen and supports d6. There’s just one problem: it loses to 1…Qxf4 2.Qh8+ Ke7 3.Qxg7 Qxf2+.' } },
    { t: 'move', fen: D.d19, title: 'Don’t say “I can’t”',
      q: 'Bf4 is ideal but hangs. Find a move that makes Bf4 possible.',
      seq: [ { ok: ['Rg4'],
        wrong: {
          Bf4: { fb: 'The ideal move, but it can be taken: 1…Qxf4 2.Qh8+ Ke7 3.Qxg7 Qxf2+.', line: ['Bf4','Qxf4','Qh8+','Ke7','Qxg7','Qxf2+'] },
          Bg5: { fb: 'Respectable: 1…Kg8 2.Be7, or 1…Qxh2 2.Qxh2 Bxh2 3.Rh1. After 1…Nh5 2.Qxe4 White is better. But you can do much more.', line: ['Bg5','Nh5','Qxe4'] } },
        hints: ['Which White piece could defend the f4-square?', 'A rook lift along the g-file guards f4.'] } ],
      nudge: 'You want to play Bf4, so find a move that defends f4 first.',
      after: { arrows: [['g4','f4','g'],['h6','f4','g']], text: '1.Rg4! Now 2.Bf4 is threatened, and Black has no good way to deal with it.' } },
    { t: 'line', fen: D.d19, pre: ['Rg4'], title: 'There was no defense',
      lines: [
        { name: 'Game: 1…Qxh2', moves: ['Qxh2|Discouraged, Black collapses at once.','Qf6|1–0. Black had no wish to see 2…Be5 3.Bxg7+ or 2…Qxh6 3.d6.'] },
        { name: '2…Be5', moves: ['Qxh2','Qf6','Be5','Bxg7+'] },
        { name: '2…Qxh6', moves: ['Qxh2','Qf6','Qxh6','d6|The a2–g8 diagonal opens for the c4-bishop.'] },
        { name: '1…Qb6', moves: ['Qb6','d6','Qxd6|(2…Bxd6 3.Qf6)','Bf4|The ideal move at last. (2.Rxe4 Kg8 3.d6 Qxd6 4.Bf4 wins too.)'] },
        { name: '1…Kg8', moves: ['Kg8','Bf4','Qd7','Bxc7','Qxc7','Rxg6|Pretty grim for Black.'] } ] },
    { t: 'read', fen: D.d19, pre: ['Rg4','Qxh2','Qf6'], title: '“I want to do it and I will find a way!”',
      body: `<p>Nisipeanu knew Bf4 was ideal but not yet possible. Instead of saying “I can’t”, he found a way to make it a reality.</p>
<p>You now know what an imbalance is, and that imbalances can show you what’s going on in most positions. The book goes on to give each one its own deep dive, and the next two chapters here follow it into the minor pieces.</p>` },
    { t: 'read', fen: D.start, title: 'Ten questions for your own games',
      body: `<p>No crude threats against you? Then run down the list, for both sides:</p>
<ol>
<li><b>Minor pieces:</b> whose are better? Can I swap my worst for his best?</li>
<li><b>Pawns:</b> which one is weak, and which one can run?</li>
<li><b>Space:</b> more? Keep pieces on and break in. Less? Trade.</li>
<li><b>Material:</b> can I take something safely?</li>
<li><b>Files:</b> who owns the open one, and who can contest it?</li>
<li><b>Holes:</b> which square can no pawn guard? What’s my route to it?</li>
<li><b>Development:</b> ahead? Open lines. Behind? Keep them closed.</li>
<li><b>Initiative:</b> does my move make a threat of its own?</li>
<li><b>Kings:</b> is one still in the center?</li>
<li><b>Statics or dynamics:</b> will my plus last? If not, use it now.</li>
</ol>
<p>To practice, pick three positions from your last game and say out loud what each side has. Where you get stuck is the lesson to reread. Ready to test yourself?</p>` }
  ]},
  ],

  test: { title: 'Chapter test', pages: 'pp. 3–28', pass: 'Imbalance consciousness is switching on. You’re ready for the next part.', questions: [
    { t: 'choice', ref: 'intro', fen: D.d2, q: 'An imbalance is…',
      opts: [ { x: 'any significant difference between the two positions', ok: true }, { x: 'a material advantage of at least a pawn' }, { x: 'a tactical threat you haven’t parried' }, { x: 'an engine evaluation above +1.00' } ] },
    { t: 'choice', ref: 'open-file', fen: D.d7, q: 'Which imbalance is the heart of this position (White to move)?',
      opts: [ { x: 'Control of a key file', ok: true }, { x: 'Material' }, { x: 'Lead in development' }, { x: 'King safety' } ],
      after: { text: 'White’s doubled rooks own the only open file on the board.' } },
    { t: 'move', ref: 'planning', fen: D.d15, q: 'White owns the kingside dark squares. Find the winning move.',
      seq: [ { ok: ['Kf4'], wrong: { Ng5: { fb: '1…Qxg2+.', line: ['Ng5','Qxg2+'] }, Rf4: { fb: '1…Qxd7.', line: ['Rf4','Qxd7'] } } } ] },
    { t: 'choice', ref: 'statics-dynamics', fen: D.d12, q: 'Which of these is a dynamic (short-term) plus?',
      opts: [ { x: 'A lead in development', ok: true }, { x: 'An extra pawn' }, { x: 'A weak enemy pawn' }, { x: 'A knight on a permanent hole' } ],
      after: { text: 'The other side catches up in development sooner or later. The other three can last into the endgame.' } },
    { t: 'square', ref: 'weak-square', fen: D.d8, q: 'Click the best square for White’s knight.', ok: ['e6'], near: { d5: 'Good, but there’s a better one.' } },
    { t: 'move', ref: 'talk-to-the-board', fen: D.d19, q: 'Bf4 would be ideal but hangs. Find the move that makes it possible.',
      seq: [ { ok: ['Rg4'], wrong: { Bf4: { fb: '1…Qxf4 2.Qh8+ Ke7 3.Qxg7 Qxf2+.', line: ['Bf4','Qxf4','Qh8+','Ke7','Qxg7','Qxf2+'] } } } ] },
    { t: 'choice', ref: 'intro', fen: D.start, q: 'You should base your moves and plans on…',
      opts: [ { x: 'the imbalance-oriented facts in the position', ok: true }, { x: 'your mood and taste' }, { x: 'whatever avoids scary complications' }, { x: 'the engine’s number' } ] },
    { t: 'choice', ref: 'space', fen: D.d5, q: 'Which imbalance is the heart of this position (White to move)?',
      opts: [ { x: 'Space', ok: true }, { x: 'Material' }, { x: 'Lead in development' }, { x: 'King safety' } ],
      after: { text: 'White has more room in virtually every sector, and Black’s pieces are packed into a tight little box.' } },
    { t: 'move', ref: 'material', fen: D.d6, q: 'Embrace your inner greed. White to move.', seq: [ { ok: ['Bxb7'] } ] },
    { t: 'choice', ref: 'talk-to-the-board', fen: D.start, q: 'The “Armageddon Discourse” is…',
      opts: [ { x: 'a quick check for crude threats and basic tactics before deeper thought', ok: true }, { x: 'a full calculation of every forcing line before you choose a move' }, { x: 'the step where you list the imbalances for both sides' }, { x: 'asking the board which moves take advantage of the imbalances' } ] },
    { t: 'move', ref: 'open-file', fen: D.d7, q: 'Black wants …Rde8. Claim the e-file for good.', seq: [ { ok: ['Bc6'] } ] },
    { t: 'choice', ref: 'initiative', fen: D.d10, orient: 'b', q: 'Silman’s other name for the initiative is…',
      opts: [ { x: 'Pushing Your Own Agenda', ok: true }, { x: 'Imbalance Consciousness' }, { x: 'The Armageddon Discourse' }, { x: 'The Philosophy of Greed' } ] },
    { t: 'choice', ref: 'king-safety', fen: D.d11, q: 'Which imbalance should White exploit right now?',
      opts: [ { x: 'King safety', ok: true }, { x: 'Space' }, { x: 'Control of a key file' }, { x: 'Material' } ],
      after: { text: 'Black’s king is still in the center. White has to strike before it castles.' } },
    { t: 'move', ref: 'planning', fen: D.d13, q: 'Trade White’s worst piece for one of Black’s best.', seq: [ { ok: ['Ba3'] } ] },
    { t: 'choice', ref: 'pawn-structure', fen: D.d3, q: 'Black has two passed pawns to White’s one. Why is White winning?',
      opts: [ { x: 'White’s passer is further advanced and all his pieces support it', ok: true }, { x: 'White has more material' }, { x: 'Black’s passed pawns are both blockaded' }, { x: 'White controls the only open file' } ] },
    { t: 'move', ref: 'development', fen: D.d9, orient: 'b', q: 'White has just pushed his pawn to e5, and Black is behind in development. Find the reply that keeps the position closed.',
      seq: [ { ok: ['Ng4'], wrong: { dxe5: { fb: 'It opens the d-file: the queens come off with check, and Black’s king is caught in the center.', line: ['dxe5','Qxd8+'] }, Nxe5: { fb: 'It opens the center and loses the queen: 7…Nxe5 8.Nxe5 dxe5 9.Bxf7+.', line: ['Nxe5','Nxe5','dxe5','Bxf7+'] } } } ] },
    { t: 'move', ref: 'minor-piece', fen: D.d1, q: 'White’s bishop is the better minor piece. Start building a queen and bishop battery against g7, with the queen in front.', seq: [ { ok: ['Bc3'] } ] },
    { t: 'choice', ref: 'three-thinkers', fen: D.d16, orient: 'b', q: 'Black gave up a pawn for these three pluses. Which one will fade if he plays slowly?',
      opts: [ { x: 'His lead in development', ok: true }, { x: 'His control of the hole on d4' }, { x: 'His pressure on the d2-pawn' } ],
      after: { text: 'A lead in development is dynamic: use it or lose it. The hole and the backward pawn are static, so they’ll still be there later.' } },
  ]},
})
