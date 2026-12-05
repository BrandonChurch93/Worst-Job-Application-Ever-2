// THE WRECK ON THE COUNT OF 53 BARS (plan53): the wreck's one function for the new bars. A thin cell of a new sequence does nothing but call it.
// It is handed that count's clock and imports nothing from the clock's folder. It is a part of its own (PART53): nothing of the film of the 55 bars reads this file,
// and with no cell that calls it nothing of it is made or drawn. The table is wreck-plan53.ts; the state, the body and the groups are the ones the 55 bars use,
// called, not changed. The four kinds of change under the last beam (the lens's sight, the rubble kept low, the cap's way, the thinned dust) are not in it.
import * as THREE from 'three'
import { makeKit } from '../../../arena/props'
import { PAGE } from '../../../arena/layout'
import { HOLES, fps as OLD_FPS } from '../../../arena/wounds/plan'
import { config } from '../../../config'
import type { PartMaker } from '../../../real/types'
import type { Shape } from '../../../stage/types'
import { MACHINE_CARRY, wreckRoom } from './wreck'
import { makeWreckBody, type WreckBody, type WreckMake } from './wreck-body'
import type { CrackSet } from './wreck-cracks'
import { groupOf, type GroupOf } from './wreck-groups'
import { clockFrameAt, packState, unpackState, wreckStateAt, type FloorGroup, type WreckPlan, type WreckState } from './wreck-layer'
import { BORDER53, BURST_HITS53, CHANGE_OVER53, CHASE53, CHASE_LATE53, CRACKS53, DUSK_HIT53, FAR_HITS53, FLOOR53, GRIND_HITS53, GROUPS53, HEAP_HITS53, LEDGER53, MOMENTS53, PIN_AT_SLAM53, SETTLED53, THIRD_AT_BURST53, TOPS53, TOP_KNOCKED53, type GroupSpec53, type Moment53 } from './wreck-plan53'

export const PART53 = 'fight-wreck-53'
// How much wider than a hole's radius the round is that the light that dies keeps off.
export const KEEP_OFF53 = 8 / 7

// The clock of the 53 bars, as it is handed in: the scene's frames in a second, and the scene's frame (not rounded) of a place written as the cue sheet writes it.
export interface Clock53 { fps: number; exact(at: string): number }
// The moments handed in with it, each as a frame of the scene. Left out, or null: the place wreck-plan53.ts falls back on.
export type Moments53 = Partial<Record<Moment53, number | null>>
// What is switched, each off unless asked for; with all of it off the wreck is as it is without this argument, to the last number.
// smoke 'runs': the smoke over the big holes rises at the old film's own rate through the whole fight, the same in every group (wreck-body.ts, WreckMake.smoke).
// With it the dust blows away at the old film's own rate too: where a group rests its dust dies, where a group waits it has none, and none comes back when the
// floor takes a group over (wreck-body.ts, WreckPose.dust).
// dust 'falls' (only with smoke 'runs'): the dust the old stands throw (where a pillar breaks, where its top lands, where a pane breaks, where its rest bursts)
// rises on that thing's own break of this table and nowhere else; without it each such puff rises when the group its old frame falls to is made (wreck-body.ts,
// WreckMake.standDust). With it none of the dust of a pane's jagged rest comes before the border, unless the next is asked for too.
// glassDust 'bursts' (only with dust 'falls'): the dust of each pane's rest rises on CHANGE_OVER53, where the rest bursts under the white. A pane whose row names a
// second break of its own breaks the second time on that place instead; the dust of its rest is not moved with it and still rises on CHANGE_OVER53.
// pin 'slam' (alone, it wants no other): the light that dies under the slam, the set `pin`, starts from PIN_AT_SLAM53 in place of the table's own start. Only
// where its lines lie changes: the frames it is lit on and how bright it is are the table's, so the shape carries the same numbers.
// grind 'spreads' (alone): the light of the first slam, the set `slam-one`, leaps on GRIND_HITS53 in place of the table's one hit. Only that set's two numbers
// change, and only from its first leap to the place it dies; where its lines lie is the table's.
// third 'burst' (alone): the light of the third rocket, the set `rocket-three`, starts from THIRD_AT_BURST53 in place of the table's own start. Only where its
// lines lie changes, as with pin 'slam'.
// top 'knocked' (alone): a top named in TOP_KNOCKED53 is knocked off its stump on its hit and is seen falling from the first frame after it; it touches the
// floor and lies still on the same frames as without the switch, and the dust of its landing is not moved.
// chase 'walks' (alone): the rocket barrage of bar 31 opens five of its thirteen old places in another order (CHASE53); the places, the other eight and where
// every one of them rests are the table's. Two more groups ride at the end of the list, so the shape is longer by their numbers.
// shade 'room' (alone): the fallen tops of the pillars keep only the share of their colour and of their mirror's strength that the room in the scene leaves on
// its standing metal as last posed (wreck.ts, WreckRoom.lit); with no room, or a room that hands none, all of it. No number of the shape is changed by it.
export interface Switches53 { smoke?: 'old' | 'runs'; dust?: 'old' | 'falls'; glassDust?: 'old' | 'bursts'; pin?: 'old' | 'slam'; grind?: 'old' | 'spreads'; third?: 'old' | 'burst'; top?: 'old' | 'knocked'; chase?: 'old' | 'walks'; shade?: 'old' | 'room' }
// Old frames longer than any puff of dust lives (it lives 96): the age handed to the dust of a group that waits for its place.
export const DUST_GONE53 = 1e6
// The least step past a resting frame that the drawing's numbers keep apart from it: dust born on that frame is spent, dust born after it is not.
export const DUST_NEXT53 = 1 / 512

