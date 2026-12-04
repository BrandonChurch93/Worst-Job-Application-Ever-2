// PINBALL SCENE, THE GRIND (sequence 2, pin_s02): the effects layer. Which effect on which frame; the effects themselves are the kit's (kit/fx.ts, the
// effects helper's). Until the kit is here this cell lists the calls and draws none of them.
import type { Draw } from '../contract'
import { frame, ringFrom, ringGone } from './table'

// The calls of the span: the effect, and the frames it runs from and until, each a name of the take or a name plus my own named number.
export const CALLS: readonly { fx: string; from: () => number; until: () => number }[] = [
  { fx: 'cup-coffee', from: () => frame('land'), until: () => frame('tripleKick') },        // coffee jumps from a cup on each of its blows; coins pop
  { fx: 'glass-smoke', from: () => frame('firstSmoke'), until: () => frame('stormStart') }, // the first wisp inside his glass
  { fx: 'glass-glow', from: () => frame('stormStart'), until: () => frame('slam') },        // the smoke turns to a glow: the smoulder he carries into the firehouse
  { fx: 'cup-lightning', from: () => frame('stormStart'), until: () => frame('tripleKick') }, // a bolt from cup to cup on each blow
  { fx: 'paper-blizzard', from: () => frame('stormStart'), until: () => frame('tripleKick') },
  { fx: 'triple-bolt', from: () => frame('tripleKick'), until: () => frame('tripleKick') + BOLT.frames }, // one bolt joining the three cups
  { fx: 'paper-hang', from: () => frame('tripleKick'), until: () => frame('slam') },        // the lightning has stopped; the paper hangs over the Office
  { fx: 'flipper-ring', from: ringFrom, until: ringGone },                                  // the pointer's ring on the right Office flipper; it dies under his look
  { fx: 'rail-sparks', from: () => frame('edge'), until: () => frame('mouth') },
  { fx: 'fired-sign', from: () => frame('edge'), until: () => frame('slam') }               // the red sign grows; the red light rises
]
// How many frames the one bolt of the triple kick stands.
const BOLT = { frames: 4 }
export const callsAt = (n: number): string[] => CALLS.filter((c) => n >= c.from() && n < c.until()).map((c) => c.fx)
export const draw: Draw = () => {}
