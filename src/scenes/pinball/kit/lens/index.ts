// PINBALL SCENE, THE LENS (pin_lens): where the lens is, where it looks and how wide it sees, at every n of the table's clock, as a plain function of n
// that keeps no memory. THE TAKE IS THE CLOCK: every cut below is a name of the take (the one table of names is in ./take.ts); no frame is typed here.
import type { CameraPose } from '../../../../stage/types'
import type { Take } from './take'
import { NAMES, type Name } from './take'
import { poseOf, type View } from './math'
import * as V from './views'
import { standIn } from './standin'

// THE SHOTS: each view, the name it begins on and the name it ends on (the next one's beginning). Shot 5.6's page and bowl are Thursday's own frames,
// lens included (ruling R3), so from `page` on the lens says nothing.
export const SHOTS: { view: string; shots: string; from: Name; to: Name; lens: (take: Take, n: number) => View }[] = [
  { view: '01 waking', shots: '1.1', from: 'in', to: 'shot12', lens: V.waking },
  { view: '02 lane-follow', shots: '1.2', from: 'shot12', to: 'shot13', lens: V.laneFollow },
  { view: '03 carpet-low', shots: '1.3', from: 'shot13', to: 'shot14', lens: V.carpetLow },
  { view: '04 first-try', shots: '1.4', from: 'shot14', to: 'seq2', lens: V.firstTry },
  { view: '05 cups', shots: '2.1 2.3', from: 'seq2', to: 'shot24', lens: V.cups },
  { view: '06 office-end', shots: '2.4', from: 'shot24', to: 'shot25', lens: V.officeEnd },
  { view: '07 edge-fall', shots: '2.5', from: 'shot25', to: 'shot31', lens: V.edgeFall },
  { view: '08 fired-square', shots: '3.1', from: 'shot31', to: 'shot32', lens: V.firedSquare },
  { view: '09 street-left', shots: '3.2', from: 'shot32', to: 'shot33', lens: V.streetLeft },
  { view: '10 turn-flipper', shots: '3.3', from: 'shot33', to: 'seq4', lens: V.turnFlipper },
  { view: '11 wire-ride', shots: '4.1', from: 'seq4', to: 'shot42', lens: V.wireRide },
  { view: '12 coil', shots: '4.2', from: 'shot42', to: 'shot43', lens: V.coil },
  { view: '13 street-mid', shots: '4.2 4.3', from: 'shot43', to: 'shot44', lens: V.streetMid },
  { view: '14 dark-flipper', shots: '4.4', from: 'shot44', to: 'shot45', lens: V.darkFlipper },
  { view: '15 shoulder-ride', shots: '4.5 5.1', from: 'shot45', to: 'shot52', lens: V.shoulder },
  { view: '16 flight-side', shots: '5.2', from: 'shot52', to: 'shot53', lens: V.flightSide },
  { view: '17 dive', shots: '5.3', from: 'shot53', to: 'shot54', lens: V.dive },
  { view: '18 carpet-gold', shots: '5.4', from: 'shot54', to: 'shot55', lens: V.carpetGold },
  { view: '19 jackpot-wide', shots: '5.5', from: 'shot55', to: 'shot56', lens: V.jackpotWide },
  { view: '20 tube-ride', shots: '5.6', from: 'shot56', to: 'page', lens: V.tubeRide }
]

// Which shot holds n (null before the scene, and from the cut to the page on).
export const shotAt = (take: Take, n: number): (typeof SHOTS)[number] | null => {
  for (const s of SHOTS) if (n >= take.frameOf(NAMES[s.from]) && n < take.frameOf(NAMES[s.to])) return s
  return null
}
export const viewAt = (take: Take, n: number): View | null => shotAt(take, n)?.lens(take, n) ?? null
export const lensOf = (take: Take) => (n: number): CameraPose | null => {
  const v = viewAt(take, n)
  return v ? poseOf(v) : null
}

// Until the pinball builder's take is on the base, the lens reads the stand-in of the same shape.
export const take: Take = standIn
export const lensAt = lensOf(take)
