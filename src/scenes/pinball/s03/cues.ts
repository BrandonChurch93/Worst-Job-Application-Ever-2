// PINBALL SCENE, FIRED (shots 3.1 to 3.3), the cues layer, by pin_s03. A name and an event of the take for every sound; no sound is made here.
// The names are the sound helper's ONE list (PINBALL-SOUND-NAMES-2, 2:00 AM MT December 4). The slowing of shot 3.3 has no row: roll and fire-roar
// bend on the take's rate frame by frame (ruling R8), and nothing sounds when he lands on the dead flipper (ruling R7).
import type { Cue } from '../contract'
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
  { name: 'loans-blow', on: 'loans', note: 'on the kick\'s own frame (ruling T40)' },
  { name: 'sling-crack', on: 'sling' },
  { name: 'click', on: 'click', duck: true, note: '24 thousandths of a second' },
  { name: 'flipper-crack', on: 'click', note: 'straight after the click: the first flipper sound of the scene' }
]
// What the scene's list of sounds takes: each sound on a name of the take.
export const cues: readonly Cue[] = calls.map((c) => ({ at: EVENTS[c.on], name: c.name }))
