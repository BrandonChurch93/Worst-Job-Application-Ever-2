// PINBALL SCENE, THE GRIND (sequence 2, pin_s02): the effects layer. Which effect on which frame; the effects themselves are the kit's (kit/fx.ts, the
// effects helper's). Until the kit is here this cell lists the calls and draws none of them.
import type { Draw } from '../contract'
import { between, since, type Name } from './table'

// The calls of the span: the effect, the name it starts on and the name it ends on.
export const CALLS: readonly { fx: string; from: Name; until: Name }[] = [
  { fx: 'cup-coffee', from: 'land', until: 'tripleKick' },      // coffee jumps from a cup on each of its blows; coins pop
  { fx: 'glass-smoke', from: 'firstSmoke', until: 'stormStart' }, // the first wisp inside his glass
  { fx: 'glass-glow', from: 'stormStart', until: 'slam' },       // the smoke turns to a glow: the smoulder he carries into the firehouse
  { fx: 'cup-lightning', from: 'stormStart', until: 'tripleKick' }, // a bolt from cup to cup on each strike
  { fx: 'paper-blizzard', from: 'stormStart', until: 'tripleKick' },
  { fx: 'paper-hang', from: 'tripleKick', until: 'slam' },       // the paper hangs over the Office
  { fx: 'triple-bolt', from: 'tripleKick', until: 'ringOn' },    // one bolt joining the three cups
  { fx: 'flipper-ring', from: 'ringOn', until: 'ringOff' },      // the orange ring on the right Office flipper flickers and dies
  { fx: 'rail-sparks', from: 'edge', until: 'mouth' },
  { fx: 'fired-sign', from: 'edge', until: 'slam' }              // the red sign grows; the red light rises
]
export const callsAt = (n: number): string[] => CALLS.filter((c) => between(n, c.from, c.until)).map((c) => c.fx)
export const draw: Draw = ({ n }) => { void since('land', n) }
