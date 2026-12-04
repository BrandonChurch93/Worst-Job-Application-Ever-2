import { BEATING_AT } from '../../cursor/fight/beating'
import { plan53 } from './clock/now'
import { wreck53, type Wreck53 } from './kit/wreck53'

// WIRING'S JOINS OF THE SECOND PLAN (the cut of 53 bars): what two owners' files need of each other, handed over here so that neither reads the other.
// Nothing here is made before it is asked, and nothing asks while the 55-bar cut plays.

// Acting counts in beats from 5.1, the scene's first frame; the scene's frame of such a moment, not rounded.
const frameOfBeat = (b: number): number => b * plan53.GRID.beatSeconds * plan53.GRID.fps

// The wreck of the 53 bars: the wreck helper's one function, handed the second clock and the moment the left pane bursts as acting keys it.
// One for the whole scene, so every n folder's thin cell pushes the same wreck and its part is made once.
// Its smoke runs at one rate through the whole of the second plan (the wreck helper's third argument), in every bar this wreck is drawn in.
let wreck: Wreck53 | null = null
export const wreckOf53 = (): Wreck53 => (wreck ??= wreck53({ fps: plan53.GRID.fps, exact: plan53.exact }, { glass: frameOfBeat(BEATING_AT.glass) }, { smoke: 'runs' }))
