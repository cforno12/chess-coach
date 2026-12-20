import type { OpeningLine } from './types'

/** Lines for the opening trainer. They follow the openings introduced in chapters 2, 3 and 9-12. */
export const openings: OpeningLine[] = [
  // White, e4
  { id: 'italian', group: 'White · 1. e4', side: 'white', name: 'Italian Game', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O', idea: 'Centre pawn, knight, bishop to c4 aiming at f7, then castle. The c3 and d3 pawns prepare a later d4.' },
  { id: 'ruy-lopez', group: 'White · 1. e4', side: 'white', name: 'Ruy López', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1', idea: 'The bishop pressures the knight that defends e5. When the a-pawn attacks it, drop back to a4 and keep the pressure.' },
  { id: 'vienna-gambit', group: 'White · 1. e4', side: 'white', name: 'Vienna Gambit (accepted)', moves: 'e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3 d6 d4', idea: 'Queen\'s knight first, then offer the f-pawn. If Black takes, e5 chases the knight home and you take the centre.' },
  { id: 'vienna-qg4', group: 'White · 1. e4', side: 'white', name: 'Vienna with Qg4', moves: 'e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4', idea: 'Against the copycat knight, develop the bishop and hit g7 with the queen.' },
  { id: 'alapin-d5', group: 'White · 1. e4', side: 'white', name: 'Alapin Sicilian (2...d5)', moves: 'e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3', idea: 'c3 prepares d4. The queen on d5 cannot be hit by a knight on c3, but you get a sound centre and easy development.' },
  { id: 'alapin-nf6', group: 'White · 1. e4', side: 'white', name: 'Alapin Sicilian (2...Nf6)', moves: 'e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 cxd4', idea: 'Push past the knight, then d4, and recapture on d4 with the c-pawn to keep two centre pawns.' },
  { id: 'kings-gambit', group: 'White · Gambits', side: 'white', name: 'King\'s Gambit', moves: 'e4 e5 f4 exf4 Nf3 d6 d4 g5 Bc4', idea: 'Give the f-pawn to remove Black\'s centre pawn. Nf3 stops the queen check on h4, then build the centre.' },
  { id: 'danish', group: 'White · Gambits', side: 'white', name: 'Danish Gambit', moves: 'e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2', idea: 'Two pawns for two bishops slicing toward the black king and a big lead in development.' },
  { id: 'smith-morra', group: 'White · Gambits', side: 'white', name: 'Smith-Morra Gambit', moves: 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4', idea: 'The Danish idea against the Sicilian: a pawn for development and open c- and d-files.' },
  // White, d4
  { id: 'london', group: 'White · 1. d4', side: 'white', name: 'London System', moves: 'd4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3', idea: 'Bishop out to f4 before e3, then the c3-d4-e3 pyramid, knights on f3 and d2, bishop on d3.' },
  { id: 'london-qb6', group: 'White · 1. d4', side: 'white', name: 'London vs ...c5 and ...Qb6', moves: 'd4 d5 Bf4 c5 e3 Nc6 c3 Qb6 Qb3', idea: 'When the queen attacks b2, answer with Qb3 and offer the trade.' },
  { id: 'englund-refuted', group: 'White · 1. d4', side: 'white', name: 'Refuting the Englund Gambit', moves: 'd4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Nc3', idea: 'Take the pawn, defend it, and when the queen grabs b2 play Nc3, never Bc3.' },
  { id: 'queens-gambit', group: 'White · 1. d4', side: 'white', name: 'Queen\'s Gambit', moves: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3', idea: 'The c-pawn challenges d5. Develop behind it: knight c3, bishop g5 pinning, e3, knight f3.' },
  { id: 'qga', group: 'White · 1. d4', side: 'white', name: 'Queen\'s Gambit Accepted', moves: 'd4 d5 c4 dxc4 e4 e5 Nf3 exd4 Bxc4', idea: 'If Black takes, grab the centre with e4 and win the pawn back with the bishop.' },
  // Black vs e4
  { id: 'scotch-black', group: 'Black · against 1. e4', side: 'black', name: 'Traditional: meeting the Scotch', moves: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4', idea: 'Mirror in the centre, defend e5 with the knight, capture on d4, then develop with threats.' },
  { id: 'scholars-defence', group: 'Black · against 1. e4', side: 'black', name: 'Stopping the Scholar\'s Mate', moves: 'e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6', idea: 'Defend e5 first, then g6 to block the queen, then Nf6 to block her again.' },
  { id: 'caro-advance', group: 'Black · against 1. e4', side: 'black', name: 'Caro-Kann: Advance', moves: 'e4 c6 d4 d5 e5 c5 dxc5 e6', idea: 'Against the pawn push, strike at d4 immediately with c5.' },
  { id: 'caro-main', group: 'Black · against 1. e4', side: 'black', name: 'Caro-Kann: main line', moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Nxf6+ exf6', idea: 'Capture on e4 and challenge the knight with Nf6. Recapture with the e-pawn for open lines.' },
  { id: 'caro-exchange', group: 'Black · against 1. e4', side: 'black', name: 'Caro-Kann: Exchange', moves: 'e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6', idea: 'Recapture with the c-pawn and develop the knights to their natural squares.' },
  { id: 'scandinavian', group: 'Black · against 1. e4', side: 'black', name: 'Scandinavian Defense', moves: 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5', idea: 'Queen recaptures, slides to a5, c6 gives her a retreat, and the bishop comes out before e6.' },
  { id: 'french', group: 'Black · against 1. e4', side: 'black', name: 'French Defense', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6', idea: 'e6 is the building block for d5. Against the advance, attack d4 with c5, Nc6 and Qb6.' },
  { id: 'pirc', group: 'Black · against 1. e4', side: 'black', name: 'Pirc setup', moves: 'e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O', idea: 'd6, Nf6, g6, Bg7, castle. The same five moves against almost anything.' },
  // Black vs d4
  { id: 'qgd', group: 'Black · against 1. d4', side: 'black', name: 'Queen\'s Gambit Declined', moves: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7', idea: 'Hold d5 with e6, unpin with Be7, castle, and bring the other knight to d7.' },
  { id: 'vs-london', group: 'Black · against 1. d4', side: 'black', name: 'Meeting the London', moves: 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O', idea: 'The same solid setup, and Bd6 offers to trade off White\'s best piece.' },
  { id: 'kings-indian', group: 'Black · against 1. d4', side: 'black', name: 'King\'s Indian setup', moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5', idea: 'Let White build the centre, complete the setup, then hit back with e5.' },
  { id: 'dutch-leningrad', group: 'Black · against 1. d4', side: 'black', name: 'Dutch: Leningrad', moves: 'd4 f5 c4 Nf6 g3 g6 Bg2 Bg7 Nf3 O-O O-O d6', idea: 'A King\'s Indian with the f-pawn already advanced for kingside space.' },
  // Black gambits / traps
  { id: 'blackburne', group: 'Black · Traps', side: 'black', name: 'Blackburne Shilling trap', moves: 'e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#', idea: 'The knight on d4 is bait. If White grabs e5, Qg5 wins: the line ends in a smothered mate.' },
  { id: 'englund-trap', group: 'Black · Traps', side: 'black', name: 'Englund Gambit trap', moves: 'd4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Bc3 Bb4 Qd2 Bxc3 Qxc3 Qc1#', idea: 'Pressure e5, check on b4, grab b2. If White errs with Bc3, the pin on b4 leads to mate on c1.' },
]
