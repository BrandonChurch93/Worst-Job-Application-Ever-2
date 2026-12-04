// PINBALL SCENE, THE LENS (pin_lens): where the lens is, where it looks and how wide it sees, at every n of the table's clock, as a plain function of n
// that keeps no memory. THE TAKE IS THE CLOCK: every cut below is a name of the take (the one table of names is in ./take.ts); no frame is typed here.
import type { CameraPose } from '../../../../stage/types'
import { NAMES, take, type Name, type Take } from './take'
import { poseOf, type View } from './math'
import * as V from './views'

// THE SHOTS: each view, the name it begins on and the name it ends on (the next one's beginning). The numbers of the views are the call sheet's; 04 and
// 17 fell away with rulings 2 (T4, T22); 01 to 03 are built anew to ruling T25. The scene ends on `out`: the old page plays its own frames from there, lens included (ruling R3).
export const SHOTS: { view: string; shots: string; from: Name; to: Name; lens: (take: Take, n: number) => View }[] = [
  { view: '01 waking', shots: '1.1', from: 'in', to: 'lane', lens: V.waking },
  { view: '02 lane-crane', shots: '1.2', from: 'lane', to: 'door', lens: V.laneCrane },
  { view: '03 door', shots: '1.3', from: 'door', to: 'office', lens: V.doorPress },
  { view: '05 cups', shots: '2.1 2.3', from: 'office', to: 'officeEnd', lens: V.cups },
  { view: '06 office-end', shots: '2.4', from: 'officeEnd', to: 'officeEdge', lens: V.officeEnd },
  { view: '07 street-fall', shots: '2.5', from: 'officeEdge', to: 'firehouse', lens: V.streetFall },
  { view: '08 fired-square', shots: '3.1', from: 'firehouse', to: 'streetLeft', lens: V.firedSquare },
  { view: '09 street-left', shots: '3.2', from: 'streetLeft', to: 'turn', lens: V.streetLeft },
  { view: '10 turn-flipper', shots: '3.3', from: 'turn', to: 'wire', lens: V.turnFlipper },
  { view: '11 wire-ride', shots: '4.1', from: 'wire', to: 'coil', lens: V.wireRide },
  { view: '12 coil', shots: '4.2', from: 'coil', to: 'street', lens: V.coil },
  { view: '13 street-mid', shots: '4.2 4.3', from: 'street', to: 'dark', lens: V.streetMid },
  { view: '14 dark-flipper', shots: '4.4', from: 'dark', to: 'shoulder', lens: V.darkFlipper },
  { view: '15 shoulder-ride', shots: '4.5 5.1', from: 'shoulder', to: 'flight', lens: V.shoulder },
  { view: '16 flight', shots: '5.2 5.3', from: 'flight', to: 'carpet', lens: V.flight },
  { view: '18 carpet-gold', shots: '5.4 5.5', from: 'carpet', to: 'jackpot', lens: V.carpetGold },
  { view: '19 jackpot-wide', shots: '5.5', from: 'jackpot', to: 'tube', lens: V.jackpotWide },
  { view: '20 tube-ride', shots: '5.6', from: 'tube', to: 'out', lens: V.tubeRide }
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

// The lens of the scene on the take as it stands.
export { take }
export const lensAt = lensOf(take)