const PLACE = /^(@[a-z]+|\d+\.[1-4]\+?)(?:~(-?\d+))?$/
// A place of the table cut into its bar and beat (or its moment) and its frames after it.
export function placeOf(at: string): { base: string; after: number } {
  const m = PLACE.exec(at)
  if (!m) throw new Error(`wreck53: not a place of the table: ${at}`)
  return { base: m[1]!, after: m[2] ? Number(m[2]) : 0 }
}

// The rows of a group's clock (wreck-layer.ts, FloorGroup.clock) from its short form: made on `at`, the old film's order run in `over` frames, then the old film's
// own rate as far as `rest`. `rate`: old frames in a frame of the scene.
export function clockOf(g: GroupSpec53, rate: number): [string, number][] {
  const { base, after } = placeOf(g.at), on = (n: number): string => `${base}~${after + n}`
  if (g.to < g.from || (g.to > g.from && g.over < 1) || (g.rest !== null && g.rest < g.to)) throw new Error(`wreck53: the clock of group ${g.name} does not run forward`)
  const rows: [string, number][] = [[on(0), g.from]]
  if (g.to > g.from) rows.push([on(g.over), g.to])
  if (g.rest !== null && g.rest > g.to) rows.push([on(g.over + Math.ceil((g.rest - g.to) / rate)), g.rest])
  return rows
}

export interface Wreck53 {
  part: typeof PART53
  parts: Record<string, PartMaker>
  // The wreck of the scene's frame `n` as one shape (what a thin cell pushes). `scene`: the frame the picture is of where `n` is a frame that can stand still
  // while the picture's goes on; left out, it is `n`. It is the shape's last number, and tells the body a frame's first pose (a whole number) from the
  // moments the open shutter draws (WreckPose.frame).
  shape(n: number, scene?: number): Shape
  // For the room, the reader and the test.
  stateOn(n: number): WreckState
  frameOf(at: string): number
  plan: WreckPlan
  // The sets of cracks of light as they are made: the table's, each with the rounds of the open holes it keeps off.
  cracks: readonly CrackSet[]
  groups: readonly FloorGroup[]
}

// The floor lies at rest under the wreck until the wreck is settled, unless a room is in the scene (wreck.ts, wreckRoomIs): then the wreck rides the room's nine slabs.
const AT_REST: readonly THREE.Matrix4[] = Array.from({ length: 9 }, () => new THREE.Matrix4())

