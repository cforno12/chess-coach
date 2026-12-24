import { bookChapter } from '../book/chapter'
import type { BookColor } from '../book/types'

/* "How to Reassess Your Chess", Part Two, chapter "Knights / Psychopaths of the Chessboard!" (pp. 31–53), with its tests
   (answers pp. 431–443).
   Positions and moves come from the book's diagrams; the explanations are paraphrased study notes. The content is that
   of chapters/part2.js in cforno12/reassess-chess, so a correction belongs in both places. Two things differ: the text
   for a passed test no longer names the next chapter of the book, and the exercises on 11.Nd4 (diagram 32) and 26.b4
   (diagram 37) don't name the idea behind the move. It is explained once the move is found. */

const D = {
  d20: '8/8/8/P7/1K2nkP1/1P1Bp3/8/8 b - - 0 63',
  d21: '4r1k1/1br2p2/p4npP/1p2p1N1/3NP2R/P2P4/1P5P/1K1R4 w - - 0 29',
  d23: '8/5k2/2b1p1p1/2PpPpPp/3P1N1P/2K5/8/8 w - - 0 1',
  d24: '7k/8/p7/P7/8/5B2/7N/7K w - - 0 1',
  d25: '2b3k1/p5p1/5p1p/2pPpP2/2PpP1P1/1P6/5N1P/4K3 b - - 0 1',
  d26: 'r1b2rk1/pp1n1ppp/2pbp3/3p4/2PP3q/P1NBP3/1P2QPPP/2RR1NK1 w - - 0 1',
  d27: '2qr2k1/p4pp1/1p1rb2p/3p4/3N1Q2/P1P4P/1P1R1PP1/3R2K1 w - - 0 1',
  d28: 'r3qrk1/p1n3p1/1pp1p2p/4Np2/3P4/2P5/PP2QPPP/3RR1K1 w - - 0 1',
  d29: 'r2r2k1/2qb1p1p/p1pNp1p1/1pP1P3/PP3P2/8/2Q3PP/R2R2K1 w - - 0 1',
  d30: '2brnr2/p1b1qp1k/1p2p1pp/2p1P3/2P2P2/P2P2RQ/1B2N1PP/1B3RK1 w - - 0 1',
  d31: 'r1r3k1/1pq2ppp/1n2p3/1p1pP3/3Q1P2/PP6/2P1B1PP/R3K2R b KQ - 1 19',
  d32: 'r2qk2r/pbp1bppp/1p3n2/2n5/4P3/2N2NP1/PP3PBP/R1BQ1RK1 w kq - 1 11',
  d33: 'rn3rk1/2qbnpb1/pp1p3p/2pPp1pP/BPP1P1P1/P1NQBP2/4N1K1/RR6 w - - 0 1',
  d34: '3n4/6k1/8/8/P7/8/B7/7K w - - 0 1',
  d35: '3qrr2/pp4k1/2pp1bn1/6pp/3P1p2/2P2NP1/PPQN1P1P/R3R2K b - - 0 1',
  d36: '8/8/8/8/2k3p1/2p2pP1/2K2P2/7N w - - 0 1',
  d37: '2r2qk1/1nrb1p1p/pb1p2p1/1p1Pp2n/4P3/PP1BNNPP/3BQP1K/1R3R2 w - - 9 26',
  d38: 'r1b1nr2/4ppkp/pp1q2p1/2pPp3/P3P3/2N5/1PPQBPPP/R3R1K1 w - - 0 16',
  d39: '3rr1kn/ppnqb1pp/2p1p3/6PP/1PBPP1Q1/P3B3/2N5/2R2R1K w - - 0 1',
  d40: '5rk1/1b1n2pp/p3pr2/1p1p4/3R1P2/P1N2R2/1PP1B1PP/7K b - - 2 22',
  d41: 'r1bq1r1k/2p3pp/pppbn3/4Np2/3P1P2/NQP1B3/PP4PP/R3R1K1 b - - 0 1',
  d42: '2r2rk1/pbqnbppp/1p3n2/1Pp1p3/2P1P3/P4NP1/1BQN1PBP/R4RK1 w - - 0 1',
  d43: '4r1k1/2qn2bp/p2p1ppn/2pP4/1rN1PP1B/2NQ3P/1P4P1/4RR1K w - - 0 1',
  d44: 'r5k1/pp1rb1pp/3N2b1/2p1B3/5P2/1P3K2/P5PP/R2R4 w - - 4 24',
  d45: 'r1b2rk1/1p1nqpbp/2p2np1/p3p3/P3P3/2NQBN1P/1PP1BPP1/R4RK1 w - a6 0 12',
  d46: 'r1b1rnk1/1p2qpbp/p1pp1np1/4p3/2PPP1P1/1QN1BPN1/PP5P/1K1R1B1R w - - 2 13',
  d47: '3rnrk1/2qn1pbp/1p4p1/2p1p3/4P3/4B1PP/1PPNQPB1/R4RK1 w - - 0 18',
}

// Diagram 22 is Diagram 21 after the game's moves 29–35.
const ANAND = ['Ndf3??','Nh5!','Rg1?','Kh8','Nh3','Bc8','Nf2','Nf4','Nxe5??','Ne2','Re1','Nd4','Neg4','Nf3']
// Roiz–Balogh from Diagram 32 to the position before 20.Nd8!
const ROIZ = ['Nd4!','O-O','e5!','Bxg2','Kxg2','Nd5','Nc6','Nxc3','bxc3','Qe8','Qd5','Kh8?','Ba3','f5','f4','Rg8','Rad1','Bf8']
// Squares the knights control, marked with an X in the book's Diagrams 27, 28 and 29.
const X27: Record<string, BookColor> = { b5: 'y', c6: 'y', e6: 'y', f5: 'y', b3: 'y', f3: 'y', c2: 'y', e2: 'y' }
const X28: Record<string, BookColor> = { c6: 'y', d7: 'y', f7: 'y', g6: 'y', g4: 'y', f3: 'y', d3: 'y', c4: 'y' }
const X29: Record<string, BookColor> = { b7: 'y', c8: 'y', e8: 'y', f7: 'y', f5: 'y', e4: 'y', c4: 'y', b5: 'y' }

const RULE = (kind: string, text: string) => `<p class="rule"><b>${kind}</b>${text}</p>`

