// PINBALL SCENE, sequence 1 HIRED, the cue layer: a sound's name on a name of the take. Owner: pin_s01. No sound is made here and none is in git.
// The sounds' names are the sound helper's (list 2, 2:00 AM MT Dec 4); the places are the take's, through the table of names in table.ts.
import type { Cue } from '../contract'
import { E } from './table'

export const cues: readonly Cue[] = [
  { at: E.cupCatch, name: 'cup-drop' },
  // A bed, from the ball in the cup to the launch, quickening.
  { at: E.cupCatch, name: 'spring-ratchet' },
  { at: E.lampPlate, name: 'relay-clunk' },
  { at: E.lampStreet, name: 'relay-clunk' },
  { at: E.lampOffice, name: 'relay-clunk' },
  { at: E.lampCorporate, name: 'relay-clunk' },
  { at: E.launch, name: 'spring-bang' },
  // The bed of his roll starts at the launch and follows his speed; it runs on into sequence 2.
  { at: E.launch, name: 'roll' },
  { at: E.sling1, name: 'sling-crack' },
  { at: E.doorStrike, name: 'door-strike' },
  // A bed, from the strike to the throw, rising with the three turns.
  { at: E.doorStrike, name: 'door-whirl' },
  // From the throw to the landing only three things sound (rulings 2, T13): the throw, the dead flipper's knock with the ring's faint tick, and the
  // landing, which is sequence 2's. No lock's click, no relay at the edge.
  { at: E.doorThrow, name: 'door-throw' },
  { at: E.tipTouch, name: 'dead-knock' },
  { at: E.tipTouch, name: 'electric-tick' }
]
