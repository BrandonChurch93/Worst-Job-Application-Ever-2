import type { Shape } from '../../stage/types'
import { frameOf, rowOf } from './hits'

// The hand-over of what glows at a strike, in the film. `on`: 1 leaves out this page's own sparks, floor ring, white core, burst strips, hot edges and strike lamp at every handed strike, for the effects to draw them; 0 is the film as it stands. `from`: the kind of the scene's event from whose frame on strikes are handed over; empty is every strike of the scene.
export const HAND = { on: 1, from: 'flipper-save' }

// Whether the strike drawn as `s` at `time` (the page's seconds of the scene) is handed over.
export const handed = (s: Shape, time: number): boolean => HAND.on === 1 && (rowOf(s, time)?.frame ?? -1) >= frameOf(HAND.from)
