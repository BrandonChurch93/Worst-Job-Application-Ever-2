// PINBALL SCENE, sequence 1 HIRED (shots 1.1 to 1.3), the table layer: which behaviour of the table on which frame. Owner: pin_s01.
// A plain function of the scene's frame: no memory, any frame alone. No frame is typed here: every frame is read from the take by its name.
import { at, FPS } from '../clock'
import { trackAt } from '../kit/path'
import { drawTable, type TableAt } from '../kit/s01-table'
import type { Draw } from '../contract'

// THE ONE TABLE OF NAMES of this sequence (rulings 1, R4): the take's names of the pinball builder's list 1 (2:07 AM MT Dec 4). A changed name is one
// edit here; every file of this sequence asks through `f` and `since`.
export const E = {
  first: 's01', cupCatch: 'cupCatch', lampPlate: 'lampPlate', lampStreet: 'lampStreet', lampOffice: 'lampOffice', lampCorporate: 'lampCorporate',
  launch: 'launch', laneOffice: 'laneOffice', laneCorporate: 'laneCorporate', arc: 'arc', laneOut: 'laneOut', sling1: 'sling1',
  doorStrike: 'doorStrike', doorTurn1: 'doorTurn1', doorTurn2: 'doorTurn2', doorTurn3: 'doorTurn3', doorThrow: 'doorThrow',
  tipTouch: 'tipTouch', edge1: 'edge1', until: 's02'
} as const
export type Name = keyof typeof E
/** The frame of a name of this sequence. */
export const f = (name: Name): number => at(E[name])
/** Frames since a name (negative before it). */
export const since = (name: Name, n: number): number => n - f(name)

// THE SWITCH ringBefore (the lead's ruling, 2:20 AM MT Dec 4): the ring's appearances BEFORE the first click. In this sequence they are the flicker on
// the right Street flipper under his passing tip (shot 1.1), its faint tick, and the echo on the left Corporate flipper from the door's throw (shot
// 1.3). Off: none of the three is drawn or sounded and every shot plays whole; no shot, cut or pose here hangs on the ring. It stands here until the
// scene has one home for it; then this line reads that home.
export const ringBefore = true

// NAMED NUMBERS of this layer (frames at the take's rate unless said).
// A lamp bank comes on over `rise` frames, past full by `over` on the way; before its event it is `asleep`.
export const LAMPS = { rise: 5, over: 0.18, asleep: 0, on: 1 }
// The website's own light on the dark table.
export const DUSK = 0.05
// A thing not yet struck answers as struck this many seconds ago.
const LONG_AGO = 9

const clamp = (v: number): number => Math.max(0, Math.min(1, v))
/** A bank's level: asleep, then a snap up past full and back to full. */
export const bank = (name: Name, n: number): number => {
  const k = since(name, n)
  if (k < 0) return LAMPS.asleep
  const u = clamp(k / LAMPS.rise)
  return LAMPS.asleep + (LAMPS.on - LAMPS.asleep) * u * (1 + LAMPS.over * (1 - u) * 4)
}

// The state of the table on a frame: what the table is asked to show.
export interface MachineAt extends TableAt {
  // New lights, 0 to 1 (the pinball builder's to draw): the Unemployment Office plate, HQ in gold, the lamp over HQ's door with its colour.
  plate: number
  hqGold: number
  doorLamp: { level: number; colour: 'white' | 'red' }
  // The revolving door: radians turned since it stood (the take's track; nobody here turns it).
  door: number
}
export const machineAt = (n: number): MachineAt => {
  const seconds = (name: Name): number => (since(name, n) < 0 ? LONG_AGO : since(name, n) / FPS)
  return {
    // Dark; the banks wake from the bottom up: the plate, the Street, the Office, Corporate with HQ in gold.
    levels: [bank('lampCorporate', n), bank('lampOffice', n), bank('lampStreet', n)],
    website: DUSK,
    plate: bank('lampPlate', n),
    hqGold: bank('lampCorporate', n),
    // The lamp over the door: lit with Corporate; red from the throw on, and it stays red (shot 5.4 turns it gold).
    doorLamp: { level: bank('lampCorporate', n), colour: since('doorThrow', n) >= 0 ? 'red' : 'white' },
    pull: trackAt('plunger', n),
    since: { 'corporate.sling.left': seconds('sling1'), 'corporate.revolving': seconds('doorStrike'), plunger: seconds('launch') },
    // All six flippers hang; the left Corporate one is knocked as he clips its tip and hangs limp (the take's track).
    flippers: [0, 1, 2, 3, 4, 5].map((i) => trackAt(`flipper.${i}`, n)),
    door: trackAt('door', n)
  }
}

export const draw: Draw = (a, out) => drawTable(machineAt(a.n), out)
