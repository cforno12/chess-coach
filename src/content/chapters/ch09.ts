import type { ChapterDef } from '../types'

const chapter: ChapterDef = {
  id: 'ch9',
  num: 9,
  part: 2,
  title: 'Intermediate openings',
  blurb: 'How to build a small, reliable opening repertoire with White and with Black.',
  lessons: [
    {
      id: 'ch9-white',
      title: 'Learning openings with White',
      steps: [
        {
          type: 'explain',
          text: 'Welcome to Part Two. You know the principles: centre, develop, castle. From here on, principles alone are not enough, because your opponents know them too. You need a **repertoire**: a small set of openings you play every game and understand better each time.\n\nThe first decision with White is your first move. Pick **1. d4 or 1. e4 and stay with it**.',
        },
        {
          type: 'choice',
          text: 'Why is switching between e4 and d4 from game to game a bad idea while you are improving?',
          options: ['It is against tournament rules', 'You never see the same kind of position often enough to learn it properly', 'e4 and d4 lead to the same positions anyway'],
          answer: 1,
        },
        {
          type: 'move',
          moves: 'd4 Nf6',
          text: 'The easiest repertoire is 1. d4 followed by the **London System**, because you can play almost the same moves whatever Black does. Black has answered with a knight instead of a pawn. Play the London move anyway.',
          solution: ['Bf4'],
          explain: 'Bishop to f4 on move two works against nearly every reply.',
        },
        {
          type: 'choice',
          moves: 'd4 e5',
          text: 'There are a couple of exceptions. Black has pushed a pawn to e5, where your d-pawn attacks it. Should you still play bishop to f4?',
          options: ['Yes, always', 'No, just capture the free pawn'],
          answer: 1,
          explain: 'Stay alert: a system is not an excuse to stop looking at the board. If a pawn is offered on e5 or g5, take it.',
          shapes: ['d4e5'],
        },
        {
          type: 'explain',
          moves: 'e4',
          text: 'If you prefer **1. e4**, you get more varied and more open games, but you also need more preparation. Black has six or seven serious replies and no single system covers them.\n\nA practical plan at this level: prepare something against Black\'s two most common answers, **1...e5** and **1...c5** (the Sicilian), and rely on principles against the rest.',
        },
        {
          type: 'choice',
          text: 'You have chosen 1. e4. What is the minimum you should prepare?',
          options: ['A reply to every possible defence, twenty moves deep', 'A plan against 1...e5 and a plan against 1...c5', 'Nothing'],
          answer: 1,
          explain: 'Chapter 10 gives you one of each: the Vienna against e5 and the Alapin against the Sicilian.',
        },
        {
          type: 'choice',
          text: 'What is the right way to get better at the opening you have chosen?',
          options: ['Play it every game and check afterwards where you left what you know', 'Change openings after each loss', 'Memorise long lines without playing them'],
          answer: 0,
        },
      ],
    },
    {
      id: 'ch9-black',
      title: 'Learning openings with Black',
      steps: [
        {
          type: 'explain',
          orientation: 'black',
          text: 'With Black the job is bigger, because White chooses the first move. At the very least you need:\n\n**One defence against 1. e4** and **one defence against 1. d4**.\n\nAn opening you play against e4 usually cannot be played against d4, so these are two separate pieces of work.',
        },
        {
          type: 'choice',
          moves: 'd4',
          orientation: 'black',
          text: 'Your defence against 1. e4 is the Caro-Kann. White opens 1. d4 instead. Can you just play your Caro-Kann moves?',
          options: ['Yes, the position is the same', 'No, you need a separate defence against d4, such as the Queen\'s Gambit Declined'],
          answer: 1,
          explain: 'With c6 and d5 against d4 you get a different opening with different ideas.',
        },
        {
          type: 'choice',
          text: 'What is the alternative if you do not want to learn two different defences?',
          options: ['A setup-based opening such as the King\'s Indian or the Dutch, played against almost everything', 'Copy White\'s moves', 'Always play the Sicilian'],
          answer: 0,
          explain: 'One setup, and the plans that go with it, used in nearly every game.',
        },
        {
          type: 'sequence',
          moves: 'Nf3',
          text: 'White starts with a sideline, knight to f3. A setup player does not care. Play the King\'s Indian moves: knight f6, g6, bishop g7, castle, d6.',
          line: ['Nf6', 'g3', 'g6', 'Bg2', 'Bg7', 'O-O', 'O-O', 'd3', 'd6'],
          hint: 'Nf6, g6, Bg7, O-O, d6.',
          explain: 'Same five moves, whatever White did.',
        },
        {
          type: 'choice',
          text: 'Which approach fits someone with little study time who wants to know their positions well?',
          options: ['A new defence each week', 'A small repertoire: one first move as White, one answer to e4 and one to d4 as Black (or one setup)', 'Learning every opening a little'],
          answer: 1,
        },
        {
          type: 'choice',
          text: 'Your opponent plays something you have never seen on move three. What do you do?',
          options: ['Panic', 'Fall back on the principles: centre, develop, castle, and check for threats', 'Resign'],
          answer: 1,
          explain: 'Unusual moves are usually unusual because they are not very good. Sound development punishes them.',
        },
      ],
    },
  ],
}

export default chapter
