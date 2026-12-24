# Chess Coach

An interactive chess course that runs entirely in the browser. You learn by moving pieces on a board rather than by reading.

- **83 lessons in 19 modules**, from how the pieces move up to the strategy of strong club players. Every lesson is a series of short steps: play the move, click the squares, pick the answer, or checkmate a king that runs away.
- **Three chapters on Jeremy Silman's *How to Reassess Your Chess***: the ten imbalances and bishops in Part Two (Intermediate), knights in Part Three (Advanced). You step through the book's lines, find its moves, and take its tests. Point at any move or square in the text to see it on the board. With **Try moves** you can play on for both sides from any position while Stockfish comments; nothing you do there counts.
- **A practice round after every lesson of chapters 0 to 15**: six fresh positions on the lesson's idea, different each time. Most are generated (where a knight can go, mate in one, forks, the rule of the square, pawn structures, opening lines from memory); the rest are drawn from hand-written sets. Any finished lesson can be practised again from its chapter page.
- **Going back**: in a lesson, Back and the segmented progress bar return to any earlier slide; exercises you already answered reopen with their answer, and nothing is graded twice. In Review, "Reread the lesson" opens the lesson's slides over the card (opening it before answering counts the card as missed). Chapter quizzes stay closed-book.
- **Chapter quizzes** that unlock the next chapter at 70%. Chapters 16 to 18 are always open and have fixed tests, which link each question you miss to the lesson behind it.
- **Spaced-repetition review**: every exercise you meet comes back after 1, 3, 7, 16 and 35 days.
- **Opening trainer** with 28 lines, learned with arrows and then tested from memory.
- **Play the computer** (Stockfish, 8 levels) with take-backs, an eval bar and a post-game list of your biggest mistakes.
- **Progress and streaks**, saved in your browser, with export and import.

## Where the content comes from

- **Chapters 0 to 15** follow the table of contents of Levy Rozman's *How to Win at Chess*. Their text, positions and exercises were written for this app and contain no text or diagrams from the book.
- **Chapters 16 to 18** are study notes on Jeremy Silman's *How to Reassess Your Chess* (4th edition, pp. 3–76), copied from [reassess-chess](https://github.com/cforno12/reassess-chess). Positions and moves are the book's; explanations are paraphrased, with only short quotes. The Bishops and Knights tests are Silman's too. The wording of wrong options, the comments on near misses, the messages after a test and the eighteen questions of the Imbalances test and the checklist at the end of chapter 16 are not from the book. Use these chapters alongside the book, not instead of it.

The app is not affiliated with the authors or publishers of either book.

## Design

The look borrows the print design of *How to Win at Chess*: cream paper, chestnut rules and headings, a tomato accent, flat two-tone piece silhouettes, framed boxes, and diagrams in warm brown with yellow highlights and amber arrows. Every illustration is drawn in code for this app; none of that book's artwork, lettering or text is used. There is a light "paper" theme (default) and a dark "espresso" one.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

## Check it

```bash
npm test             # unit tests + content validator (legal positions, legal solutions, real checkmates)
npm run check:engine # runs every puzzle and drill of chapters 0 to 15 through Stockfish (slow, about a minute)
npm run build && npm run e2e   # browser tests against the production build (needs Playwright + Chromium)
```

## Deploy to GitHub Pages

1. Push to `main`.
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The included workflow builds and publishes the site on every push.

The build uses relative paths, so it works at `https://<user>.github.io/<repo>/` without configuration.

## Adding or editing lessons

Lessons are data in `src/content/chapters/`. A step is one of `explain`, `move`, `sequence`, `squares`, `choice` or `drill` (see `src/content/types.ts`). Positions are given as a FEN, or as a list of moves from the starting position. Run `npm test` after editing: it rejects illegal positions, illegal solutions, and "mate" steps that are not mate.

Practice rounds live in `src/content/practice/`. A lesson gets its round either from a generator (`generators.ts`, built on the helpers in `kit.ts`) or from a hand-written pool (`pools/`). Generators build positions with chess.js and compute the answer, and every exercise they make passes the same validator as the lessons (`src/content/validate.ts`) before it is shown. In a pool, `turned()` from `variants.ts` makes mirrored and colour-swapped copies of a lesson position, so a pattern can be drilled on boards that look different. `npm test` checks every generator 30 times over, every pool exercise, and that each "mate in N" pool line is forced; `npm run check:engine` also runs a fixed sample of generated exercises through Stockfish.

Squares and moves in lesson text light up on the board when hovered, once a step is answered (explanations always). Write squares as `e4`, moves as `Nf3`, `cxd4` or `O-O`, and lines as `1. e4 e5 2. Nf3` or `1...c5`. Bare coordinates mean squares; inside a numbered line they are pawn moves. Numbered lines from move 1 must be legal, which `npm test` checks.

Opening lines live in `src/content/openings.ts` and the glossary in `src/content/glossary.ts`.

### The chapters on *How to Reassess Your Chess*

Chapters 16 to 18 use the format of reassess-chess (`src/content/book/types.ts`), so its content can be copied over as it is. `bookChapter()` turns it into a chapter of the course, and `src/features/book/` plays it. When you edit them or add another part of the book:

- The book decides what is right, not Stockfish. Keep its positions, moves, accepted answers and `!`/`?` marks, and compare each diagram with the print square by square.
- Paraphrase, with only short quotes. The PDF, scans and longer passages of the book stay out of this repository.
- Write moves as the book does: `29.h7+`, `29…Nh5!`, `…Rde8`, "Nd3, Nf4 and Ne6". The app finds them in the text and works out the position each one is played in. Numbered moves are placed by their number, so a FEN needs the book's move number.
- The board has to show what the text is about. When the items of a `sort` step come from different positions, give each its own: they are then shown one at a time.
- Options are shown in random order. Make wrong ones plausible and about as long as the right ones.
- A correction belongs in both repositories.

`npm test` replays every move of these chapters. It also fails when a move in the text fits no position, which is often a typo; the known exceptions are listed in `src/content/book/book.test.ts`.

## Credits and licence

- Board: [chessground](https://github.com/lichess-org/chessground) (GPL-3.0), the board used by lichess.org
- Rules: [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause)
- Engine: [Stockfish](https://stockfishchess.org/) via [stockfish.js](https://github.com/nmrugg/stockfish.js) (GPL-3.0)
- Piece art and silhouettes: Colin M. L. Burnett's pieces (GPL-2.0-or-later), as bundled with chessground
- Fonts: [League Spartan](https://github.com/theleagueof/league-spartan) and [Figtree](https://github.com/erikdkennedy/figtree) (SIL Open Font License 1.1), self-hosted via Fontsource

Because it bundles chessground and Stockfish, this project is licensed under the **GNU General Public License v3.0 or later**. See `LICENSE`. The licence covers the code, not the notes on *How to Reassess Your Chess* (`src/content/chapters/ch16.ts` to `ch18.ts`): the rights to the book stay with its author and publisher.
