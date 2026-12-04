// The wreck layer's state, for all eight sequences: a plain function of the place in the track. No picture, no memory.
// A sequence's wreck file calls wreckStateAt with the clock's seconds; the body (wreck-body.ts) draws from the state.
//
// FIRST PASS (blocking). The floor's wounds (holes, pit rows, cracks, the swept beam's channel, the slam's rings and plates, the furrow, rubble, soot, smoke) are the OLD wreck's own,
// shown at an old film frame that this table bends to the new fight: one clock for the whole floor, so a small wound comes in the old order, not always on its own beat.
// Each pillar and each pane has a clock of its own and breaks on its beat of the ledger. From SETTLED on everything is the old wreck as the first fixed frame has it.
import { BORDER, CHANGE_OVER, LEDGER, SETTLED, eighthOf, type LedgerBreak } from './wreck-ledger'
import { CRACK_SETS, cracksAt, type CrackSet, type CracksNow } from './wreck-cracks'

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
  // The old film's frame each group of the floor's wounds is shown at, by the index of the groups the state is read with (FloorGroup). Left out: no group has a clock of its
  // own, and every wound is shown at `floor`.
  floors?: number[]
}

// THE LAST BEAM, bars 52 to 54 (every piece is seen to fall before it lies, and the heaps of 52.1, 52.4 and 54.1 come down on those three hits).
// The old film threw a burst of pieces off the furrow at each of the old machine's five breaks and tore up three rows of big slabs beside it, all inside one second and a half.
// The new fight spreads the machine's end over two bars and a half. On the floor's one clock those bursts came between the hits and everything lay still by 54.1. So each burst
// and each heap has a clock of its own: nothing of it is seen before its hit, it flies from its hit at the film's own rate, and it comes to lie where the old film has it lie.
// Each old burst is a spray of thirty to seventy pieces thrown off the whole length of the furrow (MEASURED: from x 710 to x 1896), and they come to lie where the first fixed
// frame shows them. The hits are the machine's five breaks of the cue sheet; which thrown piece flies on which, by where it leaves the floor, is the body's (wreck-body.ts):
// on the first hit by the machine's first place, on the second along the furrow it has torn open, or on one of the last four at the far end. Nothing flies between the hits.
export const BURST_HITS = ['52.1', '52.4', '53.1', '53.2', '54.1'] as const
// The three rows of lifted slabs by the furrow (the ledger's row 21): the first by the button's seat on the first break, the second (its middle at x 1217, 0.42 of the
// machine's way) on the second break, where the machine strikes the far end and the furrow behind it heaves, the third on the hull's burst. Each on a beat of the five
// (in an earlier table the second stood on the half beat 52.2+, as the machine was carried past it).
export const HEAP_HITS = ['52.1', '52.4', '54.1'] as const

