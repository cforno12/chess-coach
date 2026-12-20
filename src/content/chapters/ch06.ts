import type { ChapterDef } from '../types'

const chapter: ChapterDef = {
  id: 'ch6',
  num: 6,
  part: 1,
  title: 'Endgames III: draws',
  blurb: 'The five ways a game ends in a draw, and how to use or avoid each one.',
  lessons: [
    {
      id: 'ch6-agree-repeat',
      title: 'Agreement and repetition',
      steps: [
        {
          type: 'explain',
          text: 'Not every game has a winner. A **draw** gives each player half a point, and there are five ways to get one:\n\n**1.** Agreement  **2.** Repetition  **3.** Stalemate  **4.** The 50-move rule  **5.** Insufficient checkmating material\n\nKnowing them lets you save bad positions, and stops you from spoiling good ones.',
        },
        {
          type: 'choice',
          text: '**Draw by agreement**: one player offers a draw and the other accepts. You are a rook up and your opponent offers a draw. What do you do?',
          options: ['Accept, a draw is fine', 'Decline and keep playing', 'You must accept'],
          answer: 1,
          explain: 'An offer can always be declined. People offer draws in bad positions hoping you will take it. If you are winning, play on.',
        },
        {
          type: 'explain',
          text: '**Draw by repetition**: if the exact same position occurs **three times** with the same player to move, the game is drawn. Online it happens automatically. Over the board you claim it.\n\nIt usually happens when both sides keep shuffling the same pieces back and forth, or when one side gives check after check that cannot be escaped. That second case is called **perpetual check**.',
        },
        {
          type: 'sequence',
          fen: '5rk1/5p1p/8/8/8/8/q2Q2PP/7K w - - 0 1',
          text: 'You are a rook down and losing. But Black\'s king has lost its pawn cover. Save the game with perpetual check: check on g5, then on f6, then g5 again.',
          line: ['Qg5+', 'Kh8', 'Qf6+', 'Kg8', 'Qg5+'],
          hint: 'Qg5+, Qf6+, Qg5+.',
          explain: 'The king can only bounce between g8 and h8. The position will repeat, and a lost game becomes a draw. When you are losing, look for checks that never run out.',
        },
        {
          type: 'choice',
          text: 'You are well ahead, and your opponent keeps attacking your queen so that it moves back and forth between two squares. What should you watch out for?',
          options: ['Nothing, moving back and forth is safe', 'Repeating the position three times would be a draw, so find a different move', 'After two repetitions you win'],
          answer: 1,
          explain: 'If you are winning, break the pattern before the third time.',
        },
        {
          type: 'choice',
          text: 'How many times must the same position appear for a draw by repetition?',
          options: ['Twice', 'Three times', 'Five times'],
          answer: 1,
        },
      ],
    },
    {
      id: 'ch6-stalemate',
      title: 'Stalemate',
      steps: [
        {
          type: 'explain',
          fen: 'k7/P7/1K6/8/8/8/8/8 b - - 0 1',
          text: '**Stalemate**: the player to move is **not in check** and has **no legal move**. The game is immediately a draw, however much material the other side has.\n\nBlack to move here. The king is not attacked, but a7 is occupied by a protected pawn and b7 and b8 are covered. No moves: draw. White was one step from a new queen.',
          marks: ['b7', 'b8'],
        },
        {
          type: 'choice',
          fen: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1',
          text: 'Black to move. What is the result?',
          options: ['Checkmate', 'Stalemate', 'The game goes on'],
          answer: 1,
          explain: 'Not in check, no legal move. Compare with checkmate, where the king IS in check.',
        },
        {
          type: 'choice',
          fen: '5Q1k/8/6K1/8/8/8/8/8 b - - 0 1',
          text: 'And here? Black to move.',
          options: ['Checkmate', 'Stalemate', 'The game goes on'],
          answer: 0,
          explain: 'The king is in check from the queen and cannot escape. One square of difference between a win and a draw.',
        },
        {
          type: 'move',
          fen: 'k7/8/1K6/8/8/8/8/2Q5 w - - 0 1',
          text: 'White to move. One queen move here is stalemate and one is checkmate. Play the checkmate.',
          solution: ['Qc8#'],
          mate: true,
          hint: 'Give check on the back rank. Do not just take away squares.',
          explain: 'Queen to c7 would have left the king with no moves and no check. When the enemy has only a king left, make sure every move either gives check or leaves it a square.',
        },
        {
          type: 'choice',
          fen: '7k/8/6KP/8/8/8/8/8 w - - 0 1',
          moves: 'h7',
          text: 'Stalemate danger is highest when your opponent has **only a king** (or only blocked pawns) left. White has just pushed the pawn to h7, one step from promoting. Black to move. What is the result?',
          options: ['White promotes next move and wins', 'Stalemate, a draw', 'Black captures the pawn'],
          answer: 1,
          explain: 'The black king is not in check and has no square: g8 and g7 are covered by the pawn and king, and the pawn on h7 is protected.',
        },
        {
          type: 'choice',
          text: 'You are completely lost: your opponent has a queen and you have just a king. What is your best practical hope?',
          options: ['Resign', 'Keep moving and hope they stalemate you', 'Offer a draw repeatedly'],
          answer: 1,
          explain: 'Beginners stalemate with an extra queen all the time. Another reason never to resign.',
        },
      ],
    },
    {
      id: 'ch6-fifty-material',
      title: 'The 50-move rule and insufficient material',
      steps: [
        {
          type: 'explain',
          text: 'The **50-move rule**: if both players make 50 moves each with **no capture and no pawn move**, the game is a draw.\n\nIt exists so that a player who does not know how to finish cannot shuffle forever. This is why you practised the king and queen and king and rook mates: done properly they take far fewer than 50 moves.',
        },
        {
          type: 'choice',
          text: 'What resets the 50-move count back to zero?',
          options: ['Any check', 'A capture or a pawn move', 'Castling'],
          answer: 1,
        },
        {
          type: 'explain',
          fen: '8/8/4k3/8/8/3BK3/8/8 w - - 0 1',
          text: '**Insufficient checkmating material**: if neither side has enough pieces left to ever give checkmate, the game is drawn on the spot.\n\nA king and one bishop cannot mate a lone king. Neither can a king and one knight. There is simply no mating position to reach.',
        },
        {
          type: 'choice',
          text: 'Which of these endings is NOT an automatic draw?',
          options: ['King against king', 'King and bishop against king', 'King and knight against king', 'King and pawn against king'],
          answer: 3,
          explain: 'A pawn can promote to a queen, and a king and queen can mate. So a single pawn is still winning material, while a single bishop or knight is not.',
        },
        {
          type: 'choice',
          fen: '8/8/8/3k4/8/8/3RK3/8 w - - 0 1',
          text: 'You have king and rook against king, and you have been checking aimlessly for 45 moves without a capture. What is about to happen?',
          options: ['You win on move 50', 'The game will be drawn by the 50-move rule', 'Nothing, you can take as long as you like'],
          answer: 1,
          explain: 'Random checks do not win. Use the technique from Chapter 4.',
        },
        {
          type: 'choice',
          fen: '8/8/4k3/8/8/2N1K3/8/8 w - - 0 1',
          text: 'Your opponent has only a king and their clock runs out. You have a king and a knight. What is the result?',
          options: ['You win on time', 'Draw, because you could never checkmate with that material', 'You lose'],
          answer: 1,
          explain: 'To win on time you must have enough material to deliver mate in principle.',
        },
        {
          type: 'choice',
          text: 'Quick recap. Which of these is NOT one of the five ways to draw?',
          options: ['Stalemate', 'Repetition', 'Losing your queen', 'The 50-move rule'],
          answer: 2,
          explain: 'The five are agreement, repetition, stalemate, the 50-move rule and insufficient material.',
        },
      ],
    },
  ],
}

export default chapter
