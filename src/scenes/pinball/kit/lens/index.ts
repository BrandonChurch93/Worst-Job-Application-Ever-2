// PINBALL SCENE, THE LENS (pin_lens): where the lens is, where it looks and how wide it sees, at every n of the table's clock, as a plain function of n
// that keeps no memory. THE TAKE IS THE CLOCK: every cut below is a name of the take (the one table of names is in ./take.ts); no frame is typed here.
import type { CameraPose } from '../../../../stage/types'
import { NAMES, door2Cut, houseCut, kickCut, lateCut, take, tripleCut, type Name, type Take } from './take'
import { poseOf, type View } from './math'
import * as V from './views'
import * as GROUND from './views-base'
import * as SWITCHES from '../../switches'
import { kickToClick2 } from './click'

// THE GROUND WORD of this file's views (the one set, ruling T131 bo): `lensGround`, read from the scene's switches, OFF unless they say
// `lensGround = true` (the line in ../../switches.ts is the wiring helper's). OFF: view 01 and view 07 are the base's (./views-base.ts), and with
// every other switch of the lens off the whole scene's lens equals the base's. ON: view 01 without the wait in the cup and view 07 under the
// hammer (rulings T127 y, bb, qq, zz), as every pass since has drawn them; the other switches of ./views.ts and ./take.ts act on those.
export const LENS_GROUND: boolean = (SWITCHES as unknown as Record<string, unknown>)['lensGround'] === true
// THE SHOTS: each view, the name it begins on and the name it ends on (the next one's beginning). The numbers of the views are the call sheet's; 04 and
// 17 fell away with rulings 2 (T4, T22); 01 to 03 are built anew to ruling T25. The scene ends on `out`: the old page plays its own frames from there, lens included (ruling R3).
export const SHOTS: { view: string; shots: string; from: Name; to: Name; lens: (take: Take, n: number) => View }[] = [
  { view: '01 waking', shots: '1.1', from: 'in', to: 'lane', lens: LENS_GROUND ? V.waking : GROUND.waking },
  { view: '02 lane-crane', shots: '1.2', from: 'lane', to: 'door', lens: V.laneCrane },
  // BACK TO START (ruling T130 bd 1): on a take that names the two leaps the door's view ends on the first, the cup and the lane come again, each
  // from its leap, and the door's view begins again on the lane's second end. A take without those names has the door's view whole, as before
  { view: '03 door', shots: '1.3', from: 'door', to: 'leap1', lens: V.doorView },
  { view: '01 waking', shots: '1.1 again', from: 'leap1', to: 'leap2', lens: V.cupAgain },
  { view: '02 lane-crane', shots: '1.2 again', from: 'leap2', to: 'door2', lens: V.laneAgain },
  { view: '03 door', shots: '1.3 again', from: 'door2', to: 'office', lens: V.doorAgain },
  { view: '05 cups', shots: '2.1 2.3', from: 'office', to: 'triple', lens: V.cups },
  { view: '06 second-fall', shots: '2.4 2.5', from: 'triple', to: 'house', lens: V.secondFall },
  // the firehouse has its own low view from the mouth's name to the kick (ruling T94 h); where the take has no such name it holds no frame
  { view: '07 firehouse', shots: '3.1', from: 'house', to: 'kick', lens: LENS_GROUND ? V.firehouse : GROUND.firehouse },
  // the low view from the kick is pin_lens_2's second lay (./click.ts; rulings T75 e, T78 a), wired in on the director's go of 5:03
  { view: '09 kick-to-click', shots: '3.2 3.3', from: 'kick', to: 'wire', lens: kickToClick2 },
  { view: '11 wire-ride', shots: '4.1', from: 'wire', to: 'coil', lens: V.wireRide },
  { view: '12 coil', shots: '4.2', from: 'coil', to: 'street', lens: V.coil },
  { view: '13 street-mid', shots: '4.2 4.3', from: 'street', to: 'dark', lens: V.streetMid },
  { view: '14 dark-flipper', shots: '4.4', from: 'dark', to: 'shoulder', lens: V.darkFlipper },
  { view: '15 shoulder-ride', shots: '4.5 5.1', from: 'shoulder', to: 'flight', lens: V.shoulder },
  // span 5 has two cuts on the true clock, its border and the pipe (shot5.4 is a mark and no cut): one view between them. It is the old flight's
  // lens until pin_pose_1's views of span 5 (kit/lens/late.ts, his cells' own) are laid; views 18 and 19 stay in ./views.ts for the callers that name them
  { view: '16 flight', shots: '5.2 to 5.5', from: 'flight', to: 'tube', lens: V.flight },
  { view: '20 tube-ride', shots: '5.6', from: 'tube', to: 'out', lens: V.tubeRide }
]

// Which shot holds n (null before the scene, and from the cut to the page on).
// The frame a cut falls on: its name's frame; the two cuts named on a blow may fall on the first film picture after the blow (./take.ts kickCut
// and tripleCut, each behind its own switch, off), and the firehouse's cut may fall a few frames before the mouth's name (houseCut, the same way).
// A cut of the late views that the take names before their border falls on the border (./take.ts lateCut).
export const cutAt = (take: Take, name: Name): number => (name === 'kick' ? kickCut(take) : name === 'triple' ? tripleCut(take) : name === 'house' ? houseCut(take) : name === 'door2' ? door2Cut(take) : lateCut(take, name) ?? take.frameOf(NAMES[name]))
export const shotAt = (take: Take, n: number): (typeof SHOTS)[number] | null => {
  for (const s of SHOTS) if (n >= cutAt(take, s.from) && n < cutAt(take, s.to)) return s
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
