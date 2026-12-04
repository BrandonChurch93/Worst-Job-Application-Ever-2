// The wreck layer's state, for all eight sequences: a plain function of the place in the track. No picture, no memory.
// A sequence's wreck file calls wreckStateAt with the clock's seconds; the body (wreck-body.ts) draws from the state.
//
// FIRST PASS (blocking). The floor's wounds (holes, pit rows, cracks, the swept beam's channel, the slam's rings and plates, the furrow, rubble, soot, smoke) are the OLD wreck's own,
// shown at an old film frame that this table bends to the new fight: one clock for the whole floor, so a small wound comes in the old order, not always on its own beat.
// Each pillar and each pane has a clock of its own and breaks on its beat of the ledger. From SETTLED on everything is the old wreck as the first fixed frame has it.
import { BORDER, CHANGE_OVER, LEDGER, SETTLED, eighthOf } from './wreck-ledger'

// Seconds of the track at a place written as the cue sheet writes it: given by the clock folder.
export type SecondsOf = (at: string) => number

// 'old': as the old wreck has it at the floor's frame. null: it still stands (the room draws it). A number: seconds since it broke.
export type Age = number | null | 'old'
export interface PaneAge { first: Age; again: number | null }
export interface WreckState {
  // The old film's frame the floor's wounds are shown at.
  floor: number
  // By the index of PILLARS and of PANES.
  pillars: Age[]
  panes: PaneAge[]
}

// The floor's clock: a place in the track and the old film's frame shown there; straight between two rows, held before the first and after the last.
// Old frames, for the reader: pit rows 7984 to 8050; the swept beam's channel 8088 to 8184; the slam 8238; the power-up's blast 8747; the left pit row and the far left gun's hole 8873 to 8875;
// ten rocket craters 9018 to 9063, two gun holes 9068 and 9073, a crater 9078; the near right gun's hole 9364; six large craters 9458 to 9518; the burnt bed 9558 to 9607;
// the furrow 9838 to 10046; the walk begins on 10070.
export const FLOOR_CLOCK: readonly (readonly [string, number])[] = [
  ['5.1', 7954],
  ['9.1', 7984], ['9.4+', 8050], ['10.1', 8060],
  // The swept beam, five beats, left end first (the director's reissue 3, 2:04 AM MT, December 4). The body mirrors the old births inside the old sweep (wreck-body.ts, turnSweepRound),
  // so these are the mirrored old frames on which the channel reaches the sheet's place of the foot on each beat: (601,149), (456,293), (382,679), (824,1037), (1390,959), (1453,681), (1523,376).
  ['13.2+', 8088], ['13.3', 8096.35], ['13.4', 8111.79], ['14.1', 8136], ['14.2', 8160.21], ['14.2+', 8171.48], ['14.3', 8184],
  ['15.1', 8238], ['17.1', 8467],
  ['23.3+', 8747], ['24.4', 8860],
  ['28.2+', 8872], ['28.3', 9018], ['28.4+', 9078], ['30.1', 9200],
  ['37.1', 9342], ['37.4', 9386],
  ['39.2', 9458], ['39.3', 9470], ['39.4', 9482], ['40.4', 9506], ['41.2', 9518],
  ['46.1', 9558], ['46.3', 9607], ['51.4+', 9837],
  ['52.1', 9838], ['54.1', 10046],
  [BORDER, 10070]
]

export function floorFrameAt(seconds: number, secondsOf: SecondsOf): number {
  const rows = FLOOR_CLOCK
  if (seconds <= secondsOf(rows[0]![0])) return rows[0]![1]
  for (let i = 0; i + 1 < rows.length; i++) {
    const t0 = secondsOf(rows[i]![0]), t1 = secondsOf(rows[i + 1]![0])
    if (seconds < t1) return rows[i]![1] + ((rows[i + 1]![1] - rows[i]![1]) * (seconds - t0)) / (t1 - t0)
  }
  return rows[rows.length - 1]![1]
}

export function wreckStateAt(seconds: number, secondsOf: SecondsOf): WreckState {
  const settled = seconds >= secondsOf(SETTLED), changed = seconds >= secondsOf(CHANGE_OVER)
  const since = (at: string): number | null => { const t = secondsOf(at); return seconds >= t ? seconds - t : null }
  const pillars: Age[] = [], panes: PaneAge[] = []
  for (const b of LEDGER) {
    if (b.thing === 'pillar') pillars[b.index] = settled ? 'old' : since(b.at)
    if (b.thing === 'pane') panes[b.index] = changed ? { first: 'old', again: null } : { first: since(b.at), again: b.again ? since(b.again) : null }
  }
  return { floor: floorFrameAt(seconds, secondsOf), pillars, panes }
}

// For a test and for the reader: the rows of the floor's clock in the order of the track.
export const floorClockOrdered = (): boolean => FLOOR_CLOCK.every((r, i) => i === 0 || (eighthOf(r[0]) > eighthOf(FLOOR_CLOCK[i - 1]![0]) && r[1] >= FLOOR_CLOCK[i - 1]![1]))

// The state as plain numbers, for the draw list (a shape's `v`), and back. -1: it stands. -2: as the old wreck has it.
const num = (a: Age): number => (a === null ? -1 : a === 'old' ? -2 : a)
const age = (n: number | undefined): Age => (n === undefined || n === -1 ? null : n === -2 ? 'old' : n)
export function packState(s: WreckState): number[] {
  return [s.floor, s.pillars.length, ...s.pillars.map(num), ...s.panes.flatMap((p) => [num(p.first), num(p.again)])]
}
export function unpackState(v: readonly number[]): WreckState {
  const count = v[1] ?? 0, rest = v.slice(2 + count)
  const panes: PaneAge[] = []
  for (let i = 0; i + 1 < rest.length; i += 2) { const again = age(rest[i + 1]); panes.push({ first: age(rest[i]), again: typeof again === 'number' ? again : null }) }
  return { floor: v[0] ?? 0, pillars: v.slice(2, 2 + count).map(age), panes }
}
