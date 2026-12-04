// The wreck layer's state, for all eight sequences: a plain function of the place in the track. No picture, no memory.
// A sequence's wreck file calls wreckStateAt with the clock's seconds; the body (wreck-body.ts) draws from the state.
//
// FIRST PASS (blocking). The floor's wounds (holes, pit rows, cracks, the swept beam's channel, the slam's rings and plates, the furrow, rubble, soot, smoke) are the OLD wreck's own,
// shown at an old film frame that this table bends to the new fight: one clock for the whole floor, so a small wound comes in the old order, not always on its own beat.
// Each pillar and each pane has a clock of its own and breaks on its beat of the ledger. From SETTLED on everything is the old wreck as the first fixed frame has it.
import { BORDER, CHANGE_OVER, LEDGER, SETTLED, eighthOf } from './wreck-ledger'
import { CRACK_SETS, cracksAt, type CracksNow } from './wreck-cracks'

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
  // Seconds since each of the five bursts of the floor under the last beam (BURST_HITS), and since each of the three heaps of lifted slabs by the furrow (HEAP_HITS). null: not yet.
  bursts: (number | null)[]
  heaps: (number | null)[]
  // Seconds from here to the border, the first fixed frame (nought or less from there on).
  toBorder: number
  // The cracks of light in the floor (wreck-cracks.ts), by the index of CRACK_SETS: how far each has run and how bright it is.
  cracks: CracksNow[]
}

// THE LAST BEAM, bars 52 to 54 (the director's polish order 1, 2:35 AM MT, December 4: "nothing lies still before it has fallen: the heaps of 52.1, 52.4, 54.1 land on their hits").
// The old film threw a burst of pieces off the furrow at each of the old machine's five breaks and tore up three rows of big slabs beside it, all inside one second and a half.
// The new fight spreads the machine's end over two bars and a half. On the floor's one clock those bursts came between the hits and everything lay still by 54.1. So each burst
// and each heap has a clock of its own: nothing of it is seen before its hit, it flies from its hit at the film's own rate, and it comes to lie where the old film has it lie.
// Each old burst is a spray of thirty to seventy pieces thrown off the whole length of the furrow (MEASURED: from x 710 to x 1896), and they come to lie where the first fixed
// frame shows them. The hits are the machine's five breaks of the cue sheet; which thrown piece flies on which, by where it leaves the floor, is the body's (wreck-body.ts):
// on the first hit by the machine's first place, on the second along the furrow it has torn open, or on one of the last four at the far end. Nothing flies between the hits.
export const BURST_HITS = ['52.1', '52.4', '53.1', '53.2', '54.1'] as const
// The three rows of lifted slabs by the furrow (the ledger's row 21): the first by the button's seat on the first break, the second (its middle at x 1217, 0.42 of the
// machine's way) on the second break, where the machine strikes the far end and the furrow behind it heaves, the third on the hull's burst. Each on a beat of the five
// (the director's polish order 7, line 4): until 4:06 AM MT, December 4, the second stood on the half beat 52.2+, as the machine was carried past it.
export const HEAP_HITS = ['52.1', '52.4', '54.1'] as const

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
  // The last beam. THE FURROW'S HEAD GOES WITH THE MACHINE: the old furrow is born from (680,702) on old frame 9838 to (1952,451) on 9865, 47 pixels a frame, and the blast carries
  // the machine straight in time from (870,665) on 52.1 to (1700,501) on 52.4 (the boss's table of record, v5). So the furrow opens over the half beat before 52.1 as far as the
  // machine's first place (old frame 9842), runs under the machine to 52.4 (9860), and from there the floor runs on to the old film's fifth and last break (10018) on the hull's
  // burst, 54.1: the furrow's last 250 pixels open past the machine in the first beat of bar 53. The old beam's last frame (10046) stands two beats after 54.1, so that the dust
  // of that burst is seen (the old body takes the beam's dust away with the beam's last frame). The thrown pieces and the heaps have clocks of their own (BURST_HITS).
  ['52.1', 9842], ['52.4', 9860], ['54.1', 10018], ['54.3', 10046],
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
  return { floor: floorFrameAt(seconds, secondsOf), pillars, panes, bursts: BURST_HITS.map(since), heaps: HEAP_HITS.map(since), toBorder: secondsOf(BORDER) - seconds, cracks: CRACK_SETS.map((c) => cracksAt(c, seconds, secondsOf)) }
}

// For a test and for the reader: the rows of the floor's clock in the order of the track.
export const floorClockOrdered = (): boolean => FLOOR_CLOCK.every((r, i) => i === 0 || (eighthOf(r[0]) > eighthOf(FLOOR_CLOCK[i - 1]![0]) && r[1] >= FLOOR_CLOCK[i - 1]![1]))

// The state as plain numbers, for the draw list (a shape's `v`), and back. -1: it stands, or not yet. -2: as the old wreck has it.
// In order: the floor's frame; the count of pillars and each pillar; the count of panes and two numbers for each pane; the five bursts; the three heaps; the seconds to the border; the reach and the glow of each set of cracks.
const num = (a: Age): number => (a === null ? -1 : a === 'old' ? -2 : a)
const age = (n: number | undefined): Age => (n === undefined || n === -1 ? null : n === -2 ? 'old' : n)
const secs = (n: number | undefined): number | null => (n === undefined || n < 0 ? null : n)
export function packState(s: WreckState): number[] {
  return [s.floor, s.pillars.length, ...s.pillars.map(num), s.panes.length, ...s.panes.flatMap((p) => [num(p.first), num(p.again)]), ...BURST_HITS.map((_, i) => num(s.bursts[i] ?? null)), ...HEAP_HITS.map((_, i) => num(s.heaps[i] ?? null)), s.toBorder, ...CRACK_SETS.flatMap((_, i) => [s.cracks[i]?.reach ?? 0, s.cracks[i]?.glow ?? 0])]
}
export function unpackState(v: readonly number[]): WreckState {
  const count = v[1] ?? 0, glass = v[2 + count] ?? 0, from = 3 + count, after = from + glass * 2
  const panes: PaneAge[] = []
  for (let i = 0; i < glass; i++) { const again = age(v[from + i * 2 + 1]); panes.push({ first: age(v[from + i * 2]), again: typeof again === 'number' ? again : null }) }
  return { floor: v[0] ?? 0, pillars: v.slice(2, 2 + count).map(age), panes, bursts: BURST_HITS.map((_, i) => secs(v[after + i])), heaps: HEAP_HITS.map((_, i) => secs(v[after + BURST_HITS.length + i])), toBorder: v[after + BURST_HITS.length + HEAP_HITS.length] ?? 0, cracks: CRACK_SETS.map((_, i) => ({ reach: v[after + BURST_HITS.length + HEAP_HITS.length + 1 + i * 2] ?? 0, glow: v[after + BURST_HITS.length + HEAP_HITS.length + 2 + i * 2] ?? 0 })) }
}
