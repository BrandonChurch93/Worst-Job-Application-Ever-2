// The wreck's ledger as data: every large thing of the old wreck that the walk after the fight shows broken, and the bar and beat of the new fight on which it is seen to break.
// Kept by the wreck helper, with the arena helper (the director's building brief 1, section 3; rule 8 of the choreography; the rulings of 1:34, 1:42 and 1:59 AM MT, December 4).
// Read by the room, which draws what stands, and by the wreck layer, which draws every break from its beat on. Nobody but the wreck helper writes here.
// Plain data and plain functions: no picture, no old film frame, no memory.
//
// A place in the track is written as the cue sheet writes it: '26.2+' is the eighth note after beat 2 of running bar 26.

// Running eighths since 1.1 (1.1 is 0, 1.1+ is 1, 2.1 is 8). The clock folder turns a place into a frame; this count only orders places.
export function eighthOf(at: string): number {
  const m = /^(\d+)\.([1-4])(\+?)$/.exec(at)
  if (!m) throw new Error(`not a place in the track: ${at}`)
  return (Number(m[1]) - 1) * 8 + (Number(m[2]) - 1) * 2 + (m[3] ? 1 : 0)
}

export type LedgerThing = 'pillar' | 'pane' | 'gun'
// `at`: the hit it breaks on. `again`: a second break of the same thing (a pane's jagged rest bursting). `end`: how the walk shows it.
//   down: the room draws nothing of it from `at` on; the wreck draws the stump and the fallen top, or the glass.
//   dead: a gun struck dead; its body stays (the room's), no hole.   gone: a gun blown to its round base (the room draws nothing; the hole is the wreck's).
export interface LedgerBreak { thing: LedgerThing; index: number; id: string; x: number; y: number; at: string; again?: string; end: 'down' | 'dead' | 'gone'; by: string }

export const LEDGER: readonly LedgerBreak[] = [
  { thing: 'pillar', index: 1, id: 'pillar.1', x: 577, y: 352, at: '13.3', end: 'down', by: 'the swept beam, which runs left end first (the director, 1:59 AM MT); its top lands 13.4' },
  { thing: 'pane', index: 1, id: 'pane.1', x: 1592, y: 550, at: '15.2', end: 'down', by: "the slam's ring" },
  { thing: 'pane', index: 0, id: 'pane.0', x: 372, y: 550, at: '16.2+', again: '27.3+', end: 'down', by: 'his body, batted through it; the jagged rest bursts when the wing swat throws him back through it' },
  { thing: 'pillar', index: 2, id: 'pillar.2', x: 157, y: 712, at: '17.1', end: 'down', by: "the shock of the machine's foot; its top lands 17.1+" },
  { thing: 'gun', index: 2, id: 'gun.2', x: 82, y: 987, at: '28.3', end: 'dead', by: 'rocket 1' },
  { thing: 'gun', index: 0, id: 'gun.0', x: 89, y: 82, at: '35.4', end: 'gone', by: 'the batted bolt' },
  { thing: 'pillar', index: 6, id: 'pillar.6', x: 1397, y: 722, at: '36.4', end: 'down', by: "the machine's hind quarter" },
  { thing: 'pillar', index: 0, id: 'pillar.0', x: 185, y: 372, at: '37.1', end: 'down', by: 'beam 1' },
  { thing: 'pillar', index: 3, id: 'pillar.3', x: 563, y: 925, at: '37.2', end: 'down', by: 'beam 2' },
  { thing: 'pillar', index: 4, id: 'pillar.4', x: 1384, y: 352, at: '46.1', end: 'down', by: 'the dome' },
  { thing: 'pillar', index: 5, id: 'pillar.5', x: 1775, y: 373, at: '52.4', end: 'down', by: "the machine's body, carried up the furrow" },
  { thing: 'pillar', index: 7, id: 'pillar.7', x: 1802, y: 712, at: '54.1', end: 'down', by: "the hull's burst" },
  { thing: 'gun', index: 1, id: 'gun.1', x: 1831, y: 82, at: '54.3', end: 'dead', by: 'a piece of the hull' },
  { thing: 'gun', index: 3, id: 'gun.3', x: 1824, y: 981, at: '54.4', end: 'dead', by: 'a piece of the hull' }
]

// The white of 51.3: under it every small wound that no shot shows being made changes over to the old wreck's list, and a pane's rest goes to its last state.
export const CHANGE_OVER = '51.3'
// From here on the wreck is the old wreck as the first fixed frame has it, with nothing of its own.
export const SETTLED = '55.1'
// The first fixed frame stands on this bar line.
export const BORDER = '56.1'

export const breakOf = (id: string): LedgerBreak | undefined => LEDGER.find((b) => b.id === id)

// For the room: the pillars and panes that no longer stand at the running eighth `e` (their ids), and each gun's state.
export function downAt(e: number): string[] {
  return LEDGER.filter((b) => b.end === 'down' && e >= eighthOf(b.at)).map((b) => b.id)
}
export function gunsAt(e: number): { dead: boolean; gone: boolean }[] {
  return [0, 1, 2, 3].map((index) => {
    const b = LEDGER.find((x) => x.thing === 'gun' && x.index === index)
    const hit = !!b && e >= eighthOf(b.at)
    return { dead: hit && b!.end === 'dead', gone: hit && b!.end === 'gone' }
  })
}