export function wreck53(clock: Clock53, moments: Moments53 = {}, switches: Switches53 = {}): Wreck53 {
  if (!(clock.fps > 0)) throw new Error('wreck53: the clock handed in has no rate')
  const memo = new Map<string, number>()
  // The scene's frame of a place of the table: frames come from the clock handed in, and from nowhere else.
  const frameOf = (at: string): number => {
    let f = memo.get(at)
    if (f === undefined) {
      const { base, after } = placeOf(at)
      if (base[0] === '@') {
        const name = base.slice(1) as Moment53
        if (!(name in MOMENTS53)) throw new Error(`wreck53: no such moment: ${at}`)
        const handed = moments[name]
        f = (handed === undefined || handed === null ? frameOf(MOMENTS53[name]) : handed) + after
      } else f = clock.exact(base) + after
      if (!Number.isFinite(f)) throw new Error(`wreck53: the clock gives no frame for ${at}`)
      memo.set(at, f)
    }
    return f
  }
  const secondsOf = (at: string): number => frameOf(at) / clock.fps
  // The table's sets with the hits the switch `grind` asks for: the table itself where it is off.
  const timed: readonly CrackSet[] = switches.grind === 'spreads' ? CRACKS53.map((row) => (row.id === 'slam-one' ? { ...row, hits: GRIND_HITS53 } : row)) : CRACKS53
  const plan: WreckPlan = { floor: FLOOR53, ledger: LEDGER53, bursts: BURST_HITS53, heaps: HEAP_HITS53, cracks: timed, changeOver: CHANGE_OVER53, settled: SETTLED53, border: BORDER53 }
  // Until its place a group is shown on the frame before its clock's first: the old film must have begun by then (before its floor's first frame it has no picture).
  // The table's groups, or with the switch `chase` the barrage in its other order: the moved holes leave the group `barrage` for the two groups of CHASE53.
  const moved = CHASE53.flatMap((g) => g.holes)
  const specs: readonly GroupSpec53[] = switches.chase === 'walks'
    ? [...GROUPS53.map((g) => (g.name === 'barrage' ? { ...g, holes: g.holes.filter((h) => !moved.includes(h)) } : g.name === 'barrage-late' ? { ...g, at: CHASE_LATE53 } : g)), ...CHASE53]
    : GROUPS53
  for (const g of specs) if (g.from - 1 < FLOOR53[0]![1]) throw new Error(`wreck53: the clock of group ${g.name} begins before the old film's floor does`)
  const rate = OLD_FPS / clock.fps
  // A group with `until`: its last row stands on that place, with the old frame its wounds have come to there at the old film's own rate.
  const rowsOf = (g: GroupSpec53): [string, number][] => {
    if (g.until === undefined) return clockOf(g, rate)
    if (g.rest !== null) throw new Error(`wreck53: group ${g.name} has a rest and a place it plays until`)
    const rows = clockOf(g, rate), last = frameOf(`${placeOf(g.at).base}~${placeOf(g.at).after + g.over}`), end = frameOf(g.until)
    if (!(end > last)) throw new Error(`wreck53: group ${g.name} plays until a place before it is made`)
    rows.push([g.until, g.to + (end - last) * rate])
    return rows
  }
  const groups: readonly FloorGroup[] = specs.map((g) => ({ name: g.name, eras: g.eras, holes: g.holes, clock: rowsOf(g) }))
  const apart: GroupOf[] = groups.map((g, at) => ({ name: g.name, eras: g.eras, holes: g.holes, at }))
  const stateOn = (n: number): WreckState => wreckStateAt(n / clock.fps, secondsOf, groups, plan)
  const floorOn = (at: string): number => clockFrameAt(FLOOR53, secondsOf(at), secondsOf)
  // THE LIGHT THAT DIES KEEPS OFF THE OPEN HOLES: each set of cracks is laid clear of every old hole that is open, by its own group's clock, on the last frame the
  // set is lit; a round of the hole's radius and a seventh more (its outline is not a circle). The channel is not counted: no set of the table reaches it.
  const cracks: readonly CrackSet[] = timed.map((row) => {
    const c: CrackSet = switches.pin === 'slam' && row.id === 'pin' ? { ...row, at: PIN_AT_SLAM53 } : switches.third === 'burst' && row.id === 'rocket-three' ? { ...row, at: THIRD_AT_BURST53 } : row
    const s = stateOn(Math.ceil(frameOf(c.dies)) - 1)
    const keepOff = HOLES.flatMap((o): [number, number, number][] => {
      const g = groupOf(apart, o.born, o.x, o.y)
      return (g < 0 ? s.floor : s.floors![g]!) >= o.born ? [[o.x + PAGE.w / 2, PAGE.h / 2 - o.y, o.r * KEEP_OFF53]] : []
    })
    return { ...c, keepOff }
  })
  // The last beam, as the 55 bars make it with every kind off: the floor's frame on each of the five hits, their seconds after the first, the far end's hits, the
  // line the machine is carried along, the dust by its place, the dusk on the broken pieces.
  const make = (): WreckMake => {
    const first = secondsOf(BURST_HITS53[0])
    return {
      sweep: 'left-first', groups: apart, cracks,
      burstsAt: BURST_HITS53.map(floorOn), after: BURST_HITS53.map((at) => secondsOf(at) - first), far: FAR_HITS53.map((at) => secondsOf(at) - first), carry: MACHINE_CARRY, stone: 'side',
      cap: null, dust: { far: FAR_HITS53.map(floorOn), thin: null }, dusk: { from: floorOn(DUSK_HIT53) }, sight: null, low: null,
      // (The tops that are down sooner: the table's frames of the scene, as seconds.)
      tops: LEDGER53.reduce<(number | null)[]>((list, b) => { if (b.thing === 'pillar') list[b.index] = TOPS53[b.index] === undefined ? null : TOPS53[b.index]! / clock.fps; return list }, []),
      ...(switches.top === 'knocked' ? { knocked: LEDGER53.reduce<({ slide: number; push: number } | null)[]>((list, b) => { if (b.thing === 'pillar') { const k = TOP_KNOCKED53[b.index]; list[b.index] = k === undefined ? null : { slide: k.slide / clock.fps, push: k.push } } return list }, []) } : {}),
      ...(runs ? { smoke: 'runs' as const } : {}),
      ...(falls ? { standDust: standDust() } : {})
    }
  }
  const settled = frameOf(SETTLED53)
  // The smoke's running frame on the scene's frame `n`: the old film's frame of the border, counted back from the border at the old film's own rate. From the
  // border on there is none (-1): there the floor's own clock stands on that frame, and the smoke is the old film's.
  const runs = switches.smoke === 'runs', border = frameOf(BORDER53), last = FLOOR53[FLOOR53.length - 1]![1]
  const runOn = (n: number): number => (n >= border ? -1 : last - (border - n) * rate)
  // The dust of the stands on its own breaks: the running frame of each pillar's hit and of each pane's, as the ledger has them; a pane's rest on the change-over
  // where that is asked for, and else not at all.
  const falls = switches.dust === 'falls', bursts = switches.glassDust === 'bursts'
  if (falls && !runs) throw new Error('wreck53: the dust on its own falls wants the smoke on the running frame')
  if (bursts && !falls) throw new Error('wreck53: the dust of a pane\'s rest wants the dust on its own falls')
  const standDust = (): NonNullable<WreckMake['standDust']> => {
    const pillars: (number | null)[] = [], panes: { first: number | null; again: number | null | 'none' }[] = []
    for (const b of LEDGER53) {
      if (b.thing === 'pillar') pillars[b.index] = runOn(frameOf(b.at))
      if (b.thing === 'pane') panes[b.index] = { first: runOn(frameOf(b.at)), again: bursts ? runOn(frameOf(CHANGE_OVER53)) : 'none' }
    }
    for (let i = 0; i < pillars.length; i++) pillars[i] ??= null
    for (let i = 0; i < panes.length; i++) panes[i] ??= { first: null, again: null }
    return { pillars, panes }
  }
  // The dust with it, for the body and then each group (wreck-body.ts, WreckPose.dust), a plain reading of the clocks on the scene's frame `n`:
  //   a group that waits for its place shows none of its dust (the old film's dust of the frames before its first is not of its making here);
  //   a group that rests on its last frame has dust that goes on blowing away at the old film's own rate, by the frames it has rested;
  //   a group the floor has taken over shows no dust born before the old frame it was handed over on (one that rested: none born on its resting frame either,
  //   and all that is born after it); and the body, once it draws every group, the same, by the last of them.
  // From the border on: none of it, the dust is the old film's.
  const dustOn = (n: number): { aged: number[]; spent: number[] } => {
    const aged = [0], spent = [-1]
    if (n >= border) { groups.forEach(() => { aged.push(0); spent.push(-1) }); return { aged, spent } }
    const t = n / clock.fps, floor = clockFrameAt(FLOOR53, t, secondsOf)
    let every = true, most = -1
    for (const g of groups) {
      const rows = g.clock, lastRow = rows[rows.length - 1]!, t0 = secondsOf(rows[0]![0]), t1 = secondsOf(lastRow[0])
      if (t < t0) { aged.push(DUST_GONE53); spent.push(-1); if (floor > rows[0]![1] - 1) every = false; continue }
      if (t >= t1 && floor >= lastRow[1]) { const came = clockFrameAt(FLOOR53, t1, secondsOf), handed = came < lastRow[1] ? lastRow[1] + DUST_NEXT53 : came; aged.push(0); spent.push(handed); most = Math.max(most, handed); continue }
      every = false
      aged.push(t >= t1 ? (t - t1) * OLD_FPS : 0)
      spent.push(-1)
    }
    if (every) spent[0] = most
    return { aged, spent }
  }
  const maker: PartMaker = {
    key: (s) => (s.kind === 'anchor' ? PART53 : ''),
    make(): THREE.Object3D {
      const root = new THREE.Group()
      root.name = PART53
      root.userData.wreck = makeWreckBody(config.seed, wreckRoom()?.kit ?? makeKit(), root, make())
      return root
    },
    pose(o, s): void {
      const body = o.userData.wreck as WreckBody, v = s.v
      if (!v || v.length < 3) { o.visible = false; return }
      o.visible = true
      const run = runs ? v[1]! : -1
      // (The last number of the shape is the frame it is of; before it the dust's numbers: one for the body and one for each group, twice.)
      const end = v.length - 1, many = groups.length + 1, tail = runs ? end - 2 * many : end
      const dust = runs ? { aged: v.slice(tail, tail + many), spent: v.slice(tail + many, end) } : null
      body.pose(unpackState(v.slice(runs ? 2 : 1, tail), CRACKS53.length), { slabs: wreckRoom()?.slabs ?? (v[0] ? null : AT_REST), faded: wreckRoom()?.faded ?? null, run: run < 0 ? null : run, dust, frame: v[end]!, ...(switches.shade === 'room' ? { lit: wreckRoom()?.lit ?? 1 } : {}) })
    },
    drop(o): void { (o.userData.wreck as WreckBody | undefined)?.dispose() }
  }
  return {
    part: PART53,
    parts: { [PART53]: maker },
    shape: (n, scene = n) => ({ id: PART53, part: PART53, kind: 'anchor', x: 0, y: 0, w: 1920, h: 1080, z0: 0, z1: 0, tone: 'dark', v: [n >= settled ? 1 : 0, ...(runs ? [runOn(n)] : []), ...packState(stateOn(n), CRACKS53.length), ...(runs ? [...dustOn(n).aged, ...dustOn(n).spent] : []), scene] }),
    stateOn, frameOf, plan, groups, cracks
  }
}
