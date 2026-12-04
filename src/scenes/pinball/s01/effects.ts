// PINBALL SCENE, sequence 1 HIRED, the effects layer: which effect of the effects helper's kit (kit/fx.ts) on which frame. Owner: pin_s01.
// The kit is not in yet: this layer says what it will call and when, and draws nothing until it is there.
import type { Draw } from '../contract'
import { since } from './table'

// NAMED NUMBERS (frames).
export const FX = {
  // The pointer's ring on the right Street flipper as his rising tip passes over it (rulings 2, T18): it starts this long after lampPlate, flickers
  // this long and dies. The flipper does not lift.
  streetRingAfter: 6,
  streetRing: 20,
  // The ring on the left Corporate flipper wakes at the door's throw (T16), flickers as he clips the tip, and is dying on the limp tip to the cut.
  // The streak behind him at the launch; the slingshot's sparks.
  streak: 24,
  sparks: 6
}
/** The calls the kit gets on a frame, by name; `u` is how far through its life each is, 0 to 1. */
export const fxAt = (n: number): { name: string; u: number }[] => {
  const on: { name: string; u: number }[] = []
  const life = (name: string, from: number, frames: number): void => { if (from >= 0 && from < frames) on.push({ name, u: from / frames }) }
  life('ring.flicker.street.right', since('lampPlate', n) - FX.streetRingAfter, FX.streetRing)
  life('streak.launch', since('launch', n), FX.streak)
  life('sparks.sling.left', since('sling1', n), FX.sparks)
  if (since('doorStrike', n) >= 0 && since('doorThrow', n) < 0) on.push({ name: 'gold.door', u: since('doorStrike', n) / (since('doorStrike', n) - since('doorThrow', n)) })
  if (since('doorThrow', n) >= 0 && since('tipTouch', n) < 0) on.push({ name: 'ring.lit.corporate.left', u: since('doorThrow', n) / (since('doorThrow', n) - since('tipTouch', n)) })
  if (since('tipTouch', n) >= 0 && since('until', n) < 0) on.push({ name: 'ring.dying.corporate.left', u: since('tipTouch', n) / (since('tipTouch', n) - since('until', n)) })
  return on
}
export const draw: Draw = () => {}
