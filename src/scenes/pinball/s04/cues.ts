// PINBALL SCENE, HE PLAYS, the cue list: a sound's name (the sound helper's list 2 of December 4) on an event of the take. pin_s04's file; it makes no
// sound. A sound hangs only on a name the take has: a row whose event the take does not name yet is in `planned` and not yet in `cues`.
import type { Cue } from '../contract'
import { takeName } from '../kit/standin-s04-take'
import { N } from './table'

// Every sound of the sequence: the event (pin_s04's name for it, table N) and the sound.
export const planned: readonly { at: string; name: string }[] = [
  { at: N.in, name: 'fire-roar' },
  { at: N.wireOn, name: 'roll-wire' },
  { at: N.coilIn, name: 'roll-tube' },
  { at: N.bank1, name: 'sling-crack' },
  { at: N.bank2, name: 'sling-crack' },
  { at: N.signHit, name: 'sign-blow' },
  { at: N.signHit, name: 'fire-whoomph' },
  { at: N.kickBack, name: 'sling-crack' },
  { at: N.houseDoors, name: 'doors-bang' },
  ...N.steelOut.map((at) => ({ at, name: 'launch-clack' })),
  ...N.steelHit.map((at) => ({ at, name: 'steel-on-glass' })),
  { at: N.steelHit[2], name: 'roar-duck' },
  { at: N.steelHit[2], name: 'coal-crackle' },
  { at: N.heRolls, name: 'roll' },
  { at: N.lampsOut, name: 'machine-cut' },
  ...N.steelDrain.map((at) => ({ at, name: 'plunk' })),
  { at: N.click2, name: 'click' },
  { at: N.click2, name: 'flipper-rise' },
  { at: N.click2, name: 'roar-breath' },
  { at: N.doorLit, name: 'spring-wind' },
  { at: N.click3, name: 'click' },
  { at: N.click3, name: 'flipper-crack' },
  { at: N.click3, name: 'fire-jet' },
  { at: N.click3, name: 'roar-full' }
]
export const cues: readonly Cue[] = planned.flatMap((c) => { const at = takeName(c.at); return at === null ? [] : [{ at, name: c.name }] })
