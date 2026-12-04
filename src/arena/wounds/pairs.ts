// The fight as it is PLAYED when its film-only length is on (the Builder, 5:46 AM MT, December 2, on the wiring helper's finding of 5:35 AM MT: "two clocks meet in one
// comparison"). With the length on the fight is played over many more frames than the file gives it: a frame of the file is held on the screen while he fights on. Asked by
// the frame of the file, his place is one moment of each hold, and past the fight's end moments that are never played. So with the length on my plan takes his place from the
// wiring helper's pairing: "the fight's own frame with the frame of the file on screen, once for every played frame of the fight; never the fight past its end".
// Both are read by name where the build has them, as the film's path reads the fight (src/boss/film/path.ts): the pairs and the switch from the wiring helper's
// src/film-clock.ts, the place and the pose at the fight's OWN frame from the fight helper's choreo.ts (its "In" forms). On a tree without them, and with the length off,
// played() is null and every loop of mine runs exactly as on join cb4be3a6. No number of the fight or of the clock is copied here.
import type { fightPoseAt } from '../../boss/fight/choreo'

type Pose = ReturnType<typeof fightPoseAt>
type Pair = readonly [own: number, file: number]
const CLOCK = import.meta.glob<{ FIGHT_ON?: boolean; fightPairs?: () => readonly Pair[] }>('../../film-clock.ts', { eager: true })
const CHOREO = import.meta.glob<{ fightPlaceIn?: (own: number) => [number, number, number] | null; fightPoseIn?: (own: number) => Pose }>('../../boss/fight/choreo.ts', { eager: true })

export interface Played {
  // One pair for every played frame of the fight, in order: the fight's own frame, and the frame of the file on the screen then (the number a wound's first frame is written in).
  pairs: readonly Pair[]
  // His middle at the fight's own frame: page px and the px over the floor. His pose then.
  placeIn: (own: number) => [number, number, number] | null
  poseIn: (own: number) => Pose
}
let made: Played | null | undefined
export function played(): Played | null {
  if (made !== undefined) return made
  made = null
  const clock = Object.values(CLOCK)[0], choreo = Object.values(CHOREO)[0]
  if (clock?.FIGHT_ON && clock.fightPairs && choreo?.fightPlaceIn && choreo.fightPoseIn) {
    const pairs = clock.fightPairs()
    if (pairs.length) made = { pairs, placeIn: choreo.fightPlaceIn, poseIn: choreo.fightPoseIn }
  }
  return made
}
// (The Builder, 11:16 AM MT, December 2: "Change your readers to ask the fight's own count (the In family)". The fight helper, 18:16Z: its At readers take a frame of the
// file through the film's clock and give nothing for a frame at or after the arms going up; its In readers take the fight's own count and no clock.) His place at the
// fight's own count where the build has that reader; null on a tree without it (join cb4be3a6), where the film's path is asked as ever.
export function ownPlace(): ((own: number) => [number, number, number] | null) | null {
  return Object.values(CHOREO)[0]?.fightPlaceIn ?? null
}
