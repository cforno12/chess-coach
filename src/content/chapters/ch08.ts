import type { ChapterDef } from '../types'

const chapter: ChapterDef = {
  id: 'ch8',
  num: 8,
  part: 1,
  title: 'Beginner strategy',
  blurb: 'What to do when there is no tactic: weaknesses, space, and closed versus open positions.',
  lessons: [
    {
      id: 'ch8-weaknesses',
      title: 'Weaknesses',
      steps: [
        {
          type: 'explain',
          fen: '4k2r/ppp2p1p/8/8/1b6/8/PP3PPP/3Q2K1 w - - 0 1',
          text: 'Tactics are short-term. **Strategy** is the long-term plan: where your pieces belong and what to aim at.\n\nThe first thing to look for is a **weakness**: a piece, a pawn or a square that is badly defended. The simplest weakness is an undefended piece. Black has two of them here.',
          marks: ['b4', 'h8'],
        },
        {
          type: 'move',
          fen: '4k2r/ppp2p1p/8/8/1b6/8/PP3PPP/3Q2K1 w - - 0 1',
          text: 'Two loose pieces is an invitation. Attack both of them with one queen move (or the bishop and the king).',
          solution: ['Qd4', 'Qa4+'],
          hint: 'A central square sees both the bishop and the rook in the corner.',
          explain: 'Strategy and tactics meet: spotting the weaknesses told you where to look for the fork.',
        },
        {
          type: 'move',
          fen: '6k1/1p3ppp/2p5/8/8/1N6/PPP2PPP/6K1 w - - 0 1',
          text: 'Weaknesses are not always pieces. In an endgame, a pawn that cannot be defended is a target. Find the knight move that attacks two black pawns so that one must fall.',
          solution: ['Na5'],
          hint: 'From the edge the knight hits b7 and c6.',
          explain: 'If the b-pawn moves, it stops protecting c6 and the knight takes there. If it stays, the knight takes it. Winning one pawn is often enough to win an endgame.',
          shapes: ['a5b7:red', 'a5c6:red'],
        },
        {
          type: 'explain',
          fen: 'r4rk1/ppp2p1p/6p1/8/8/5Q2/PPP2PPP/2B3K1 w - - 0 1',
          text: 'Squares can be weak too. A square is weak when **no pawn can ever guard it** and the pieces that should cover it are gone.\n\nBlack pushed the g-pawn and has lost the dark-squared bishop. The dark squares around the king are now **holes**, and you still have a dark-squared bishop and a queen to use them.',
          marks: ['f6', 'g7', 'h6'],
        },
        {
          type: 'sequence',
          fen: 'r4rk1/ppp2p1p/6p1/8/8/5Q2/PPP2PPP/2B3K1 w - - 0 1',
          text: 'Black is a rook ahead, but it does not matter. Walk in on the dark squares: queen first, then bring the bishop to help her, then mate.',
          line: ['Qf6', 'Rae8', 'Bh6', 'Re6', 'Qg7#'],
          mate: true,
          hint: 'The holes are f6, g7 and h6. Mate comes on g7, so the queen needs the bishop to guard that square.',
          explain: 'Nothing Black had could cover g7. Every pawn move leaves squares behind it that the pawn can never protect again, so think twice before pushing pawns in front of your king.',
        },
        {
          type: 'choice',
          text: 'What makes a square near the enemy king a weakness you can use?',
          options: ['It is a light square', 'No enemy pawn can defend it and you have pieces that can reach it', 'It is in the centre'],
          answer: 1,
        },
        {
          type: 'choice',
          text: 'There is no tactic in the position. What is a good way to choose a move?',
          options: ['Push a random pawn', 'Find the weakest point in the opponent\'s position and bring another piece to bear on it', 'Move the queen to the edge'],
          answer: 1,
        },
      ],
    },
    {
      id: 'ch8-space',
      title: 'Space',
      steps: [
        {
          type: 'explain',
          fen: 'r1bqkbnr/pppn1ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR w KQkq - 0 4',
          text: '**Space** is the number of squares you control, especially in your opponent\'s half of the board. It is mostly decided by how far forward your pawns are.\n\nMore space means your pieces have more good squares and more freedom. Less space means your pieces trip over each other.\n\nWhite\'s pawn on e5 takes d6 and f6 away from Black\'s pieces.',
          shapes: ['e5d6:blue', 'e5f6:blue'],
        },
        {
          type: 'move',
          moves: 'e4 e6 d4 d5',
          text: 'Gain space: push a centre pawn into Black\'s half of the board.',
          solution: ['e5'],
          explain: 'Black\'s knight can no longer use its natural square f6. This is why the opening principles tell you to take the centre: it is also how you take space.',
        },
        {
          type: 'choice',
          text: 'You have a big space advantage and your opponent\'s pieces are cramped. Should you look to trade pieces?',
          options: ['Yes, trade everything', 'No: trades relieve the cramped side, so keep the pieces on'],
          answer: 1,
          explain: 'A cramped army has too many pieces for too few squares. Every trade makes its life easier.',
        },
        {
          type: 'choice',
          text: 'And if you are the one short of space?',
          options: ['Trade pieces, especially the enemy pieces that control squares in your territory', 'Avoid all trades', 'Move your king forward'],
          answer: 0,
          explain: 'Fewer pieces need less room. You can also fight back by challenging the advanced pawns with your own.',
        },
        {
          type: 'choice',
          moves: 'e4 a6 d4 h6 Nf3 a5 Nc3 h5',
          text: 'Black has spent four moves on the edge pawns. What is the result?',
          options: ['Black has gained space on both wings and stands well', 'White has the whole centre, more space and a lead in development'],
          answer: 1,
          explain: 'Giving up space in the opening can mean spending the whole game on the back foot.',
        },
        {
          type: 'choice',
          text: 'Is a space advantage permanent?',
          options: ['Yes, once you have it', 'No: pawn exchanges and piece trades can change it'],
          answer: 1,
        },
      ],
    },
    {
      id: 'ch8-closed-open',
      title: 'Closed and open positions',
      steps: [
        {
          type: 'explain',
          fen: '2b1k3/8/1p1p1p1p/pPpPpPpP/P1P1P1P1/8/8/2B1K3 w - - 0 1',
          text: 'A **closed** position has pawns locked against each other, forming walls that pieces cannot pass. This is the extreme case: every pawn is blocked and neither side can ever break through.',
        },
        {
          type: 'explain',
          fen: '3r2k1/pb3ppp/1p6/8/8/1P6/PB3PPP/3R2K1 w - - 0 1',
          text: 'An **open** position is the opposite: the centre pawns are gone and files and diagonals are clear. Long-range pieces see from one end of the board to the other, and things happen fast.\n\nNeither kind is better in itself. What matters is which kind suits **your** pieces.',
          shapes: ['b2g7:blue', 'b7g2:blue', 'd1d8:blue'],
        },
        {
          type: 'choice',
          text: 'Which pieces benefit most from an open position?',
          options: ['Knights', 'Long-range pieces: bishops, rooks and queens', 'Pawns'],
          answer: 1,
          explain: 'Open lines are what bishops and rooks need.',
        },
        {
          type: 'choice',
          text: 'You have two knights and your opponent has two bishops. What kind of position do you want?',
          options: ['Open', 'Closed'],
          answer: 1,
          explain: 'Bishops are blunted by pawn walls, while knights can hop over them. Keep it closed. If you had the bishops you would want to open things up.',
        },
        {
          type: 'choice',
          moves: 'e4 e6 d4 d5 e5',
          text: 'What kind of centre has this opening produced?',
          options: ['Open: the centre pawns have been traded', 'Closed: the centre pawns are locked together'],
          answer: 1,
          explain: 'How open or closed a game becomes depends a lot on the opening and on which pawn trades the players choose.',
        },
        {
          type: 'choice',
          text: 'You are stuck in a closed position and do not know what to do. What helps you make progress?',
          options: ['Shuffle the king back and forth', 'Use what you learned about space: improve your pieces and prepare a pawn push that opens a line where you are stronger', 'Give up a piece for nothing'],
          answer: 1,
        },
        {
          type: 'choice',
          text: 'In which kind of position do tactics and quick attacks happen most often?',
          options: ['Open positions', 'Closed positions'],
          answer: 0,
          explain: 'Open lines let pieces strike from far away, so king safety and loose pieces matter even more.',
        },
      ],
    },
  ],
}

export default chapter
