// PINBALL SCENE, sequence 1 HIRED, the cue layer: a sound's name on a name of the take. Owner: pin_s01. No sound is made here and none is in git.
// The sounds' names are the sound helper's (list 4, 2:39 AM MT Dec 4); the places are the take's, through the table of names in table.ts.
import type { Cue } from '../contract'
import { ringBefore } from '../switches'
import { has } from '../clock'
import { AGAIN, again, E, knockNames, LATER, waits } from './table'

// Every row as written; a row whose name the take has lost is left out below, so the list never asks the clock for a name it has not (order 698).
const rows: readonly Cue[] = [
  { at: E.cupCatch, name: 'cup-drop' },
  // A bed, from the ball in the cup to the launch, quickening. It lives in the wait: on a take with no wait (T127 y) there is no ratchet to hear.
  ...(waits() ? [{ at: E.cupCatch, name: 'spring-ratchet' }] : []),
  { at: E.lampPlate, name: 'relay-clunk' },
  { at: E.lampStreet, name: 'relay-clunk' },
  { at: E.lampOffice, name: 'relay-clunk' },
  { at: E.lampCorporate, name: 'relay-clunk' },
  // THE BANG IS ON THE BLOW (T103 h: "the sound's bang peaks on the strike"): on the take's own name for it where the take has one (the 694
  // clock's plungerBlow), on the release's name on an older clock.
  { at: has(LATER.plungerBlow) ? LATER.plungerBlow : E.launch, name: 'spring-bang' },
  // The bed of his roll starts at the launch and follows his speed; it runs on into sequence 2.
  { at: E.launch, name: 'roll' },
  // THE LANE'S KNOCKS ARE HEARD, EACH ON ITS OWN PICTURE (T129 h, T127 y): one row for each knock the take names, none on a take without them.
  // The sound's name is the sound helper's (his word of 2:29 PM MT Dec 4), one for all the knocks; each a touch louder than the last is his to make (a row carries no level).
  ...knockNames().map((at) => ({ at, name: 'lamp-knock' })),
  { at: E.sling1, name: 'sling-crack' },
  { at: E.doorStrike, name: 'door-strike' },
  // A bed, from the strike to the throw, rising with the three turns.
  { at: again() ? AGAIN.strike : E.doorStrike, name: 'door-whirl' },
  // THE WAY BACK TO THE START (T130 bd 1; table.ts, again()): the cup, the plunger's second blow, the slingshot and the door are heard again,
  // each on its own name, by the sounds they have. The door's bed of turns then begins on his SECOND strike (the row above).
  ...(again() ? [{ at: AGAIN.catch, name: 'cup-drop' }, { at: AGAIN.blow, name: 'spring-bang' }, { at: AGAIN.sling, name: 'sling-crack' }, { at: AGAIN.strike, name: 'door-strike' }] : []),
  // From the throw to the landing only three things sound (rulings 2, T13): the throw, the dead flipper's knock, and the
  // landing, which is sequence 2's. No lock's click, no relay at the edge.
  { at: E.doorThrow, name: 'door-throw' },
  { at: E.tipTouch, name: 'dead-knock' },
  // The ring's faint tick as it first flickers on the right Street flipper (shot 1.1, rulings 2, T18). It goes with the ring: behind ringBefore.
  ...(ringBefore && waits() ? [{ at: E.ringStreet, name: 'electric-tick' }] : [])
]
export const cues: readonly Cue[] = rows.filter((c) => has(c.at))
