import { stepProblems } from '../validate'
import * as b from './basics'
import * as e from './early'
import { openingPractice } from './lines'
import * as m from './mates'
import * as st from './structure'
import type { PracticeDef } from './pools'
import { type Rng, pick } from './random'
import * as t from './tactics'

/** Builds the exercise for one slot (0-5) of a round, so a round mixes exercise kinds in a fixed, sensible order. */
export type Generator = (rng: Rng, slot: number) => PracticeDef

/** Makes an exercise again until the validator finds nothing wrong with it (it nearly always passes first time). */
const sound = (gen: Generator): Generator => (rng, slot) => {
  for (let tries = 0; ; tries++) {
    const def = gen(rng, slot)
    if (tries >= 50 || stepProblems(def).length === 0) return def
  }
}

/** A round described slot by slot. */
const slots = (...makers: ((rng: Rng) => PracticeDef)[]): Generator => (rng, slot) => makers[slot % makers.length](rng)

const raw: Record<string, Generator> = {
  'basics-board': slots(b.clickSquare, b.nameSquare, (r) => b.clickSquare(r, true), b.clickTwoSquares, b.nameSquare, (r) => b.clickSquare(r, true)),
  'basics-long-range': slots(
    (r) => b.reachStep(r, 'r'),
    (r) => b.reachStep(r, 'b'),
    (r) => b.captureStep(r, pick(r, ['r', 'b'] as const)),
    (r) => b.reachStep(r, 'q'),
    (r) => b.captureStep(r, 'q'),
    (r) => b.reachStep(r, pick(r, ['r', 'b', 'q'] as const)),
  ),
  'basics-knight': slots(
    (r) => b.reachStep(r, 'n', 'centre'),
    (r) => b.reachStep(r, 'n', 'rim'),
    (r) => b.captureStep(r, 'n'),
    (r) => b.reachStep(r, 'n'),
    (r) => b.captureStep(r, 'n'),
    (r) => b.reachStep(r, 'n'),
  ),
  'basics-pawn': slots(
    (r) => b.pawnReach(r, true, true),
    (r) => b.pawnReach(r, true, false),
    b.pawnCapture,
    (r) => b.pawnReach(r, false, r() < 0.5),
    b.pawnCapture,
    (r) => b.pawnReach(r, r() < 0.5, r() < 0.5),
  ),
  'basics-king': slots(b.kingReach, b.isItCheck, b.escapeCheck, b.isItCheck, b.kingReach, b.escapeCheck),
  'basics-notation': slots(b.playTheMove, b.nameTheMove, b.whichIsWorthMore, b.playTheMove, b.nameTheMove, b.howManyPoints),
  'ch1-checkmate': slots(
    (r) => m.bareMate(r, ['Q']),
    (r) => m.bareMate(r, ['R']),
    (r) => m.backRank(r, 'R'),
    (r) => m.bareMate(r, ['R', 'R']),
    (r) => m.bareMate(r, ['Q', 'R']),
    (r) => m.bareMate(r, ['Q']),
  ),
  'ch4-ladder': slots(m.ladderDrill, (r) => m.ladderDrill(r, true), m.ladderDrill, (r) => m.bareMate(r, ['R', 'R']), (r) => m.ladderDrill(r, true), m.ladderDrill),
  'ch4-kq': slots(
    (r) => m.queenDrill(r, true),
    m.mateNotStalemate,
    (r) => m.queenDrill(r, true),
    (r) => m.bareMate(r, ['Q']),
    (r) => m.queenDrill(r, false),
    m.mateNotStalemate,
  ),
  'ch4-kr': slots(
    (r) => m.rookDrill(r, true),
    (r) => m.bareMate(r, ['R']),
    (r) => m.rookDrill(r, true),
    (r) => m.bareMate(r, ['R']),
    (r) => m.rookDrill(r, false),
    (r) => m.rookDrill(r, true),
  ),
  'ch5-solo': slots(
    (r) => m.backRank(r, 'R'),
    m.smothered,
    (r) => m.backRank(r, 'Q'),
    (r) => m.backRank(r, 'R'),
    m.smothered,
    (r) => m.backRank(r, pick(r, ['R', 'Q'] as const)),
  ),
  'ch5-two-piece': slots(
    (r) => m.queenWithHelper(r, 'B'),
    (r) => m.queenWithHelper(r, 'N'),
    m.fileBattery,
    (r) => m.backRank(r, 'R', true),
    (r) => m.queenWithHelper(r, 'R'),
    (r) => m.queenWithHelper(r, pick(r, ['B', 'N'] as const)),
  ),
  'ch7-vision': slots(t.attackedPieces, t.hangingPiece, t.attackedPieces, t.hangingPiece, t.attackedPieces, t.hangingPiece),
  'ch7-forks': slots(t.knightFork, t.pawnFork, t.knightFork, t.knightFork, t.pawnFork, t.knightFork),
  'ch7-pins-skewers': slots(t.pinnedPiece, t.skewer, t.pinnedPiece, t.skewer, t.pinnedPiece, t.skewer),
  'ch2-e4': openingPractice('ch2-e4', ['italian', 'ruy-lopez']),
  'ch2-d4': openingPractice('ch2-d4', ['queens-gambit', 'qga', 'london']),
  'ch3-traditional': openingPractice('ch3-traditional', ['scotch-black', 'qgd', 'vs-london']),
  'ch3-setups': openingPractice('ch3-setups', ['kings-indian', 'pirc', 'dutch-leningrad']),
  'ch3-building-block': openingPractice('ch3-building-block', ['french', 'caro-exchange', 'caro-advance']),
  'ch10-london': openingPractice('ch10-london', ['london', 'london-qb6', 'englund-refuted']),
  'ch10-vienna': openingPractice('ch10-vienna', ['vienna-gambit', 'vienna-qg4']),
  'ch10-alapin': openingPractice('ch10-alapin', ['alapin-d5', 'alapin-nf6']),
  'ch11-scandi': openingPractice('ch11-scandi', ['scandinavian']),
  'ch11-caro': openingPractice('ch11-caro', ['caro-advance', 'caro-main', 'caro-exchange']),
  'ch11-qgd': openingPractice('ch11-qgd', ['qgd', 'vs-london']),
  'ch11-setups': openingPractice('ch11-setups', ['kings-indian', 'dutch-leningrad', 'pirc']),
  'ch12-white': openingPractice('ch12-white', ['kings-gambit', 'danish', 'smith-morra']),
  'ch12-black': openingPractice('ch12-black', ['blackburne', 'englund-trap']),
  'ch1-fast-mates': slots(
    (r) => e.fastMate(r, ['scholar']),
    (r) => e.fastMate(r, ['fool']),
    (r) => e.fastMate(r, ['scholar-black']),
    (r) => e.fastMate(r, ['fool-white']),
    e.fastMate,
    e.fastMate,
  ),
  'ch2-scholars': slots(e.stopScholar, (r) => e.fastMate(r, ['scholar']), e.stopScholar, (r) => e.fastMate(r, ['scholar-black']), e.stopScholar, e.stopScholar),
  'ch9-white': slots(e.londonSetup, e.londonSetup, e.londonSetup, e.londonSetup, e.londonSetup, e.londonSetup),
  'ch9-black': slots(e.kingsIndianSetup, e.kingsIndianSetup, e.kingsIndianSetup, e.kingsIndianSetup, e.kingsIndianSetup, e.kingsIndianSetup),
  'ch6-fifty-material': slots(e.fiftyMoveReset, e.insufficientMaterial, e.insufficientMaterial, e.fiftyMoveReset, e.insufficientMaterial, e.insufficientMaterial),
  'ch7-discovered': slots(t.spotDiscovery, t.discoveredCheck, t.spotDiscovery, t.discoveredCheck, t.discoveredCheck, t.discoveredCheck),
  'ch14-cca': slots(t.hangingPiece, (r) => m.backRank(r, 'R'), t.knightFork, (r) => m.queenWithHelper(r, pick(r, ['B', 'N'] as const)), t.skewer, t.discoveredCheck),
  'ch13-kp': slots(st.squareCorners, st.ruleOfSquare, st.opposition, st.ruleOfSquare, st.opposition, st.ruleOfSquare),
  'ch15-pawns': slots(st.isolatedPawns, st.doubledPawns, st.passedPawns, st.isolatedPawns, st.passedPawns, st.passedPawns),
  'ch6-stalemate': slots(m.mateOrStalemate, m.mateOrStalemate, m.mateNotStalemate, m.mateOrStalemate, m.mateOrStalemate, m.mateNotStalemate),
}

export const generators: Record<string, Generator> = Object.fromEntries(Object.entries(raw).map(([id, gen]) => [id, sound(gen)]))