// The floor's clock: a place in the track and the old film's frame shown there; straight between two rows, held before the first and after the last.
// Old frames, for the reader: pit rows 7984 to 8050; the swept beam's channel 8088 to 8184; the slam 8238; the power-up's blast 8747; the left pit row and the far left gun's hole 8873 to 8875;
// ten rocket craters 9018 to 9063, two gun holes 9068 and 9073, a crater 9078; the near right gun's hole 9364; six large craters 9458 to 9518; the burnt bed 9558 to 9607;
// the furrow 9838 to 10046; the walk begins on 10070.
export const FLOOR_CLOCK: readonly (readonly [string, number])[] = [
  ['5.1', 7954],
  ['9.1', 7984], ['9.4+', 8050], ['10.1', 8060],
  // The swept beam, five beats, left end first. The body mirrors the old births inside the old sweep (wreck-body.ts, turnSweepRound),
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

// A CLOCK TO EACH GROUP OF THE FLOOR'S WOUNDS (wanted for any new order of the fight's rows). On the
// floor's one clock a wound can only come in the old film's order: pit rows, the channel, the slam, the left pits, the rocket craters, a gun's hole, the large craters.
// A group names wounds of the old film and carries a clock of its own, written as FLOOR_CLOCK is; the body (wreck-body.ts, wreck-groups.ts) shows the group's wounds, and
// nothing else, as the old film has them at that clock's frame. Where every group's frame is the floor's, the body is the body without groups, untouched: so a group
// whose clock is FLOOR_CLOCK changes nothing, and from the place every clock runs with the floor's again the picture is the old film's own.
// THE ERAS: the stretches of the old film in which each kind of wound is made. A wound is of the era its old frame of making lies in. Not in any era, and so always on the
// floor's own clock: the old power-up's blast (8747), the hole the old machine falls through with its burnt bed and the rubble it throws (9558 to 9607), the furrow and
// everything of the last beam (9838 on).
export const FLOOR_ERAS = [
  { name: 'pits', from: 7954, to: 8070 },
  { name: 'channel', from: 8070, to: 8230 },
  { name: 'slam', from: 8230, to: 8700 },
  { name: 'left-pits', from: 8870, to: 9010 },
  { name: 'rockets', from: 9010, to: 9300 },
  { name: 'gun', from: 9300, to: 9450 },
  { name: 'large', from: 9450, to: 9550 }
] as const
export type FloorEra = (typeof FLOOR_ERAS)[number]['name']
// `eras`: the group has every wound of these eras that no group has by its hole. `holes`: the group has the wounds of these holes of the old film's table (HOLES, by
// index): the hole, its rim, its soot, cracks, rubble, dust and smoke. `clock`: a place in the track and the old film's frame shown there, written as FLOOR_CLOCK is and
// read by groupFrameAt: a wound made on old frame B comes on the beat of the row that shows B, and a group whose clock is FLOOR_CLOCK itself is the floor.
export interface FloorGroup { name: string; eras: readonly FloorEra[]; holes: readonly number[]; clock: readonly (readonly [string, number])[] }
// AS SHIPPED: one group to each era, every one on the floor's own clock. Turned on (wreck.ts, GROUPS_ON) it changes no frame; a new order of wounds is a clock typed here.
export const FLOOR_GROUPS: readonly FloorGroup[] = FLOOR_ERAS.map((e) => ({ name: e.name, eras: [e.name], holes: [], clock: FLOOR_CLOCK }))

// A WHOLE TABLE OF THE WRECK, for one count of bars: everything of this file and of the ledger that names a place in the track. The state is read from one table and one
// clock; the table of the 55 bars (PLAN55) is this file's own constants, and wreckStateAt read without a table is read with it, to the last number.
// `bursts` are five places and `heaps` three, as the old film's last beam has five breaks and three rows of lifted slabs.
export interface WreckPlan {
  floor: readonly (readonly [string, number])[]
  ledger: readonly LedgerBreak[]
  bursts: readonly string[]
  heaps: readonly string[]
  cracks: readonly CrackSet[]
  changeOver: string
  settled: string
  border: string
}
export const PLAN55: WreckPlan = { floor: FLOOR_CLOCK, ledger: LEDGER, bursts: BURST_HITS, heaps: HEAP_HITS, cracks: CRACK_SETS, changeOver: CHANGE_OVER, settled: SETTLED, border: BORDER }

// The old film's frame a clock shows at a place in the track: straight between two rows, held before the first and after the last.
export function clockFrameAt(rows: readonly (readonly [string, number])[], seconds: number, secondsOf: SecondsOf): number {
  if (seconds <= secondsOf(rows[0]![0])) return rows[0]![1]
  for (let i = 0; i + 1 < rows.length; i++) {
    const t0 = secondsOf(rows[i]![0]), t1 = secondsOf(rows[i + 1]![0])
    if (seconds < t1) return rows[i]![1] + ((rows[i + 1]![1] - rows[i]![1]) * (seconds - t0)) / (t1 - t0)
  }
  return rows[rows.length - 1]![1]
}

// The old film's frame a group is shown at. Before its clock's first row: the floor's frame, and never past the frame before that row's (it shows no more than the floor
// does, and nothing of what its first row is to bring). Between its rows: its own clock. From its last row on: that row's frame, held until the floor's frame has come as far, and
// from there the floor's (the group runs with the floor again, and is the floor's to the last number).
export function groupFrameAt(rows: readonly (readonly [string, number])[], seconds: number, secondsOf: SecondsOf, floor: number): number {
  if (seconds < secondsOf(rows[0]![0])) return Math.min(floor, rows[0]![1] - 1)
  if (seconds >= secondsOf(rows[rows.length - 1]![0])) return Math.max(floor, rows[rows.length - 1]![1])
  return clockFrameAt(rows, seconds, secondsOf)
}

export function floorFrameAt(seconds: number, secondsOf: SecondsOf): number {
  const rows = FLOOR_CLOCK
  if (seconds <= secondsOf(rows[0]![0])) return rows[0]![1]
  for (let i = 0; i + 1 < rows.length; i++) {
    const t0 = secondsOf(rows[i]![0]), t1 = secondsOf(rows[i + 1]![0])
    if (seconds < t1) return rows[i]![1] + ((rows[i + 1]![1] - rows[i]![1]) * (seconds - t0)) / (t1 - t0)
  }
  return rows[rows.length - 1]![1]
}

// `groups`: the groups of the floor's wounds with a clock of their own. Left out: none, and the state is the state as it was before there were groups.
// `plan`: the table the state is read from. Left out: the table of the 55 bars.
export function wreckStateAt(seconds: number, secondsOf: SecondsOf, groups?: readonly FloorGroup[] | null, plan: WreckPlan = PLAN55): WreckState {
  const settled = seconds >= secondsOf(plan.settled), changed = seconds >= secondsOf(plan.changeOver)
  const since = (at: string): number | null => { const t = secondsOf(at); return seconds >= t ? seconds - t : null }
  const pillars: Age[] = [], panes: PaneAge[] = []
  for (const b of plan.ledger) {
    if (b.thing === 'pillar') pillars[b.index] = settled ? 'old' : since(b.at)
    if (b.thing === 'pane') panes[b.index] = changed ? { first: 'old', again: null } : { first: since(b.at), again: b.again ? since(b.again) : null }
  }
  const state: WreckState = { floor: clockFrameAt(plan.floor, seconds, secondsOf), pillars, panes, bursts: plan.bursts.map(since), heaps: plan.heaps.map(since), toBorder: secondsOf(plan.border) - seconds, cracks: plan.cracks.map((c) => cracksAt(c, seconds, secondsOf)) }
  // A clock that is the floor's own table gives the floor's own number, to the last bit; from the first fixed frame on every group is the old wreck as the floor has it.
  if (groups && groups.length) state.floors = groups.map((g) => (g.clock === plan.floor || state.toBorder <= 0 ? state.floor : groupFrameAt(g.clock, seconds, secondsOf, state.floor)))
  return state
}
// Whether a state shows any group of wounds at another frame than the floor's.
export const floorsApart = (s: WreckState): boolean => !!s.floors && s.floors.some((f) => f !== s.floor)

// For a test and for the reader: a group's clock runs forward in the track and in the old film, and shows nothing of the last beam (9837 is the old film's last frame
// before it, as FLOOR_CLOCK's row before 52.1 has it): the floor's clock comes to that frame before the last beam, so from there every group runs with the floor, and the
// last beam, the settling and the walk are the floor's alone. A clock that runs past the old machine's fall (9558 to 9607) before the floor does takes, on its own
// wounds, what the old fall does to them there: the burnt bed's cooling within its reach of the middle hole, and the rubble the fall throws.
export const GROUPS_END = 9837
export const groupClockOrdered = (g: FloorGroup): boolean => g.clock === FLOOR_CLOCK || (g.clock.length > 0 && g.clock.every((r, i) => r[1] <= GROUPS_END && (i === 0 || (eighthOf(r[0]) > eighthOf(g.clock[i - 1]![0]) && r[1] >= g.clock[i - 1]![1]))))

// For a test and for the reader: the rows of the floor's clock in the order of the track.
export const floorClockOrdered = (): boolean => FLOOR_CLOCK.every((r, i) => i === 0 || (eighthOf(r[0]) > eighthOf(FLOOR_CLOCK[i - 1]![0]) && r[1] >= FLOOR_CLOCK[i - 1]![1]))

// The state as plain numbers, for the draw list (a shape's `v`), and back. -1: it stands, or not yet. -2: as the old wreck has it.
// In order: the floor's frame; the count of pillars and each pillar; the count of panes and two numbers for each pane; the five bursts; the three heaps; the seconds to the border; the reach and the glow of each set of cracks.
// Then, only when the state has groups: their count and each group's frame. A state without groups packs to the numbers it always packed to.
const num = (a: Age): number => (a === null ? -1 : a === 'old' ? -2 : a)
const age = (n: number | undefined): Age => (n === undefined || n === -1 ? null : n === -2 ? 'old' : n)
const secs = (n: number | undefined): number | null => (n === undefined || n < 0 ? null : n)
// `cracks`: how many sets of cracks the state's table has. Left out: the table of the 55 bars.
export function packState(s: WreckState, cracks: number = CRACK_SETS.length): number[] {
  return [s.floor, s.pillars.length, ...s.pillars.map(num), s.panes.length, ...s.panes.flatMap((p) => [num(p.first), num(p.again)]), ...BURST_HITS.map((_, i) => num(s.bursts[i] ?? null)), ...HEAP_HITS.map((_, i) => num(s.heaps[i] ?? null)), s.toBorder, ...Array.from({ length: cracks }, (_, i) => [s.cracks[i]?.reach ?? 0, s.cracks[i]?.glow ?? 0]).flat(), ...(s.floors ? [s.floors.length, ...s.floors] : [])]
}
export function unpackState(v: readonly number[], cracks: number = CRACK_SETS.length): WreckState {
  const count = v[1] ?? 0, glass = v[2 + count] ?? 0, from = 3 + count, after = from + glass * 2
  const panes: PaneAge[] = []
  for (let i = 0; i < glass; i++) { const again = age(v[from + i * 2 + 1]); panes.push({ first: age(v[from + i * 2]), again: typeof again === 'number' ? again : null }) }
  const more = after + BURST_HITS.length + HEAP_HITS.length + 1 + cracks * 2, groups = v[more]
  const floors = groups !== undefined && groups > 0 ? { floors: Array.from({ length: groups }, (_, i) => v[more + 1 + i] ?? v[0] ?? 0) } : {}
  return { ...floors, floor: v[0] ?? 0, pillars: v.slice(2, 2 + count).map(age), panes, bursts: BURST_HITS.map((_, i) => secs(v[after + i])), heaps: HEAP_HITS.map((_, i) => secs(v[after + BURST_HITS.length + i])), toBorder: v[after + BURST_HITS.length + HEAP_HITS.length] ?? 0, cracks: Array.from({ length: cracks }, (_, i) => ({ reach: v[after + BURST_HITS.length + HEAP_HITS.length + 1 + i * 2] ?? 0, glow: v[after + BURST_HITS.length + HEAP_HITS.length + 2 + i * 2] ?? 0 })) }
}