export default bookChapter({
  id: 'knights',
  num: 18,
  part: 3,
  title: 'Knights',
  blurb: 'What makes a knight strong, how to march it to the right post, and how to take squares away from enemy knights.',
  pages: 'pp. 31–53',
  lessons: [

  /* ───────────── KNIGHTS 1: TRICKY ───────────── */
  { id: 'knight-tricks', title: 'Psychopaths of the chessboard', pages: 'pp. 31–34', steps: [
    { t: 'read', fen: D.d20, orient: 'b', title: 'A clown with a dark side',
      body: `<p>Silman opens Part Two by comparing knights to clowns. They leap over other pieces, prance about in a drunken gait, and can even make us laugh when one forks the whole royal family. But behind the horse-like grin is a psychopath, and nothing is safe.</p>
<p>Here a student of his (Black) was playing 1-minute games on the Internet Chess Club, and Silman expected him to resign. White has a bishop and three pawns against a knight and a pawn.</p>
<p class="how">This chapter is about knights: what makes them strong, how to use them, and how to fight them. Each lesson asks before it tells, so guess first. You can tap <b>Try moves</b> under the board at any time.</p>` },
    { t: 'line', fen: D.d20, orient: 'b', title: 'A knight on a binge',
      body: 'Step through the game with ▶ (or your arrow keys).',
      lines: [ { moves: [
        'Nf2', 'Be2', 'Nxg4', 'a6|“Okay,” Silman thought, “it’s over. Time for Black to give up.”',
        'Ne5', 'a7', 'Nc6+|DOH!', 'Kc5', 'Nxa7', 'Kb6', 'Nc8+', 'Kc7', 'Ne7', 'b4', 'Nd5+|DOH!',
        'Kd6', 'Nxb4', 'Kc5', 'Nc2', 'Kc4', 'Kg3', 'Kc3', 'Kf2', 'Bc4', 'Ne1', 'Kd4', 'Nf3+', 'Ke4', 'Nd2+|DOH!',
        'Kd4', 'Nxc4|0–1. An epic tragedy for White: the knight ate everything.' ] } ] },
    { t: 'move', fen: D.d21, title: 'Anand–Ivanchuk, World Blitz, Moscow 2007',
      body: `<p>“Surely a really good player wouldn’t fall victim to such foolishness?” you might say. This was the last game of the event, and it decided the World Blitz title. Anand had outplayed his opponent and had a forced win here.</p>`,
      q: 'White to move. Find the win Anand missed. It starts with a check.',
      seq: [
        { ok: ['h7+'], reply: 'Kg7', say: '(29…Kh8 30.Rf1 is easy.)',
          wrong: { Ndf3: { fb: 'That’s what Anand played, 29.Ndf3??. The god of knights wasn’t kind to him: 29…Nh5! and Black’s lone knight takes over.', line: ['Ndf3??', 'Nh5!'] } },
          hints: ['The h6-pawn can give check on h7.', 'Push the pawn with check, then look for a knight sacrifice.'] },
        { ok: ['Nde6+'], reply: 'fxe6', say: 'It’s always a scary thing when animals attack.',
          hints: ['A knight can give check on e6.', 'Use the d4-knight, so the g5-knight can follow up.'] },
        { ok: ['Nxe6+'], reply: 'Kh8', say: '(31…Rxe6 allows 32.h8=Q+.)', hints: ['Recapture on e6 with check.'] },
        { ok: ['Nxc7'], hints: ['A rook is hanging.'] } ],
      after: { text: '29.h7+ Kg7 30.Nde6+! fxe6 31.Nxe6+ Kh8 32.Nxc7. “This would have been rather nice,” says Silman. Anand overlooked it.' } },
    { t: 'line', fen: D.d21, title: 'The lone knight takes over',
      lines: [ { moves: [
        'Ndf3??|Missing 29.h7+. Granted a reprieve, Black’s lone knight takes matters into its own hands (and hoofs).',
        'Nh5!',
        'Rg1?|Missing his last chance to keep a slight pull with 30.d4.',
        'Kh8|White threatened Rxh5, with a nasty discovered check down the g-file.',
        'Nh3|Anand’s once-mighty knights go into full retreat.',
        'Bc8', 'Nf2',
        'Nf4|A nice square. Who would guess that this lone knight is about to win the game by itself?',
        'Nxe5??|This knight gets uppity and removes the f4-knight’s defender.',
        'Ne2|Argh! The e5-knight and the g1-rook are both hanging.',
        'Re1', 'Nd4|No mercy: e5 is still hanging, so White moves it.',
        'Neg4|The knight has injected its venom, and there is no antidote for a horse bite.',
        'Nf3|DOH! Both rooks are forked, and nothing can be done about it. It happens even to World Champions.',
        'Nf6', 'Rd8', 'Nd5', 'Rb7|0–1. White loses a full rook.' ] } ] },
    { t: 'read', fen: D.d21, pre: ANAND, arrows: [['f3','e1','r'],['f3','h4','r']], title: 'Respect the knight',
      body: `<p>The moral of both games: knights are very tricky pieces, fully capable of inflicting untold damage on the enemy position. There’s a reason many amateurs fear them.</p>
<p>Silman adds that if a book tries to convince you that bishops are a tad more valuable, spit on it and remember what happened to poor Anand. In his place, he says, Ivanchuk should have framed that knight and hung it on the wall.</p>` }
  ]},

  /* ───────────── KNIGHTS 2: TRAITS ───────────── */
  { id: 'knight-traits', title: 'What makes a knight tick', pages: 'pp. 34–37', steps: [
    { t: 'read', fen: D.d23, title: 'Knight basics',
      body: `<p>Knights and bishops are the minor pieces, and each is usually counted as worth 3 points. But minor pieces are an imbalance of their own: knowing how to use them gives you a huge advantage over the competition.</p>
<p>Knights crave <b>advanced support points</b>: safe squares that can’t easily be challenged by an enemy pawn. Since a knight is short-range, getting it to such a square is a huge part of proper knight strategy.</p>` },
    { t: 'sort', fen: D.d23, title: 'Advantage knight or advantage bishop?',
      q: 'Silman scores each of these traits as a plus for the knight or for the bishop. Sort them.',
      bins: ['Advantage knight', 'Advantage bishop'],
      items: [
        ['It’s the best blockader of enemy passed pawns', 0, 'Sitting in front of a pawn, a knight loses none of its mobility.'],
        ['A knight is a short-range piece', 1, 'A bishop can slide the length of the board in one move.'],
        ['It can jump over other pieces', 0, 'Nothing else on the board can do it.'],
        ['It can eventually attack or defend squares of either color', 0, 'It might take several moves, but it gets there. A bishop is stuck on one color.'],
        ['It does well in closed positions', 0, 'Pawns block bishops, but they can’t block a knight.'] ] },
    { t: 'choice', multi: true, fen: D.d23, title: 'The ultimate blockader',
      q: 'White to move. Each minor piece is blockading a passed pawn. Which statements are true? Tick all that apply.',
      opts: [
        { x: 'The f4-knight blocks the f-pawn and still attacks e6 and g6', ok: true },
        { x: 'The c6-bishop is purely defensive', ok: true },
        { x: 'White’s king is free to roam, and Black’s isn’t', ok: true },
        { x: 'The bishop is the better blockader, because it controls a whole diagonal', fb: 'In front of a pawn the knight loses none of its mobility. The bishop only defends.' },
        { x: 'Black’s bishop will start picking off White’s pawns once it leaves c6', fb: 'Every White pawn stands on a dark square and the bishop runs on light ones: it can never attack them.' } ],
      after: { arrows: [['f4','e6','r'],['f4','g6','r']], marks: { c6: 'b' },
        text: 'The knight blocks the passed f-pawn and keeps hitting e6 and g6, thanks to its ability to jump over other pieces. The bishop is purely defensive. With White’s king free to roam, the game is easily won.' } },
    { t: 'line', fen: D.d23, title: 'The king walks in',
      lines: [ { moves: ['Kb4', 'Be8', 'Ka5', 'Ke7', 'Kb6', 'Kd7', 'Kb7|…followed by c6, when it’s all over.'] } ] },
    { t: 'choice', fen: D.d24, title: 'The bishop is the King of distance',
      q: 'How many moves does the h2-knight need, at least, to attack the a6-pawn?',
      opts: [
        { x: 'Four', ok: true },
        { x: 'One', fb: 'That’s the bishop: Be2 or Bb7.' },
        { x: 'Two', fb: 'The knight can’t get across the board that fast.' },
        { x: 'Three', fb: 'Count the jumps: from h2 to c5 or b4, where it would hit a6.' } ],
      after: { arrows: [['h2','g4','y'],['g4','e5','y'],['e5','d3','y'],['d3','c5','y'],['f3','b7','g'],['f3','e2','g']],
        text: 'At least four (for example Ng4, Ne5, Nd3, Nc5). The bishop needs one: Be2 or Bb7.' } },
    { t: 'square', fen: D.d25, title: 'Knights are masters of closed positions',
      q: 'Black to move, but it hardly matters. Which Black pawn is White’s knight going after? Click it.',
      ok: ['c5'],
      near: { d4: 'It’s defended by both c5 and e5.', e5: 'It’s defended by f6.', a7: 'It’s far away, and the knight has a closer target.', f6: 'Defended by g7.', h6: 'Defended by g7.' },
      nudge: 'Where can the knight go from d3?',
      after: { arrows: [['f2','d3','g'],['d3','c5','g']],
        text: 'Nd3 and Nxc5. Black’s bishop is very unhappy in this closed position and can’t do anything to prevent it, so Black is dead lost.' } },
    { t: 'line', fen: D.d25, title: 'Both colors at once',
      body: 'If Black gets desperate and gives the horrible 1…a5 a go:',
      lines: [ { moves: ['a5', 'Nd3', 'a4', 'bxa4', 'Bd7',
        'Nxc5|(4.a5 is also game over.) The knight takes a pawn on a dark square, hits the bishop on a light square and defends the a4-pawn on a light square, all at the same time.'] } ] }
  ]},

  /* ───────────── KNIGHTS 3: RANKS ───────────── */
  { id: 'knight-ranks', title: 'Up the ladder', pages: 'pp. 35–39', steps: [
    { t: 'read', fen: D.d29, title: 'Knights gain strength as they advance',
      body: `<p>Silman’s rule of thumb:</p>
<ul><li><b>1st or 2nd rank:</b> a defensive piece, inferior to a healthy bishop (a diseased bishop is another matter).</li>
<li><b>3rd rank:</b> a flexible workhorse, ready to defend or attack at a moment’s notice, often with serious central influence.</li>
<li><b>4th-rank support point:</b> a very strong, flexible piece that does both defensive and offensive duties.</li>
<li><b>5th-rank support point:</b> a potent offensive weapon, usually superior to a bishop.</li>
<li><b>6th-rank support point:</b> the knight turns into an <b>Octopus</b>, its arms claiming enemy territory in every direction. At times it’s stronger than a rook.</li>
<li><b>7th or 8th rank:</b> diminishing returns, because its reach runs off the board. Usually it’s on some tactical, search-and-destroy mission.</li></ul>` },
    { t: 'choice', fen: D.d26, title: 'Knights on the 1st and 3rd ranks',
      q: 'White to move. What is the f1-knight doing?',
      opts: [
        { x: 'Giving h2 firm support', ok: true, fb: 'It’s hardly a world-beater on f1, but it serves an important defensive function.' },
        { x: 'Getting ready to attack', fb: 'From the 1st rank a knight is a defensive piece.' },
        { x: 'Nothing at all', fb: 'It isn’t a world-beater there, but it does have a job. Look at the h2-pawn.' } ] },
    { t: 'choice', multi: true, fen: D.d26, title: 'The workhorse',
      q: 'And the c3-knight? Tick all that apply.',
      opts: [
        { x: 'It puts pressure on d5', ok: true },
        { x: 'It supports e3–e4, which would add to White’s space and the pressure on d5', ok: true },
        { x: 'It’s a purely defensive piece', fb: 'That’s the knight on the 1st rank. On the 3rd it’s a flexible workhorse.' },
        { x: 'It’s misplaced, because it blocks White’s c-pawn', fb: 'White’s c-pawn has already reached c4, so the knight isn’t in its way.' } ],
      after: { arrows: [['c3','d5','g'],['c3','e4','g']],
        text: 'Black has the two bishops, but White has a lead in development and more central space. The f1-knight defends h2; the c3-knight presses d5 and supports e4.' } },
    { t: 'choice', multi: true, fen: D.d27, title: 'Knight on the 4th rank',
      q: 'Why is the d4-knight such an imposing piece? Tick all that apply.',
      opts: [
        { x: 'It defends several squares on White’s 2nd and 3rd ranks', ok: true },
        { x: 'Black must always worry about it leaping to b5, c6, e6 or f5', ok: true },
        { x: 'It firmly blocks Black’s isolated d-pawn', ok: true },
        { x: 'It can step back and join a direct assault on d5 (Ne2, Rd4, Qd2 and Nf4)', ok: true },
        { x: 'A Black pawn is about to chase it away', fb: 'It sits on a support point: no Black pawn can challenge it.' } ],
      after: { marks: X27, text: 'The squares the knight controls (marked with an X in the book). It ably performs defensive and offensive duties at once.' } },
    { t: 'choice', fen: D.d28, title: 'Knight on the 5th rank',
      q: 'The e5-knight sits on a permanent support point. Which squares deep in Black’s territory is it eyeing?',
      opts: [
        { x: 'c6, d7, f7 and g6', ok: true },
        { x: 'd6, e6 and f6', fb: 'Those are next to the knight, not a knight’s jump away.' },
        { x: 'c4, d3 and f3', fb: 'Those are behind it, in White’s own camp.' } ],
      after: { marks: X28, text: 'White’s dynamic knight is running rings around Black’s defensive steed.' } },
    { t: 'choice', fen: D.d28, title: 'The other knight',
      q: 'Why can’t Black’s knight make a home on d5?',
      opts: [
        { x: 'c3–c4 would chase it away', ok: true },
        { x: 'White’s queen controls d5', fb: 'Look at White’s c-pawn instead.' },
        { x: 'The e5-knight controls d5', fb: 'A knight doesn’t control the squares next to it. Look at White’s c-pawn.' } ],
      after: { arrows: [['c3','c4','r']], text: 'A pawn can take the square away, so d5 isn’t a support point for Black.' } },
    { t: 'read', fen: D.d29, title: 'Knight on the 6th rank: the Octopus',
      body: `<p>This position is completely hopeless for Black. White’s knight is a monster, battering several squares deep in Black’s camp, while Black’s bishop is pathetic.</p>
<p>The knight would control fewer squares on the 7th or 8th rank, but it might still leap there if that won material or did some other dynamic job. Tap each view to see the Octopus and White’s two devastating plans.</p>`,
      views: [
        { label: 'The Octopus', marks: X29, text: 'Every square the d6-knight hits (the book marks them with an X).' },
        { label: 'Plan 1: the a-file', arrows: [['a1','a3','y'],['d1','a1','y'],['c2','a2','y'],['a4','b5','y']], text: 'Ra3, then Rda1, Qa2 and axb5, with a decisive penetration down the a-file.' },
        { label: 'Plan 2: a new post', arrows: [['d6','e4','y'],['e4','f6','y'],['d1','d6','y']], text: 'Ne4–f6, a new 6th-rank post, followed by Rd6.' } ] }
  ]},

  /* ───────────── KNIGHTS 4: POSTS ───────────── */
  { id: 'knight-posts', title: 'March it to the post', pages: 'pp. 39–43', steps: [
    { t: 'square', fen: D.d30, title: 'Nepomniachtchi–Brynell, Wijk aan Zee C 2007',
      body: `<p>White has a nice attacking position, while Black doesn’t seem to have anything going for him (where is his counterplay?). But one White piece isn’t helping its teammates: the knight on e2.</p>`,
      q: 'Click the square where the e2-knight would be happiest.',
      ok: ['e4'],
      near: { d5: 'Black’s e6-pawn would chase it away.', f5: 'Black’s e6- and g6-pawns guard it.', d4: 'The c5-pawn guards it.' },
      nudge: 'Look for a central support point close to Black’s king.',
      after: { arrows: [['e4','d6','g'],['e4','f6','g'],['e4','g5','g']], marks: { e4: 'g' },
        text: 'e4: a very nice support point, lashing out at d6, f6 and g5. From there, any move by the e8-knight would be crushed by Nf6+.' } },
    { t: 'move', fen: D.d30, title: 'The Promised Land',
      q: 'e4 is the Promised Land. How do we get the knight there? Make the first move.',
      seq: [ { ok: ['Nc3'],
        wrong: { Bc1: { fb: 'That’s what White played, threatening 2.f5. He got excited and went for instant gratification, but after 1…Rh8 2.Rg4 Ng7 Black was holding tight.', line: ['Bc1', 'Rh8', 'Rg4', 'Ng7'] } },
        hints: ['The answer doesn’t call for any calculation at all.', 'The knight reaches e4 in two jumps.'] } ],
      after: { arrows: [['c3','e4','g']], text: '1.Nc3 with Ne4 to follow.' } },
    { t: 'line', fen: D.d30, title: 'If Black whacks it off',
      body: RULE('Philosophy', 'Chess is a team game. If possible, make sure every piece joins in the battle!') +
        '<p>Treat each piece with parental care: if your knight is sitting around like a couch potato, drag it to an embattled sector and put it to work. Because knights are short-range, you have to march them calmly to the post; it may take two or three moves, but most positions aren’t a frenzy where time is everything.</p>',
      lines: [ { moves: ['Nc3', 'Bb7', 'Ne4', 'Bxe4', 'dxe4', 'Rg8',
        'f5|Black is under serious kingside pressure. 4.f5 is possible because the d3-pawn has moved to e4.'] } ] },
    { t: 'read', fen: D.d31, orient: 'b', title: 'Topalov–Ivanchuk, MTel 2008',
      body: `<p>Black is better here, which might surprise anyone who notices White’s active e2-bishop, Black’s weak doubled, isolated b-pawns, and White’s central and kingside space. But Black has a queenside space advantage, and White’s pawns on a3 and c2 are weak and under pressure.</p>
<p>So why doesn’t Black’s position inspire confidence? The knight. It’s horrible: it forces its queen to babysit it, and both a4 and c4 are poison.</p>
<p>Anyone can whine about a problem. Few actually fix it. The knight is a goat, but if you’re Black, it’s <i>your</i> goat and your responsibility to improve its lot.</p>` },
    { t: 'move', fen: D.d31, orient: 'b', title: 'From “I’m doomed!” to “I must fix this!”',
      q: 'Black to move. Find the only knight move that doesn’t give away a piece.',
      seq: [
        { ok: ['Nd7'], reply: 'Ra2',
          say: 'The knight is no longer eyed by White’s queen, so Black’s queen is free to feast: 20…Qxc2 is threatened, and 20.Bxb5?? loses to 20…Qa5+.',
          wrong: { Na4: { fb: 'a4 is poison: the knight just gets taken.' }, Nc4: { fb: 'c4 is poison: the knight just gets taken.' } },
          hints: ['Both a4 and c4 are poison.', 'Get the knight out of the White queen’s sight.'] },
        { ok: ['Nb8'], say: 'The once-shunned knight is heading for c6, where it will kick White’s queen and create tricks based on …Nb4 (the a3-pawn is pinned).',
          hints: ['Where could the knight kick White’s queen from?', 'Head for c6.'] } ],
      after: { arrows: [['b8','c6','g']], text: '19…Nd7! 20.Ra2 Nb8! The knight starts to dance.' } },
    { t: 'line', fen: D.d31, pre: ['Nd7', 'Ra2', 'Nb8'], orient: 'b', title: 'The goat comes alive',
      lines: [ { moves: [
        'O-O', 'Nc6',
        'Qd2|Keeping an eye on b4, since 22.Qd3 loses at once to 22…Nb4.',
        'Qb6+!|An important nuance: it pushes White’s king into the corner, so back-rank threats appear in some lines and the king is far from the center in endgames.',
        'Kh1', 'Qa5!', 'Qxa5',
        'Rxa5|Threats like …Nb4, …Nd4 and …Rca8, aimed at a3 and c2, leave Black with all the chances. The rest was marred by time trouble, but Black won.' ] } ] },
    { t: 'read', fen: D.d31, pre: ['Nd7', 'Ra2', 'Nb8', 'O-O', 'Nc6', 'Qd2', 'Qb6+', 'Kh1', 'Qa5', 'Qxa5', 'Rxa5'], orient: 'b', title: '“Whose minor piece is better now?”',
      body: `<p>Silman was looking at this game with a friend, an IM, who blurted out at the end: “Whose minor piece is better now? Huh? Whose?” The knight that once sat on the pathetic b6-square had made a remarkable metamorphosis.</p>
${RULE('Philosophy', 'If one of your minor pieces isn’t earning its keep, put it to work! Wishful thinking won’t get a knight to its dream post. It’s up to you to figure out a way to get it there.')}
<p>It starts with awareness: 1) there’s a problem, and 2) once you address it, you must insist on solving it.</p>` },
    { t: 'read', fen: D.d32, title: 'Roiz–Balogh, Heraklion 2007',
      body: `<p>Chess mastery mixes <b>knowledge</b>, <b>awareness</b> of the imbalances, and <b>willpower</b>:</p>
<ul><li><b>Knowledge:</b> knights are strong on advanced squares, the 5th and 6th ranks most of all.</li>
<li><b>Awareness:</b> c6 would be a hole if Black no longer had his light-squared bishop, and a knight on f5 would also be a feather in White’s cap.</li>
<li><b>Willpower:</b> insisting on turning these elements into reality.</li></ul>
<p>White also has a central pawn majority, the e-pawn gives him central space, and Black hasn’t castled yet, so he won’t want to start a fight.</p>`,
      marks: { c6: 'y', f5: 'y' } },
    { t: 'move', fen: D.d32, title: 'Now the willpower',
      q: 'White to move. Find the strongest move.',
      seq: [ { ok: ['Nd4'], hints: ['Which two squares would a White knight love to reach?', 'Target both c6 and f5 with one knight move.'] } ],
      after: { arrows: [['d4','c6','g'],['d4','f5','g']],
        text: '11.Nd4! instantly targets both c6 and f5. (11…Nfxe4? is suicide, opening a road to the uncastled king: 12.Nxe4 Bxe4 13.Bxe4 Nxe4 14.Re1 Nf6 15.Qe2 and the game is over.)' } },
    { t: 'line', fen: D.d32, pre: ['Nd4'], title: 'A Godzilla of knights',
      lines: [ { moves: [
        'O-O', 'e5!', 'Bxg2|Now White gains access to the c6-square. (12…Nd5 13.Nc6 also leaves White comfortably better.)',
        'Kxg2', 'Nd5', 'Nc6|A Godzilla of knights!', 'Nxc3', 'bxc3', 'Qe8',
        'Qd5|The c6-knight paralyzes Black’s whole army. He’s far from dead, but such an unpleasant defensive task isn’t easy.',
        'Kh8?|16…Na4 17.Bd2 Bc5 would have kept his disadvantage to a minimum.',
        'Ba3', 'f5', 'f4', 'Rg8', 'Rad1', 'Bf8' ] } ] },
    { t: 'move', fen: D.d32, pre: ROIZ, title: 'A knight on the 8th!',
      q: 'Knights rarely get to the 8th rank, and it’s usually no big deal when they do. Here it wins on the spot. Find it.',
      seq: [ { ok: ['Nd8'], hints: ['Look for a double threat.', 'Nf7+ and Qxa8 would both be in the air.'] } ],
      after: { text: '20.Nd8! The double threat of 21.Nf7+ and 21.Qxa8 wins. 20…Rxd8 21.Qxd8 Qa4 22.Bxc5 Bxc5 23.Qd2 Qe4+ 24.Rf3, 1–0.' } }
  ]},

  /* ───────────── KNIGHTS 5: ANTI-KNIGHT ───────────── */
  { id: 'anti-knight', title: 'Anti-Knight Strategy', pages: 'pp. 43–48', steps: [
    { t: 'read', fen: D.d33, title: 'How to combat the nasty creatures',
      body: `<p><b>Anti-Knight Strategy:</b> knights lose a lot of their pop if you can take away (or deprive them of access to) all their advanced support points.</p>
<p>Silman used this position (Silman–F.R., a 2004 training game) in many lessons, letting the student play White against him and then switching sides.</p>` },
    { t: 'square', fen: D.d33, title: 'Two holes',
      q: 'There are two holes: White would love to post a knight on f5 one day, and Black wouldn’t mind smashing one onto f4. Can Black get there? Click a square his knight would have to jump from to land on f4.',
      ok: ['e6', 'g6'],
      near: {
        f4: 'That’s the hole itself. Where would the knight jump to it from?',
        f5: 'That’s White’s hole. Look at the squares a knight reaches f4 from.',
        d5: 'A White pawn already stands there.', h5: 'A White pawn already stands there.',
        d3: 'White’s queen stands there.', e2: 'White’s knight stands there.', g2: 'White’s king stands there.' },
      nudge: 'Count a knight’s jump back from f4, on Black’s side of the board.',
      after: { marks: { f4: 'r', f5: 'g', e6: 'r', g6: 'r' },
        text: 'e6 and g6 are the Black knight’s jump-off points, and both are poison. So Black can’t get to f4. White has no problem reaching f5 (from e3 or g3), but isn’t in a rush, since Black could swap the knight off; he’ll go there when he can stay, for example in an endgame, where a knight on f5 might win d6 or h6.' } },
    { t: 'choice', multi: true, fen: D.d33, title: 'Black’s other problems',
      body: RULE('Rule', 'A hole isn’t a problem if the enemy pieces can’t reach it.'),
      q: 'What other problems does Black face? Tick all that apply.',
      opts: [
        { x: 'His dark-squared bishop is an ugly, ineffective piece', ok: true },
        { x: 'He has less space in virtually every sector of the board', ok: true },
        { x: 'Only the queenside can be opened, and White already has all the play there', ok: true },
        { x: 'His knights can use the f4-hole for counterplay', fb: 'No: e6 and g6, the jump-off points for f4, are both poison, as the last step showed.' },
        { x: 'White’s light-squared bishop is just as bad as Black’s dark one', fb: 'White has moved it to a4, outside his pawn chain, where it will be active or trade off a defender of f5.' } ],
      after: { marks: { a4: 'g' },
        text: 'Note also that White moved his “bad” bishop to a4 to get it outside the pawn chain. It will be active there, or it will be exchanged for Black’s light-squared bishop, one of the defenders of f5.' } },
    { t: 'line', fen: D.d33, title: 'Alekhine’s Gun',
      lines: [
        { name: 'Game', moves: [
          'Rb3|White isn’t worried about …cxb4, so he keeps the pawn tension and triples on the b-file before opening it.',
          'Bxa4', 'Nxa4', 'Nd7', 'Rab1', 'Rab8', 'R1b2', 'Rfe8',
          'Qb1|A heavy-piece setup known as Alekhine’s Gun. Now White is ready to pull the trigger with bxc5.',
          'Bf8', 'bxc5', 'bxc5', 'Rb7', 'Rxb7', 'Rxb7', 'Qa5', 'Qc2', 'Nb8?|Missing White’s reply.', 'Rb6', 'Nd7', 'Bd2|1–0.' ] },
        { name: '1…cxb4', moves: ['Rb3', 'cxb4', 'axb4', 'Rc8', 'c5', 'bxc5', 'bxc5', 'dxc5', 'd6', 'c4', 'dxc7', 'cxd3', 'cxb8=Q|White is a piece ahead.'] } ] },
    { t: 'move', fen: D.d34, title: 'Dominated by a bishop',
      body: '<p>Knights have a downside besides being short-range: they can be dominated. The most humiliating form is caused by their mortal enemy, the bishop.</p>',
      q: 'White to move. His only hope is to promote the a-pawn, and that knight is an enemy of the state. Put it in prison.',
      seq: [ { ok: ['Bd5'],
        wrong: { a5: { fb: '1.a5 Nc6 2.a6 Kf6 3.Bd5 Na7 stops the pawn in its tracks.', line: ['a5', 'Nc6', 'a6', 'Kf6', 'Bd5', 'Na7'] } },
        hints: ['The knight needs b7, c6 or e6 to stop the pawn.', 'One bishop move covers all three squares.'] } ],
      after: { marks: { b7: 'r', c6: 'r', e6: 'r' },
        text: '1.Bd5! The knight is completely dominated: b7, c6 and e6 are off limits, and 1…Nf7 2.Bxf7 promotes the pawn.' } },
    { t: 'line', fen: D.d34, pre: ['Bd5'], title: 'A new queen is born',
      lines: [ { moves: [
        'Kf6|The king tries to come to the rescue.', 'a5',
        'Ke5|(2…Ne6 3.Bxe6, and not 3.a6?? Nc7; 3…Kxe6 4.a6 Kd6 5.a7 and it’s over.)',
        'a6!', 'Kxd5', 'a7|A new queen will be born.' ] } ] },
    { t: 'move', fen: D.d35, orient: 'b', title: 'The entombed knight',
      body: '<p>Another form of domination is the dreaded <b>entombed piece</b>: a knight (or bishop!) stuck in a cage of pawns.</p>',
      q: 'Black to move. Attack the f3-knight, then shut the tomb.',
      seq: [
        { ok: ['g4'], reply: 'Ng1',
          say: 'With e5 and g5 off limits, the knight can only retreat to g1 or hop to h4, which loses material: 2.Nh4 Bxh4 3.gxh4 Qxh4 with an extra pawn and a strong attack.',
          hints: ['Which pawn can attack the knight?'] },
        { ok: ['f3'], hints: ['Seal the knight in for good.'] } ],
      after: { marks: { g1: 'r', h1: 'r' },
        text: '2…f3! The tomb has been shut and sealed. The knight can never safely move again, and its king is stuck in the same tiny cell. Black is, in effect, a piece up (two, really, since the king shares the horse’s fate) and should easily win.' } },
    { t: 'line', fen: D.d36, title: 'Jailed by its own pawns',
      body: '<p>It’s even worse when a knight’s own pawns trap it. Here the f2- and g3-pawns are traitors: White is a piece for a pawn ahead, but might as well resign.</p>',
      lines: [
        { name: 'Game line', moves: ['Kc1', 'Kd3', 'Kd1', 'c2+', 'Kc1', 'Ke2', 'Kxc2', 'Kf1', 'Kd3', 'Kg2', 'Ke4', 'Kxh1', 'Kf4', 'Kg2', 'Kxg4', 'Kxf2', 'Kh4', 'Ke2', 'g4', 'f2', 'g5', 'f1=Q|0–1.'] },
        { name: '5.Kd2', moves: ['Kc1', 'Kd3', 'Kd1', 'c2+', 'Kc1', 'Ke2', 'Kxc2', 'Kf1', 'Kd2|Trying to keep Black’s king on h1 and h2 also fails.', 'Kg2', 'Ke1', 'Kxh1', 'Kf1', 'Kh2', 'Ke1', 'Kg2', 'Kd2', 'Kxf2'] } ] },
    { t: 'move', fen: D.d37, title: 'Galkin–Romanov, 60th Russian Championship 2007',
      body: `<p>Here’s the most common kind of knight domination.</p>
<p>Black’s h5-knight hoped to set up shop on f4, but g2–g3 left it stymied. The b7-knight still has high hopes.</p>`,
      q: 'White to move. Find the strongest move.',
      seq: [ { ok: ['b4'], hints: ['Which square does the b7-knight dream of?', 'Take c5 away with a pawn.'] } ],
      after: { marks: { c5: 'r', f4: 'r' },
        text: '26.b4! Once again, a little pawn dominates a big, powerful horse. The b7-knight dreamed of living large on c5, where it could answer a push of the b-pawn by taking on d3 or leaping to a4. Now it has no future on the queenside: it eventually migrated to the kingside via …Nd8, …f6 and …Nf7. That’s how pawns dominate a knight: they take control of key jump-off points and landing squares, leaving it nowhere to go and nothing to do. Using pawns to limit enemy knights is a very important strategic idea. Get used to it, and watch your opponent’s knights wither.' } }
  ]},

  /* ───────────── KNIGHTS 6: STEP BACK ───────────── */
  { id: 'step-back', title: 'The step-back boogie', pages: 'pp. 48–51', steps: [
    { t: 'choice', multi: true, fen: D.d38, title: 'Silman–Montchalin, Richland 1985',
      body: '<p>Silman calls this his favorite knight maneuver: the artistic but poisonous <b>step-back boogie</b>.</p>',
      q: 'White to move. Where are Black’s potential weaknesses? Tick all that apply.',
      opts: [
        { x: 'b6', ok: true }, { x: 'c5', ok: true }, { x: 'e5', ok: true },
        { x: 'g6', fb: 'The f7- and h7-pawns guard g6: it’s part of a healthy kingside chain.' },
        { x: 'e7', fb: 'The queen guards e7, and with pawns locked on e4 and e5 no White piece can get at it down the e-file.' } ],
      after: { marks: { b6: 'r', c5: 'r', e5: 'r' },
        text: 'b6, c5 and e5. No, c5 isn’t a typo: the solid-looking c5-pawn can come loose after a well-timed a4–a5 undermines its defender on b6. And b6 and e5 could become tender if White can bring pieces to bear on them. But how?' } },
    { t: 'square', fen: D.d38, marks: { b6: 'r', c5: 'r', e5: 'r' }, title: 'Which pieces can help?',
      body: '<p>Silman calls this another example of his motto: chess mastery is a mix of <b>knowledge</b>, <b>awareness</b> and <b>willpower</b>. White knows from often-seen patterns that this pawn structure can make trouble for Black. He’s aware that the marked pawns could become weak if he gets his pieces within striking range. And he wants to find the setup of his pieces that does it.</p>',
      q: 'All three targets stand on dark squares. Which White piece can never attack them? Click it (pawns don’t count).',
      ok: ['e2'],
      near: {
        c3: 'A knight can attack squares of either color. Where this one belongs comes next.',
        d2: 'The queen moves along diagonals of both colors, so it can reach the dark squares too.',
        a1: 'A rook isn’t tied to one color of square.', e1: 'A rook isn’t tied to one color of square.',
        g1: 'The king isn’t tied to one color of square either.',
        a4: 'Pawns don’t count here, though this one will help: a4–a5 strikes at b6.',
        f2: 'Pawns don’t count here, though this one dreams of f2–f4, which would hit e5.' },
      nudge: 'Look for the White piece that can only ever stand on squares of one color. Pawns don’t count.',
      after: { marks: { e2: 'r', b6: 'y', c5: 'y', e5: 'y' },
        text: 'The e2-bishop. It’s a light-squared bishop and the pawns stand on dark squares, so it can’t help. Which pieces can?' } },
    { t: 'square', fen: D.d38, marks: { b6: 'r', c5: 'r', e5: 'r' }, title: 'A tower of strength',
      q: 'Where would White’s knight be a tower of strength? Click the square.',
      ok: ['c4'],
      near: { b5: 'Black’s a6-pawn guards b5.' },
      nudge: 'Find a square where the knight kicks the queen and aims at both b6 and e5.',
      after: { arrows: [['c4','b6','g'],['c4','e5','g'],['c4','d6','g']], marks: { c4: 'g' },
        text: 'c4: there the knight kicks the enemy queen and takes direct aim at both b6 and e5.' } },
    { t: 'square', fen: D.d38, title: 'And the queen?',
      q: 'Click the square where White’s queen would eye both c5 and e5.',
      ok: ['c3'],
      near: { e3: 'Good: it would hit c5 ahead of a4–a5 and support e4. But another square eyes both c5 and e5.' },
      nudge: 'Look along the long dark diagonal.',
      after: { arrows: [['c3','c5','g'],['c3','e5','g']], marks: { c3: 'g' },
        text: 'c3. That leaves the a-pawn with its a4–a5 aspirations and the f-pawn with its dreams of f2–f4. There’s just one problem: White’s own knight is standing on c3.' } },
    { t: 'move', fen: D.d38, title: 'Step back to go forward',
      q: 'How can White create that setup? Find the shocking but very logical move.',
      seq: [ { ok: ['Nb1'], hints: ['The c3-knight looks fine, but it isn’t addressing the targets, and it’s in the queen’s way.', 'Sometimes a knight has to go backward first.'] } ],
      after: { arrows: [['b1','d2','g'],['d2','c4','g'],['b1','a3','y'],['a3','c4','y']],
        text: '16.Nb1!! The knight returns to its starting square because it wasn’t happy on c3. Now c3 is clear for the queen, and the knight heads for c4 via a3 or d2. A piece is only happy on a square where it helps the overall game plan.' } },
    { t: 'line', fen: D.d38, pre: ['Nb1'], title: 'The vision becomes reality',
      lines: [
        { name: 'Game', moves: [
          'Qf6|This allows White to make his vision a reality. 16…Bd7 or 16…Bb7 would have limited White’s advantage.',
          'Qc3', 'Nd6', 'Nd2', 'e6',
          'a5!|Thematic, destroying Black’s queenside pawn chain at its base with a clear advantage. Silman played the “lazy” 19.Bf1 here and pushed a4–a5 a move later.' ] },
        { name: '16…Nf6', moves: ['Nf6|Besides 17.Qe3, Silman finds 17.Na3!? interesting.', 'Na3!?', 'Nxe4', 'Qe3', 'Nf6', 'Nc4', 'Nxd5', 'Nxd6', 'Nxe3', 'Nxc8', 'Nxc2', 'Nxb6', 'Ra7',
          'a5|A pleasant edge for White. Once Black takes one of the forked rooks, he has a rook and two pawns for two minor pieces, but the minors will be very nicely placed, while the pawns on a6 and c5 will be extremely weak.'] } ] },
    { t: 'read', fen: D.d38, pre: ['Nb1', 'Qf6', 'Qc3', 'Nd6', 'Nd2', 'e6'], arrows: [['d2','c4','g'],['a4','a5','g']], title: 'Knight lessons',
      body: `<p>What the chapter’s summary adds:</p>
<ul><li>Because knights are short-range, calmly march them to the desired post, even if it takes two or three moves.</li>
<li>If you hear a square calling to your knight, do everything in your power to get it there, whether that means moving forward, backward, sideways, or all three.</li>
<li>A knight “nicely developed” on the 3rd rank isn’t necessarily doing anything. Does it have a future there? Is it working with the other pieces toward a unified plan? If not, find a better home and do your utmost to get it there.</li></ul>
<p>Ready to test yourself? The next module is the book’s own set of nine Knights tests.</p>` }
  ]},
  ],

  test: { title: 'Knights test', pages: 'pp. 52–53, 431–443', pass: 'Your knights are ready for battle.', questions: [
    { t: 'move', ref: 'anti-knight', fen: D.d39, q: 'Test 1 [level 1200–1600]. White to move.',
      seq: [ { ok: ['g6'] } ],
      after: { marks: { h8: 'r' },
        text: '1.g6! entombs the h8-knight and attacks the king. After 1…h6 the knight is what Silman calls a <b>Vestigial Knight</b>: it looks like a knight but never moves, so White is in effect a piece up. Then 2.Ne1! calmly improves White’s worst piece, the c2-knight, on its way to d3 and c5 (2…Rf8 3.Nd3 Rxf1+ 4.Rxf1 Bd6 5.Nc5 Bxc5 6.dxc5 Qe7 7.Bf4, 1–0). GM Jesse Kraai’s point: good players solve the problem of their bad pieces before going on an adventure. (0404it–RR, postal game 2008.)' } },
    { t: 'move', ref: 'knight-posts', fen: D.d40, orient: 'b', q: 'Test 2 [level 1800–2000]. Black to move.',
      seq: [ { ok: ['Nb8'] } ],
      after: { arrows: [['b8','c6','g'],['c6','d4','r']],
        text: '22…Nb8! wins material by force. The f4-pawn is under pressure, and the d4-rook is one of its defenders: the light-squared bishop can’t touch d4, but the knight can, from c6. 23.Kg1 Nc6 24.Rd1 Rxf4 and, with a solid extra pawn, Black eventually won. (23.g3 is worse: 23…e5 24.Rd1 d4 25.Nb1 g5 and White is run over.) (Szelag–Radjabov, Litohoro 1999.)' } },
    { t: 'move', ref: 'knight-traits', fen: D.d41, orient: 'b', q: 'Test 3 [level 2000–2200]. Black to move.',
      seq: [ { ok: ['Bxe5'],
        wrong: { Qe8: { fb: 'Keeping the two bishops and defending c6 is a mistake: 2.Nac4 gives White the advantage, and after 2…Be7 3.Re2 Black is weak on the e-file.', line: ['Qe8', 'Nac4', 'Be7', 'Re2'] } } } ],
      after: { text: '1…Bxe5! Black happily gives up the two bishops to hand White a protected passed pawn. After 2.dxe5 (2.fxe5 f4 3.Bf2 f3 gives Black a strong attack) 2…c5 the e-file is closed, White’s pawns sit on dark squares where they hem in his own bishop, and the e6-knight is a picture-perfect blockader. Then …Bb7 and …g5. In a lecture to about 200 players, not one thought Black was better than equal here.' } },
    { t: 'move', ref: 'knight-posts', fen: D.d42, q: 'Test 4 [level 1600–1800]. White to move.',
      seq: [ { ok: ['Rfe1'], wrong: { Bc3: { fb: 'That was the game move, and it takes the c3-square away from White’s own knight.' } } } ],
      after: { arrows: [['d2','b1','g'],['b1','c3','g'],['c3','d5','g']],
        text: '1.Rfe1! defends e4, freeing the d2-knight for Nb1–c3–d5. The key is the holes on d4 and d5: Black needs a knight on d4 as quickly as possible, and White needs one on d5. 1…a6 2.a4 axb5 3.axb5 Ra8 4.Rxa8 Rxa8 5.Nb1! and Nc3–d5 with a solid plus. (girl-brain–Brooklyn, ICC 2007.)' } },
    { t: 'move', ref: 'step-back', fen: D.d43, q: 'Test 5 [level 1900–2200]. White to move.',
      seq: [ { ok: ['Nb1'] } ],
      after: { text: '1.Nb1! Black would love to trade his d7-knight for the pride of White’s position, the c4-knight, via …Nb6. Now 1…Nb6 2.Nbd2 keeps an Octopus on c4, defending b2 and eyeing a5, b6, d6 and e5. (1…f5 fails to 2.exf5 Rxe1 3.Bxe1 Nxf5 4.Bxb4.) (Silman–Booth, Los Angeles 1987.)' } },
    { t: 'move', ref: 'knight-ranks', fen: D.d44, q: 'Test 6 [level 1900–2200]. White to move.',
      seq: [ { ok: ['Nc8'] } ],
      after: { text: '24.Nc8! Knights rarely tread on the 8th rank, but when they do, tactics are often at work: here the d7-rook is undefended. 24…Rxd1 25.Nxe7+ Kf7 26.Rxd1 Kxe7 27.g4!, excellent technique, and White went on to win. Benjamin found 24.Nc8 after seeing that 24.Nf5 Bxf5 doesn’t work. (Benjamin–Silman, Lone Pine 1979.)' } },
    { t: 'move', ref: 'step-back', fen: D.d45, q: 'Test 7 [level 2000–2200]. White to move.',
      seq: [ { ok: ['Qc4'],
        wrong: { Nd2: { fb: 'Nf3–d2–c4 is the right idea, since a knight on c4 eyes both holes, b6 and d6. But not yet: 12…Nc5 13.Qc4 b6 14.Bxc5 bxc5 15.Nb3 Nd7, with …Ba6 to follow, and Black is fine.', line: ['Nd2', 'Nc5', 'Qc4', 'b6', 'Bxc5', 'bxc5', 'Nb3', 'Nd7'] } } } ],
      after: { text: '12.Qc4! first prevents …Nc5. Then the knight goes Nd2–c4, where it hits a5, b6, d6 and e5: 12…Re8 13.Rfd1 h6 14.Nd2, Qb3 and Nc4. Later, 22.Nb1! brought the other knight toward c4 as well. (Xie Jun–Larsen, Veterans vs. Women 1994.)' } },
    { t: 'move', ref: 'anti-knight', fen: D.d46, q: 'Test 8 [level 1400–1800]. White to move.',
      seq: [ { ok: ['d5'] } ],
      after: { marks: { e6: 'r' },
        text: '13.d5 gains space and closes the center, which White needs for his h2–h4–h5 attack. Above all, it stops the f8-knight from finding fame and fortune on e6, from where it would leap into d4 or f4. After 13…N6d7 14.h4 White had a clear advantage and went on to win. (Tal–Soloviev, Riga 1955.)' } },
    { t: 'move', ref: 'step-back', fen: D.d47, q: 'Test 9 [level 1800–2000]. White to move.',
      seq: [ { ok: ['Nb1'] } ],
      after: { arrows: [['b1','c3','g'],['c3','b5','g'],['c3','d5','g']],
        text: '18.Nb1! The knight heads for c3, where it eyes both b5 and d5. White has the two bishops, b5 and c4 can fall into his hands, and d5 is a gaping hole (d4 isn’t: c2–c3 heals it). 18…Qb7 19.Nc3 Nc7 20.Nb5, and Fischer won with beautiful technique. (Fischer–Ibrahimoglu, Siegen 1970.)' } },
  ]},
})
