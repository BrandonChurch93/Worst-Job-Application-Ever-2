// SCRATCH, UNREAD. It would replace src/scenes/pinball/s03/cues.ts (md5 1e6c7a77480c2d2180d0c217c5fecda3). It is imported by nothing and lies outside src. Below this line the file is the trial as drawn in scratch (md5 08e0a5f18496b16639f17ff892808290 on my machine): sequence 3's list of sounds by name. The take is asked first: a sound is listed only where the take carries its name and lays it before the scene's last frame, and the roll is left out wherever the take carries the steel ball's way out. On a take that carries every name and no steel ball the list is as it stood. It has no switch.
// PINBALL SCENE, FIRED, the cues layer. A name of a sound and an event of the take for each; no sound is made here. The slowing before the
// click has no row: the lasting sounds bend with the take's rate frame by frame, and nothing sounds when he lands on the dead flipper.
import type { Cue } from '../contract'
import { at as takeAt, has } from '../clock'
import { EVENTS, type EventId } from '../kit/s03-names'

// `until`: the event a lasting sound ends on. `follows`: what it bends with while it sounds. `duck`: everything else drops under it on its frame.
export interface Call { name: string; on: EventId; until?: EventId; follows?: 'speed'; duck?: boolean; note?: string }
export const calls: readonly Call[] = [
  { name: 'firehouse-slam', on: 'slam' },
  { name: 'firehouse-bell', on: 'slam', note: 'struck twice at the slam: the only bell of the scene' },
  { name: 'spring-wind', on: 'slam', until: 'kick' },
  { name: 'house-thump', on: 'thump1' },
  { name: 'house-thump', on: 'thump2' },
  { name: 'firehouse-bang', on: 'kick', note: 'the hardest blow so far' },
  { name: 'fire-whoomph', on: 'kick' },
  { name: 'fire-roar', on: 'kick', follows: 'speed', note: 'starts here and goes on past the sequence' },
  { name: 'roll', on: 'kick', follows: 'speed', note: 'his roll takes up again' },
  { name: 'loans-blow', on: 'loans', note: 'on the kick\'s own frame' },
  { name: 'sling-crack', on: 'sling' },
  { name: 'click', on: 'click', duck: true, note: '24 thousandths of a second' },
  { name: 'flipper-crack', on: 'click', note: 'straight after the click: the first flipper sound of the scene' }
]
// What the scene's list of sounds takes: each sound on a name of the take. The take is asked first: a sound is listed only where the take
// carries its name and lays it before the scene's last frame. A name the take has retired stands on that last frame, so no sound hangs on it:
// with the firehouse's kick retired, neither the fire's two sounds nor the roll is listed here. The roll is left out as well wherever the take
// carries the steel ball's way out: there the roll is the sound list's own, laid from that ball's names.
const sounds = (name: string): boolean => has(name) && takeAt(name) < takeAt('out')
const steelRolls = sounds('steelOut.1')
export const cues: readonly Cue[] = calls.filter((c) => sounds(EVENTS[c.on]) && !(c.name === 'roll' && steelRolls)).map((c) => ({ at: EVENTS[c.on], name: c.name }))
