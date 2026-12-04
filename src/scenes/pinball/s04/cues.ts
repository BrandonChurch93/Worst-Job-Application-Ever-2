// PINBALL SCENE, HE PLAYS, the cue list: a sound's name (the sound helper's list 4 of December 4) on an event of the take. pin_s04's file; it makes no
// sound. A sound hangs only on a name the take has: a row whose event the take does not name yet is in `planned` and not yet in `cues`.
import type { Cue } from '../contract'
import { takeName } from '../kit/standin-s04-take'
import { N } from './table'

// Every sound of the sequence: the event (pin_s04's name for it, table N) and the sound.
export const planned: readonly { at: string; name: string }[] = [
  { at: N.in, name: 'fire-roar' },
  { at: N.slingWire, name: 'sling-crack' },
  { at: N.wireOn, name: 'roll-wire' },
  { at: N.coilIn, name: 'roll-tube' },
  { at: N.bank1, name: 'sling-crack' },
  // T91 A: bank.2 is the lip of the chute's mouth in the top wall, no slingshot: the top wall's dull knock.
  { at: N.bank2, name: 'ricochet-knock' },
  { at: N.signHit, name: 'sign-blow' },
  { at: N.signHit, name: 'fire-whoomph' },
  { at: N.kickBack, name: 'sling-crack' },
  { at: N.houseDoors, name: 'doors-bang' },
  ...N.steelHit.map((at) => ({ at, name: 'steel-on-glass' })),
  { at: N.stop, name: 'roar-duck' },
  { at: N.stop, name: 'coal-crackle' },
  { at: N.heRolls, name: 'roll' },
  { at: N.lampsOut, name: 'machine-cut' },
  ...N.steelDrain.map((at) => ({ at, name: 'plunk' })),
  { at: N.click2, name: 'click' },
  { at: N.click2, name: 'flipper-rise' },
  { at: N.click2, name: 'roar-breath' },
  // The sound builder's list 10: on doorLit his fire jumps once (a breath of the roar); the flipper's spring winds from windUp.
  { at: N.doorLit, name: 'roar-breath' },
  { at: N.windUp, name: 'spring-wind' },
  { at: N.click3, name: 'click' },
  { at: N.click3, name: 'flipper-crack' },
  { at: N.click3, name: 'fire-jet' },
  { at: N.click3, name: 'roar-full' }
]
export const cues: readonly Cue[] = planned.flatMap((c) => { const at = takeName(c.at); return at === null ? [] : [{ at, name: c.name }] })
