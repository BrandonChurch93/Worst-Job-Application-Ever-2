// The wreck's body for the fight scene: the old wreck, called through its own makers and driven from a state the wreck layer gives (wreck-layer.ts). No old file is edited.
// The floor's wounds are the old film's wounds object, posed at the old frame the state names (set just before its pose, set back after it). The pillars' stumps and fallen tops and
// the panes' glass are the same old bodies, each posed by its own age since its beat of the ledger; where the state says 'old' they are left as the old pose has them, so that at the
// border the picture is the old code's own at the first fixed frame.
// Posed AFTER the room each frame (room.ts): it hangs under the room's group, wears the room's kit and may ride the room's nine slab matrices.
import * as THREE from 'three'
import { makeFilmWounds } from '../../../arena/wounds'
import { STUMP_FADE, makeStands, type Stands } from '../../../arena/wounds/stands'
import { CUT, halfAt, landed, paneCuts, pillarCuts, type PaneCut, type PillarCut } from '../../../arena/wounds/cuts'
import { fps } from '../../../arena/wounds/plan'
import { now } from '../../../arena/wounds/stuff'
import { PAGE, PANES, PILLARS, SLABS } from '../../../arena/layout'
import type { Kit } from '../../../arena/props'
import { BREAKS, CUE, cueEnd, filmFrameNow, setFilmFrame } from '../../../boss/film/cues'
import type { BossView } from '../../../boss/view'
import { floorsApart, type Age, type WreckState } from './wreck-layer'
import { makeGroupBodies, type GroupBodies, type GroupOf } from './wreck-groups'
import { CRACK_SETS, makeCracks, type CrackSet, type Cracks } from './wreck-cracks'

export interface WreckPose {
  // How far a low lens stands things upright (0 to 1), and how far the lens has faded each pillar out of its way (by the pillar's id): as the room is posed.
  upright?: number
  faded?: Readonly<Record<string, number>> | null
  // The room's nine slab matrices as last posed (the order of SLABS). Left out: the old film's own slab table at the floor's frame.
  slabs?: readonly THREE.Matrix4[] | null
  // The smoke's running frame (WreckMake.smoke 'runs'): a frame of the old film that goes on at the old film's own rate while the floor's is slowed or a group's
  // rests. Left out, or null: the smoke of each body runs on that body's own frame, as the old film has it.
  run?: number | null
  // The scene's frame this pose is of, as the cell hands it: a whole number on the pose that sets a frame, a fraction on each moment the open shutter draws.
  // Handed in: on the first pose of each frame the body throws away the balls the drawing library keeps round its pieces (see the pose), so a frame drawn in a
  // run is sorted as the same frame is on a page made new for it. Left out, or null: nothing is thrown away.
  frame?: number | null
  // The dust under the same switch, for the body first and then each group in its order. aged: the old frames a body's dust has aged beyond that body's own frame
  // (a group resting on a frame: as long as it has rested; a group waiting for its place: longer than any dust lives). spent: the old frame before which a body's
  // dust was born that is drawn no more, -1 for none (what a group had before the floor took it over has blown away while it stood). Left out, null, or no running frame:
  // the dust of each body is the old film's on that body's own frame.
  dust?: { aged: readonly number[]; spent: readonly number[] } | null
  // The room's shade on the fallen tops of the pillars: the share (0 to 1) of their own colour and of their mirror's strength they keep on this pose, counted
  // from what they are made with and never from the pose before. Left out, null or 1: they are as they are made; so they are from the walk's first frame on,
  // whatever is handed in. (A stump's sides need none of it: the old
  // stands give them the standing metal's colour and mirror on every pose, so they wear whatever the room has laid on that metal.)
  lit?: number | null
}
export interface WreckBody {
  object: THREE.Group
  pose(state: WreckState, how?: WreckPose): void
  dispose(): void
  // The groups of wounds on clocks of their own (null when the body is made without `groups`).
  groups: GroupBodies | null
  // For the reader and the test: what rides a clock of its own under the last beam (none when the body is made without `burstsAt`).
  rides: readonly { heap: boolean; index: number; lo: number; rest: number; pieces: readonly { mesh: THREE.InstancedMesh; at: number }[] }[]
  // Each thrown piece of the last beam, on a clock of its own: `after`, seconds after the first hit at which it leaves the floor; `x`, `y`, where (page pixels); `born`, the old
  // frame it is first seen on; `rest`, the old frame by which all of its old burst lies; `long`, the frames its flight takes.
  fliers: readonly { mesh: THREE.InstancedMesh; at: number; after: number; x: number; y: number; born: number; rest: number; long: number }[]
  // The pieces the lens of the kill is kept clear of (see WreckMake.sight): the mesh, the place in it, and the seconds after the first hit between which nothing of it is drawn.
  hidden: readonly { mesh: THREE.InstancedMesh; at: number; from: number; until: number; reach: number; x: number; y: number; up: number }[]
  // The pieces kept low by the hull (see WreckMake.low): the mesh, the place in it, how far it is sunk (pixels), and the seconds after the first hit between which it is.
  lowered: readonly { mesh: THREE.InstancedMesh; at: number; drop: number; down: readonly [number, number, number]; from: number; until: number; x: number; y: number; top: number }[]
  // The cracks of light in the floor (CRACK_SETS): hung in the old wounds' own space, so they lean as the floor leans.
  cracks: readonly Cracks[]
  // The puffs of dust of the old stands that rise on their own thing's break (see WreckMake.standDust; none when the body is made without it): whose each is, the
  // running frame it is born on (null: it never comes while a running frame is handed in), and its place as the old film has it (from the page's middle, y up).
  standDust: readonly { thing: 'pillar' | 'pane'; index: number; born: number | null; x: number; y: number; z: number }[]
}

// What one pane is made of in a set of stands, in the order stands.ts places it: two groups of standing shards, two meshes of lying shards, three of the burst.
const PANE_PARTS = 7
// Seconds after a pane's break by which all its glass lies (the old flights last 0.5 and 0.6 s).
const PANE_SETTLED = 2

// The old stands (makeStands) put into nine groups of our own, with the things of each pillar and each pane found again by the order they were placed in.
function standsIn(kit: Kit): { stands: Stands; groups: THREE.Group[]; bodies: { c: PillarCut; stump: THREE.Object3D; half: THREE.Object3D }[]; sheets: { g: PaneCut; parts: THREE.Object3D[] }[] } {
  const stands = makeStands(kit)
  const groups = SLABS.map(() => { const g = new THREE.Group(); g.matrixAutoUpdate = false; return g })
  stands.place(groups)
  return { stands, groups, ...found(stands.cuts, groups.map((g) => g.children)) }
}
function found(cuts: readonly PillarCut[], lists: readonly (readonly THREE.Object3D[])[]): { bodies: { c: PillarCut; stump: THREE.Object3D; half: THREE.Object3D }[]; sheets: { g: PaneCut; parts: THREE.Object3D[] }[] } {
  const glass = paneCuts()
  const bodies: { c: PillarCut; stump: THREE.Object3D; half: THREE.Object3D }[] = [], sheets: { g: PaneCut; parts: THREE.Object3D[] }[] = []
  lists.forEach((all, slab) => {
    const mine = cuts.filter((c) => c.slab === slab), panes = glass.filter((g) => g.slab === slab)
    // The stands are the last things placed on a slab's group: each pillar's stump and half first, then each pane's seven parts.
    const list = all.slice(all.length - mine.length * 2 - panes.length * PANE_PARTS)
    if (list.length !== mine.length * 2 + panes.length * PANE_PARTS) throw new Error('wreck body: the old stands are not placed as read')
    mine.forEach((c, i) => {
      const stump = list[i * 2]!, half = list[i * 2 + 1]!
      if (Math.abs(stump.position.x - c.x) > 1e-6 || Math.abs(stump.position.y - c.y) > 1e-6 || stump.children.length !== 2 || half.children.length !== 3) throw new Error('wreck body: a stump is not where the old stands place it')
      bodies.push({ c, stump, half })
    })
    panes.forEach((g, i) => sheets.push({ g, parts: list.slice(mine.length * 2 + i * PANE_PARTS, mine.length * 2 + (i + 1) * PANE_PARTS) }))
  })
  return { bodies, sheets }
}

// The swept beam of bar 13 runs LEFT end first in the new fight; the old one ran right end first, and the old body wrote the frame each mark is
// born on into its shapes (the first number of `aLife`). Here those births are mirrored within the old sweep, in this body's own shapes only: no old file and no shared list is touched.
// What it does NOT turn round: the small stones beside the channel, which the old pose throws by its own list (they keep the old order; named as a stand-in).
// SMOKE: the old smoke of the channel is born up to this many frames after its mark; it is mirrored with it.
const SMOKE = 6
export function turnSweepRound(root: THREE.Object3D): number {
  const lo = CUE.SWEEP, hi = cueEnd('SWEEP'), seen = new Set<unknown>()
  let turned = 0
  root.traverse((o) => {
    const a = (o as THREE.Mesh).geometry?.getAttribute?.('aLife') as THREE.BufferAttribute | undefined
    if (!a || a.itemSize !== 4 || seen.has(a)) return
    seen.add(a)
    for (let i = 0; i < a.count; i++) { const b = a.getX(i); if (b >= lo && b <= hi + SMOKE) { a.setX(i, lo + hi - b); turned++ } }
    a.needsUpdate = true
  })
  return turned
}

// THE LAST BEAM: THE BURSTS AND THE HEAPS ON THEIR OWN CLOCKS (what and why: wreck-layer.ts, BURST_HITS).
// The old body draws each loose piece and each lifted slab as one place in a mesh of many, and writes that place anew at every pose from the film's frame alone. So a thing can be
// shown at another frame than the floor's without touching the old body: the old pose is called once more at the thing's own frame, its places are read out, and after the floor's
// pose they are written back over what the floor's frame put there. Which places belong to a burst or a heap is found from the old pose itself, once, when the body is made:
// the old frames from the first old break to the last before the walk are posed one by one, and a place that is empty before the first break belongs to the old break on or after
// which it is first filled. So everything the old film throws or lifts from its first break on has a clock: nothing of it flies at the floor's slowed rate.
// FLIGHT: old frames after its first frame by which a thrown piece lies (the old flights last 0.95 s at most). RISE: by which a lifted slab stands (0.09 s up, 0.2 s of hop).
const FLIGHT = 60, RISE = 18
// THE PIECES THE FIRST FIXED FRAME HAS IN THE AIR. A few of the last pieces the old film throws are still flying on the old walk's first frame, some of them in its lens. Landed
// early they would leap back into the air on the border; held where the border has them they would hang over the floor for two bars. So these few fly on a clock counted back
// from the border, at the film's own rate: each leaves the floor as many frames before the border as the old film throws it before the walk (inside the last three beats, where
// the button drops flat and he comes down at his stand) and is on the border exactly where the first fixed frame has it. They are index -1 of the rides.
const EMPTY = new THREE.Matrix4().makeScale(0, 0, 0)
interface Ride {
  // Whose clock: a burst (by the index of BURST_HITS) or a heap (of HEAP_HITS).
  heap: boolean
  index: number
  // The old frame it begins on, and the old frame it is shown at once all of it lies.
  lo: number
  rest: number
  parts: { mesh: THREE.InstancedMesh; at: number[]; lies: Float32Array; now: Float32Array }[]
}
// A THROWN PIECE FLIES WHEN THE MACHINE IS THERE. The old film throws its five sprays off the whole length of the furrow; in the scene the blast carries the machine along it from
// the first hit to the second and breaks it four times more at the far end. So each thrown piece has a clock of its own, by where it leaves the floor.
// FIVE BREAKS, EACH ON ITS BEAT, STILLNESS BETWEEN (52.1, 52.4, 53.1, 53.2 and 54.1: each break is felt alone
// because the wreck is still between them; when plates flew all through the two bars, three of the five were lost). So no piece flies between the hits any more: left of CARRIED a piece
// flies on the first hit if it lies within the first NEAR of the machine's way from `carry.from` to `carry.to` (the blast's own round), and on the second hit, where the machine
// strikes the far end, if it lies further along the furrow the machine has by then torn open; from CARRIED on it flies on one of the machine's breaks at the far end, each old
// spray on its own (`far`, in the old order), no more than LATE frames after the hit. The flight itself is the old film's, frame for frame, read once when the body is made;
// where it comes to lie is the old film's place.
const CARRIED = 1600, NEAR = 0.25, LATE = 3
// The old film's dusk falls in this many frames from its power-up (arena/roomlight.ts, the keys of ROOM: POWERUP to POWERUP + 20); from there its light is the dusk's.
export const DUSK_FALLS = 20
interface Flier { mesh: THREE.InstancedMesh; at: number; after: number; x: number; y: number; born: number; rest: number; long: number; path: Float32Array; lies: Float32Array; held: boolean }
const filled = (a: ArrayLike<number>, i: number): boolean => { for (const k of [0, 1, 2, 4, 5, 6, 8, 9, 10]) if (a[i * 16 + k] !== 0) return true; return false }

export interface WreckMake {
  sweep?: 'old' | 'left-first'
  // The groups of the floor's wounds that have a clock of their own (wreck-groups.ts): one more old body to each, drawn with that group's wounds alone at the group's own
  // frame (WreckState.floors) on every frame where some group stands apart from the floor's frame; on every other frame this body draws everything, as it always did.
  // The kinds below (the lens's sight, the rubble kept low, the thinned dust, the last beam's own clocks) are of this body's pieces alone. Left out, or empty: no group.
  groups?: readonly GroupOf[] | null
  // The sets of cracks of light the state carries, in the state's order. Left out: the sets of the 55 bars (CRACK_SETS).
  cracks?: readonly CrackSet[] | null
  // The floor's frame on each of the five hits of BURST_HITS: the dust of each old burst is born there. Left out: the bursts and the heaps stay on the floor's clock, as the old film has them.
  burstsAt?: readonly number[] | null
  // With `burstsAt`: the seconds of each of the five hits after the first, and the line the machine is carried along from the first hit to the second (page pixels).
  after?: readonly number[] | null
  // The seconds after the first hit on which the far end's pieces of each of the five old sprays fly.
  far?: readonly number[] | null
  carry?: { from: readonly [number, number]; to: readonly [number, number] } | null
  // The cap's way kept clear, for the far-end pieces of the last spray that leave the floor within `clear` pixels of `at` (page pixels), one way or the other.
  // `high`: they leave the floor on the last hit as every other piece of it does, from their old place moved by `from` (page pixels), and each flies ONE arc straight to the
  // place the old film lays it, under `fall` (pixels a frame a frame), turning as it turns in the old flight; the one the old film lays lowest on the page comes down
  // first, the n-th `lands[n]` seconds after the first hit. From there, and at the first fixed frame, each lies where the old film has it.
  // `after`: they fly `after` seconds after the first hit (and no more than LATE frames later) in place of on the last hit, on the old film's own way.
  // Left out: every piece of the last spray flies on the last hit, where and as the old film throws it.
  cap?: { at: readonly [number, number]; clear: number; after?: number | null; high?: { from: readonly [number, number]; fall: number; lands: readonly number[] } | null } | null
  // The dusk on the broken pieces of the floor. `from`: the floor's frame from which the pieces take the light the old film gives them at its power-up (CUE.POWERUP, where
  // its dusk begins to fall) and after, each frame as far past the power-up as the floor's frame is past `from`; never lighter than the old film has them on that frame. From
  // the frame the old dusk has fallen (POWERUP + DUSK_FALLS) they take the old film's light again, which is the same. Left out: the old film's light on every frame.
  dusk?: { from: number } | null
  // The lens's sight kept clear (why: wreck.ts, killSight). `lines`: one for each of those frames, with the wreck's `state` on it, the lens's `eye`, the places `to` it must see (page pixels and height)
  // and the seconds after the first hit, `from` and `until`, between which that lens holds (from the cut into it to the cut out of it). A piece of the old wreck's many
  // (thrown, lifted or lying) that is at least `least` pixels from its middle to its furthest corner and on such a frame stands between `near` and `far` of the way from the
  // eye, with its middle nearer one of the lines than its own reach and `clear` pixels (for the first `core` places of a line: and `cone` times its way from the eye besides; or, where the line gives `round`, the half width of each place seen, that share of it,
  // the middle of the lens's picture), and with its top as it stands turned no further under that line than the same width, is not drawn while that lens holds: no flight of it is changed, and before and after it is where it always was. Read once, when the
  // body is made, with no room's slabs. Left out: every piece is drawn on every frame.
  sight?: { clear: number; near: number; far: number; cone: number; least: number; lines: readonly { state: WreckState; eye: readonly [number, number, number]; to: readonly (readonly [number, number, number])[]; core: number; round?: readonly number[]; from: number; until: number }[] } | null
  // THE RUBBLE BY THE HULL KEPT LOW (why: wreck.ts, killLow). `lines`: one for each frame of the
  // stretch, with the wreck's `state` on it and the hull's place `at` (page pixels). A piece of the old wreck's many that on such a frame is at rest (where it was the frame
  // before), stands with its top more than `tall` pixels over the floor and has its middle within `wide` pixels of the hull's place is drawn sunk, straight down, by as
  // much as its top stands over `tall` at its highest, from `from` to `until` seconds after the first hit (cut to cut): it rises, turns and lies as it did, that much
  // lower, and before and after it is where it always was. Read once, when the body is made, with no room's slabs, before the lens's sight is read. Left out: every piece
  // as high as the old film has it.
  low?: { tall: number; wide: number; from: number; until: number; lines: readonly { state: WreckState; at: readonly [number, number] }[] } | null
  // The dust of each old burst by its place: with `far` (the floor's frame of each old burst's hit at the far end) a puff is born on the hit a piece leaving the floor at its
  // place would fly on. Left out: every puff of an old burst is born on that burst's own new hit, wherever it lies.
  // `thin`: the dust of the old film born on the floor's frame `from` or after it is drawn `size` times as wide and `by` times as strong (why: wreck.ts, DUST_THIN_HIT). The
  // smoke is left as it is. Left out: every puff as wide and as strong as the old film has it.
  // `split` (why: wreck.ts, DUST_PARTS):
  // beside each thinned puff, `parts` - 1 more of it, each `size` times as wide as the one before, set `apart` times the puff's own width from it (round it by the puff's
  // own number) and born `late` frames after the one before; each drifts the puff's own way. Left out: one puff where the old film has one.
  dust?: { far: readonly number[]; thin?: { from: number; by: number; size: number; split?: { parts: number; size: number; apart: number; late: number } | null } | null } | null
  // The beam's light on the thrown and lifted stone. 'old' (and left out): the old film's, pale blue-white plates. 'side': dark stone lit only on the faces that look at the
  // beam (on the joined film the old pieces were one flat pale tone, paler than the sky behind them: `side` gives a piece the floor's own darkness, darker still on
  // its broken faces, with light on the side toward the beam alone).
  stone?: 'old' | 'side'
  // The smoke over the big holes. 'old' (and left out): the old film's, each puff rising by the frame of the body that draws it; where the floor's frame is slowed
  // the smoke crawls, and where a group's frame rests it stands still. 'runs': each puff rises by the running frame handed in with the pose (WreckPose.run), the
  // same for the body and for every group, so the smoke rises at one rate everywhere and does not start again where a group is handed to the floor. How thick a
  // column is, and when it first shows, stay with the wound's own age.
  smoke?: 'old' | 'runs'
  // A pillar's top down sooner. By the pillar's index: the seconds after its break in which its top first touches the floor. The old fall (it slides off the
  // stump, tips and falls, then rocks once) is played that much faster, the same way and to the same place; the stump and its face are as they were.
  // Left out, null or no number: the old film's own time (0.92 seconds for a top cut off, 0.64 for one shot off).
  tops?: readonly (number | null | undefined)[] | null
  // A top that is knocked off its stump in place of sliding off it (only for a pillar named in `tops`). By the pillar's index. slide: the seconds after the
  // break in which it has slid the old slide's whole way off the stump (0: it stands at the slide's end on the first frame after the break). From there it
  // falls the old fall, the same way and to the same place, and touches the floor on the second `tops` names; then it rocks once at the rate `tops` gives, so
  // it lies still on the same second as without this. push: how the fall gathers its way: 1 as the old fall does from rest; below 1 it leaves with speed (the
  // share of the old fall behind it is the share of the fall's time gone, raised to `push`). The dust of its landing is where `tops` puts it.
  // Left out, null or nothing for a pillar: that top slides and falls as `tops` has it.
  knocked?: readonly ({ slide: number; push: number } | null | undefined)[] | null
  // The dust the old stands throw (arena/wounds/stands.ts): four puffs where a pillar is broken and five where its top lands, four where a pane breaks and four
  // where its jagged rest bursts. Left out: each of those puffs is a wound of the old film's frame it is born on, drawn by the group that frame falls to, on that
  // group's own frame; so it rises when its group is made, wherever the thing itself stands or lies by then.
  // Given: each rises on its own thing's break, in this body alone, and no group draws it. `pillars`: by the pillar's index, the running frame (WreckPose.run) on
  // which that pillar is broken; `panes`: by the pane's index, the running frame of its first break and of the burst of its rest. A puff is born as many old frames
  // after that frame as the old film has it after the old break, and lives as long as it does there. null, or no number: that thing's dust is left as above.
  // 'none' in place of a frame: none of that dust comes while a running frame is handed in.
  // Where a top is down sooner (`tops`) the dust of its landing is as much sooner after the break as the top is.
  // With no running frame in the pose every puff is the old film's again. Needs smoke 'runs'; the smoke off a hot cut face is not touched.
  standDust?: { pillars: readonly (number | null | 'none')[]; panes: readonly { first: number | null | 'none'; again: number | null | 'none' }[] } | null
}
// The old film's line for where a puff of smoke is on its way up (arena/wounds/stuff.ts, the puffs), and ours for 'runs': the same with the body's lag behind the
// running frame added to the wound's age. Changed in this body's own stuff only; the old file is not touched, and a body made without 'runs' is the old film's.
const SMOKE_OLD = 'float ph = fract( age / period + aLife.z * 7.31 );'
const SMOKE_RUNS = 'float ph = fract( ( age + uLag / 60.0 ) / period + aLife.z * 7.31 );'
const SMOKE_HEAD = 'uniform vec2 uDust;'
// The same for the dust, in the same stuff: how far a puff of dust has drifted and how strong it is, each by its age. Ours: the age with the body's `aged` frames
// added, and nothing of a puff born before the body's `spent` frame. With nought and -1 both lines give the old film's numbers.
const DUST_DRIFT_OLD = 'float k = 1.0 - exp( -3.2 * age );'
const DUST_DRIFT_RUNS = 'float k = 1.0 - exp( -3.2 * ( age + uAged / 60.0 ) );'
const DUST_FADE_OLD = 'pow( max( 0.0, 1.0 - age / 1.6 ), 1.6 );'
const DUST_FADE_RUNS = 'pow( max( 0.0, 1.0 - ( age + uAged / 60.0 ) / 1.6 ), 1.6 ) * step( uSpent, aLife.x );'
// The same stuff once more, for the dust of the old stands (WreckMake.standDust): a puff marked as its thing's own (aOwn: 1, and the running frame it is born on)
// has its age from the running frame, takes none of the body's `aged` and is not `spent`. With uOwn nought, or a puff not marked, each line gives the line above it.
const AGE_OLD = 'float age = ( uFrame - aLife.x ) / 60.0;'
const AGE_OWN = 'float own = aOwn.x * uOwn;\n  float age = ( uFrame - aLife.x + own * ( aLife.x + uLag - aOwn.y ) ) / 60.0;'
const DUST_DRIFT_OWN = 'float k = 1.0 - exp( -3.2 * ( age + uAged * ( 1.0 - own ) / 60.0 ) );'
const DUST_FADE_OWN = 'pow( max( 0.0, 1.0 - ( age + uAged * ( 1.0 - own ) / 60.0 ) / 1.6 ), 1.6 ) * max( own, step( uSpent, aLife.x ) );'
const OWN_HEAD = 'uniform float uSpent;'
function dustOwn(root: THREE.Object3D): { value: number }[] {
  const owns: { value: number }[] = []
  const done = new Set<THREE.Material>()
  root.traverse((o) => {
    const of = (o as THREE.Mesh).material
    for (const m of Array.isArray(of) ? of : of ? [of] : []) {
      const stuff = m as THREE.ShaderMaterial
      if (done.has(m) || !stuff.isShaderMaterial || !stuff.vertexShader.includes(DUST_FADE_RUNS)) continue
      done.add(m)
      for (const line of [AGE_OLD, DUST_DRIFT_RUNS, DUST_FADE_RUNS, OWN_HEAD]) if (stuff.vertexShader.split(line).length !== 2) throw new Error('wreck body: the dust on the running frame is not written as read')
      const own = { value: 0 }
      stuff.vertexShader = stuff.vertexShader.replace(AGE_OLD, AGE_OWN).replace(DUST_DRIFT_RUNS, DUST_DRIFT_OWN).replace(DUST_FADE_RUNS, DUST_FADE_OWN).replace(OWN_HEAD, `${OWN_HEAD}\nuniform float uOwn;\nattribute vec2 aOwn;`)
      stuff.uniforms.uOwn = own
      stuff.needsUpdate = true
      owns.push(own)
    }
  })
  return owns
}
// A puff of the old film by what does not change when its birth is moved: its place, its size, what it is, its own number and how far it goes.
const puffKey = (x: number, y: number, z: number, size: number, smoke: boolean, seed: number, far: number): string => `${[x, y, z, size, seed, far].map(Math.fround).join(',')},${smoke ? 's' : 'd'}`
// The running frame of a puff that never comes.
const NO_BIRTH = 1e9
const puffKeyAt = (at: THREE.BufferAttribute, life: THREE.BufferAttribute, i: number): string => puffKey(at.getX(i), at.getY(i), at.getZ(i), at.getW(i), life.getY(i) >= 0.5, life.getZ(i), life.getW(i))
interface Runs { lag: { value: number }; aged: { value: number }; spent: { value: number } }
function smokeRuns(root: THREE.Object3D): Runs[] {
  const lags: Runs[] = []
  const done = new Set<THREE.Material>()
  root.traverse((o) => {
    const of = (o as THREE.Mesh).material
    for (const m of Array.isArray(of) ? of : of ? [of] : []) {
      const own = m as THREE.ShaderMaterial
      if (done.has(m) || !own.isShaderMaterial || !own.vertexShader.includes(SMOKE_OLD) || !own.vertexShader.includes(SMOKE_HEAD)) continue
      done.add(m)
      if (own.vertexShader.split(DUST_DRIFT_OLD).length !== 2 || own.vertexShader.split(DUST_FADE_OLD).length !== 2) throw new Error('wreck body: the dust of the old film is not written as read')
      const lag = { value: 0 }, aged = { value: 0 }, spent = { value: -1 }
      own.vertexShader = own.vertexShader.replace(SMOKE_OLD, SMOKE_RUNS).replace(DUST_DRIFT_OLD, DUST_DRIFT_RUNS).replace(DUST_FADE_OLD, DUST_FADE_RUNS).replace(SMOKE_HEAD, `${SMOKE_HEAD}\nuniform float uLag;\nuniform float uAged;\nuniform float uSpent;`)
      own.uniforms.uLag = lag
      own.uniforms.uAged = aged
      own.uniforms.uSpent = spent
      own.needsUpdate = true
      lags.push({ lag, aged, spent })
    }
  })
  return lags
}
// The old film's line for the beam's light on a thrown lump (arena/wounds/stuff.ts, beamLit), and ours for 'side'. Changed in this body's own stuff only, as it is compiled;
// the old file is not touched, and a body made without 'side' is the old film's to the last number.
const STONE_OLD = 'totalEmissiveRadiance += ( diffuseColor.rgb * vec3( 0.8, 0.98, 1.35 ) * ( 0.06 + 1.8 * wbFace ) + vec3( 0.1, 0.15, 0.26 ) * wbFace ) * woundBeam * wbReach;'
const STONE_SIDE = 'float wbSide = smoothstep( 0.3, 0.95, wbFace );\n\t\ttotalEmissiveRadiance += ( diffuseColor.rgb * vec3( 0.8, 0.98, 1.35 ) * 0.62 + vec3( 0.1, 0.15, 0.26 ) * 0.5 ) * wbSide * woundBeam * wbReach;'
export const STONE_KEY = '-wreck-stone-side'
// The same on a broken piece of the floor (arena/wounds/stuff.ts, the piece's own stuff): the old film's two lines, and ours. No flat share of the beam's light on every face:
// a piece is as dark as the room leaves it and takes the beam only on the faces that look at it; its torn edges keep a thin line of it.
export const PIECE_OLD = [
  'col += ( base * vec3( 0.75, 0.95, 1.4 ) * ( 0.55 + 2.4 * facing ) + vec3( 0.42, 0.58, 0.95 ) * facing ) * uBeam * reach * ( 1.0 - 0.9 * lipSlab );',
  'col += vec3( 0.6, 0.78, 1.2 ) * torn * ( 0.4 + 0.6 * facing ) * uBeam * reach;',
] as const
const PIECE_SIDE = [
  'float sideLit = smoothstep( 0.3, 0.95, facing );\n  col += ( base * vec3( 0.75, 0.95, 1.4 ) * 1.5 + vec3( 0.42, 0.58, 0.95 ) * 0.5 ) * sideLit * uBeam * reach * ( 1.0 - 0.9 * lipSlab );',
  'col += vec3( 0.6, 0.78, 1.2 ) * torn * ( 0.1 + 0.6 * sideLit ) * uBeam * reach;',
] as const
// The strength of a puff of dust as the old film writes it, and the same line reading the puff's own share from the second number of its life (0 there: the old strength).
const DUST_OLD = 'a = 0.55 * pow( max( 0.0, 1.0 - age / 1.6 ), 1.6 );'
const DUST_THIN = 'a = 0.55 * ( 1.0 - 2.0 * aLife.y ) * pow( max( 0.0, 1.0 - age / 1.6 ), 1.6 );'
function thinDust(root: THREE.Object3D): number {
  const done = new Set<THREE.Material>()
  root.traverse((o) => {
    const of = (o as THREE.Mesh).material
    for (const m of Array.isArray(of) ? of : of ? [of] : []) {
      const own = m as THREE.ShaderMaterial
      if (done.has(m) || !own.isShaderMaterial || !own.vertexShader.includes(DUST_OLD)) continue
      done.add(m)
      own.vertexShader = own.vertexShader.replace(DUST_OLD, DUST_THIN)
      own.needsUpdate = true
    }
  })
  return done.size
}
function sideLit(root: THREE.Object3D): number {
  const done = new Set<THREE.Material>()
  root.traverse((o) => {
    const of = (o as THREE.Mesh).material
    for (const m of Array.isArray(of) ? of : of ? [of] : []) {
      const own = m as THREE.ShaderMaterial
      if (!done.has(m) && own.isShaderMaterial && PIECE_OLD.every((line) => own.fragmentShader.includes(line))) {
        done.add(m)
        PIECE_OLD.forEach((line, i) => { own.fragmentShader = own.fragmentShader.replace(line, PIECE_SIDE[i]) })
        own.needsUpdate = true
        continue
      }
      if (done.has(m) || !(m as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial || !m.customProgramCacheKey().includes('wound-beam')) continue
      done.add(m)
      const before = m.onBeforeCompile, key = m.customProgramCacheKey
      m.onBeforeCompile = (shader, renderer) => {
        before.call(m, shader, renderer)
        if (!shader.fragmentShader.includes(STONE_OLD)) throw new Error('wreck body: the old line of the beam\'s light on thrown stone is not found')
        shader.fragmentShader = shader.fragmentShader.replace(STONE_OLD, STONE_SIDE)
      }
      m.customProgramCacheKey = () => `${key.call(m)}${STONE_KEY}`
      m.needsUpdate = true
    }
  })
  return done.size
}
export function makeWreckBody(seed: number, kit: Kit, into: THREE.Object3D, make: WreckMake = {}): WreckBody {
  // The old wounds, whole, with their own stands inside (the pillars and panes as the old pose has them at the floor's frame).
  const wounds = makeFilmWounds(seed, kit, into)
  const rafts = SLABS.map((_, i) => wounds.object.getObjectByName(`wounds-slab-${i}`) as THREE.Group)
  if (make.sweep === 'left-first') turnSweepRound(wounds.object)
  if (rafts.some((r) => !r)) throw new Error('wreck body: the old wounds have no group for a slab')
  const inner = found(pillarCuts(), rafts.map((r) => r.children))
  // The stuff of the fallen tops (the old stands make one for all of them) with the colour and the mirror's strength it is made with.
  const topStuff = [...new Set(inner.bodies.flatMap((b) => [b.half.children[0], b.half.children[2]]).map((o) => (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial))]
    .map((stuff) => ({ stuff, color: stuff.color.clone(), mirror: stuff.envMapIntensity }))
  const poseOld = (frame: number, upright: number, faded: Readonly<Record<string, number>> | null): void => {
    // Whoever sets the old film's frame sets it just before its own pose, and leaves it as it was.
    const before = filmFrameNow()
    setFilmFrame(frame)
    try { wounds.pose(null as unknown as BossView, upright, undefined, faded) } finally { setFilmFrame(before) }
  }
  // The bursts and the heaps of the last beam, found in the old body (before any stands of our own are hung in it).
  const rides: Ride[] = [], fliers: Flier[] = []
  if (make.burstsAt && make.burstsAt.length >= BREAKS.length) {
    const after = make.after, carry = make.carry, far = make.far
    // How far along the machine's way from the first hit to the second a place lies, 0 to 1.
    const shareOf = (x: number, y: number): number => { const dx = carry!.to[0] - carry!.from[0], dy = carry!.to[1] - carry!.from[1]; return Math.min(1, Math.max(0, ((x - carry!.from[0]) * dx + (y - carry!.from[1]) * dy) / (dx * dx + dy * dy))) }
    if (!after || after.length < BREAKS.length || !far || far.length < BREAKS.length || !carry) throw new Error('wreck body: the clocks of the last beam want the hits\' seconds and the machine\'s line')
    const many: THREE.InstancedMesh[] = []
    wounds.object.traverse((o) => { if ((o as THREE.InstancedMesh).isInstancedMesh) many.push(o as THREE.InstancedMesh) })
    // A slab's lifted pieces are the first mesh of many on its group, and carry a shape of their own; the loose pieces come after.
    const lifted = new Set(rafts.map((r) => r.children.find((c) => (c as THREE.InstancedMesh).isInstancedMesh) as THREE.InstancedMesh | undefined).filter((m): m is THREE.InstancedMesh => !!m && !!m.geometry.getAttribute('aShape')))
    const first = many.map((m) => new Float64Array(m.count).fill(Infinity))
    poseOld(BREAKS[0]! - 1, 0, null)
    many.forEach((m, n) => { for (let i = 0; i < m.count; i++) if (filled(m.instanceMatrix.array, i)) first[n]![i] = -1 })
    // (The same pass keeps each thrown piece's flight: its place on its first old frame and on each of the FLIGHT after.)
    const paths = many.map(() => new Map<number, Float32Array>())
    for (let f = BREAKS[0]!; f < CUE.WALK + FLIGHT; f++) {
      poseOld(f, 0, null)
      many.forEach((m, n) => {
        const seen = first[n]!, from = m.instanceMatrix.array
        for (let i = 0; i < m.count; i++) {
          if (f < CUE.WALK && seen[i] === Infinity && filled(from, i)) { seen[i] = f; if (!lifted.has(m)) paths[n]!.set(i, new Float32Array((FLIGHT + 1) * 16)) }
          const k = f - seen[i]!, path = k >= 0 && k <= FLIGHT ? paths[n]!.get(i) : undefined
          if (path) for (let j = 0; j < 16; j++) path[k * 16 + j] = from[i * 16 + j]!
        }
      })
    }
    // A burst: the loose pieces first seen from its old break to the frame before the next. A heap: the lifted slabs first seen from the third, the fourth and the fifth old break
    // (the old rows by the button's kept ground rise a few frames after each of those).
    const wanted: { heap: boolean; index: number; lo: number; hi: number }[] = [
      ...BREAKS.map((lo, index) => ({ heap: false, index, lo, hi: (BREAKS[index + 1] ?? CUE.WALK) - 1 })),
      ...[2, 3, 4].map((n, index) => ({ heap: true, index, lo: BREAKS[n]!, hi: (BREAKS[n + 1] ?? CUE.WALK) - 1 }))
    ]
    // Which pieces are still moving on the old walk's first frame: there, and not the same on the frame before as on the frame after.
    const snap = (f: number): Float32Array[] => { poseOld(f, 0, null); return many.map((m) => Float32Array.from(m.instanceMatrix.array)) }
    const ere = snap(CUE.WALK - 1), aft = snap(CUE.WALK + 1), on = snap(CUE.WALK)
    const flying = (n: number, i: number): boolean => { if (!filled(on[n]!, i)) return false; for (let j = 0; j < 16; j++) if (Math.abs(ere[n]![i * 16 + j]! - aft[n]![i * 16 + j]!) > 1e-4) return true; return false }
    const late: Ride = { heap: false, index: -1, lo: Infinity, rest: CUE.WALK, parts: [] }
    for (const w of wanted) {
      const rest = w.hi + (w.heap ? RISE : FLIGHT)
      poseOld(rest, 0, null)
      const parts: Ride['parts'] = []
      many.forEach((mesh, n) => {
        if (lifted.has(mesh) !== w.heap) return
        const at: number[] = [], air: number[] = []
        for (let i = 0; i < mesh.count; i++) if (first[n]![i]! >= w.lo && first[n]![i]! <= w.hi) (flying(n, i) ? air : at).push(i)
        if (air.length) { late.parts.push({ mesh, at: air, lies: new Float32Array(0), now: new Float32Array(air.length * 16) }); for (const i of air) late.lo = Math.min(late.lo, first[n]![i]!) }
        if (!at.length) return
        const lies = new Float32Array(at.length * 16), from = mesh.instanceMatrix.array
        at.forEach((i, k) => { for (let j = 0; j < 16; j++) lies[k * 16 + j] = from[i * 16 + j]! })
        if (w.heap) { parts.push({ mesh, at, lies, now: new Float32Array(at.length * 16) }); return }
        at.forEach((i, k) => {
          const path = paths[n]!.get(i)!, born = first[n]![i]!, x = path[12]! + PAGE.w / 2, y = PAGE.h / 2 - path[13]!
          const share = shareOf(x, y)
          const held = !!make.cap && x >= CARRIED && w.index === BREAKS.length - 1 && Math.hypot(x - make.cap.at[0], y - make.cap.at[1]) < make.cap.clear
          const late = held ? make.cap!.after ?? null : null
          const when = x < CARRIED ? (share < NEAR ? 0 : after[1]!) : (late ?? far[w.index]!) + Math.min(LATE, born - w.lo) / fps
          fliers.push({ mesh, at: i, after: when, x, y, born, rest, long: FLIGHT, path, lies: lies.slice(k * 16, k * 16 + 16), held })
        })
      })
      if (w.heap) rides.push({ heap: w.heap, index: w.index, lo: w.lo, rest, parts })
    }
    if (late.parts.length) rides.push(late)
    // The pieces by the cap's first place, each on one high arc of its own (see WreckMake.cap.high).
    const high = make.cap?.high
    if (high) {
      const a = new THREE.Matrix4(), at = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), sa = new THREE.Vector3(), sb = new THREE.Vector3()
      // (A piece the old film has shrunk to nothing has no turn to read: it keeps the other end's.)
      const read = (m: Float32Array, o: number, q: THREE.Quaternion, sc: THREE.Vector3): boolean => {
        if (!filled(m, o / 16) || Math.hypot(m[o]!, m[o + 1]!, m[o + 2]!) < 1e-6 || Math.hypot(m[o + 4]!, m[o + 5]!, m[o + 6]!) < 1e-6 || Math.hypot(m[o + 8]!, m[o + 9]!, m[o + 10]!) < 1e-6) { sc.set(0, 0, 0); return false }
        a.fromArray(m, o).decompose(at, q, sc)
        return true
      }
      // A piece's own middle (its shape is not drawn about its mesh's zero), where a matrix of the old film puts it.
      const middle = (f: Flier): THREE.Vector3 => { if (!f.mesh.geometry.boundingBox) f.mesh.geometry.computeBoundingBox(); return f.mesh.geometry.boundingBox!.getCenter(new THREE.Vector3()) }
      const put = (m: Float32Array, o: number, c: THREE.Vector3): THREE.Vector3 => c.clone().applyMatrix4(a.fromArray(m, o))
      // The old wounds' own space leans as the floor leans: the arc is laid out in the room's space (page pixels and true height) and brought back into the mesh's own,
      // as the old film has that space on its last break.
      poseOld(BREAKS[BREAKS.length - 1]!, 0, null)
      const room = (mesh: THREE.Object3D): THREE.Matrix4 => { let top = mesh; while (top.parent) top = top.parent; top.updateMatrixWorld(true); return new THREE.Matrix4().copy(top.matrixWorld).invert().multiply(mesh.matrixWorld) }
      // The one the old film lays nearest the bottom of the page comes down first, the one it lays highest up the page last.
      fliers.filter((f) => f.held).sort((p, q) => p.lies[13]! - q.lies[13]! || p.at - q.at).forEach((f, n) => {
        const frames = (high.lands[Math.min(n, high.lands.length - 1)]! - f.after) * fps
        if (!(frames > 2)) throw new Error('wreck body: a piece by the cap wants to come down after it leaves the floor')
        if (!filled(f.lies, 0)) throw new Error('wreck body: a piece by the cap has no place to lie in the old film')
        const long = Math.ceil(frames), old = f.path, to = new Float32Array((long + 1) * 16), c = middle(f)
        // The old flight's last moving frame: from there it lies (or is gone).
        let still = FLIGHT
        while (still > 1 && Array.from({ length: 16 }, (_, j) => j).every((j) => Math.abs(old[(still - 1) * 16 + j]! - old[FLIGHT * 16 + j]!) < 1e-6)) still--
        const out = room(f.mesh), back = out.clone().invert(), p0 = put(old, 0, c).applyMatrix4(out), p1 = put(f.lies, 0, c).applyMatrix4(out)
        p0.x += high.from[0]; p0.y -= high.from[1]
        for (let k = 0; k < long; k++) {
          const u = k / frames, turn = u * still, lo = Math.floor(turn), hi = Math.min(still, lo + 1)
          const okA = read(old, lo * 16, qa, sa), okB = read(old, hi * 16, qb, sb)
          if (!okA && !okB) continue
          if (!okA) qa.copy(qb); else if (okB) qa.slerp(qb, turn - lo)
          sa.lerp(sb, turn - lo)
          // Its middle goes straight in time across the page and on one arc in height; it turns about its own middle.
          a.compose(at.set(0, 0, 0), qa, sa)
          const off = c.clone().applyMatrix4(a)
          const mid = new THREE.Vector3(p0.x + (p1.x - p0.x) * u, p0.y + (p1.y - p0.y) * u, p0.z + (p1.z - p0.z) * u + high.fall * frames * frames * 0.5 * u * (1 - u)).applyMatrix4(back)
          a.setPosition(mid.x - off.x, mid.y - off.y, mid.z - off.z).toArray(to, k * 16)
        }
        to.set(f.lies, long * 16)
        f.path = to; f.long = long; f.x += high.from[0]; f.y += high.from[1]
      })
    }
    // The dust of each old burst: born on the floor's frame of its new hit, in this body's own shapes only.
    const seen = new Set<unknown>()
    wounds.object.traverse((o) => {
      const g = (o as THREE.Mesh).geometry
      const a = g?.getAttribute?.('aLife') as THREE.BufferAttribute | undefined
      if (!a || a.itemSize !== 4 || !g.getAttribute('aWay') || seen.has(a)) return
      seen.add(a)
      const at = g.getAttribute('aAt') as THREE.BufferAttribute | undefined, dust = make.dust
      if (dust && (dust.far.length < BREAKS.length || !at)) throw new Error('wreck body: the dust by its place wants the floor\'s frame of each far hit and each puff\'s place')
      for (let i = 0; i < a.count; i++) {
        const n = (BREAKS as readonly number[]).indexOf(a.getX(i))
        if (n < 0 || a.getY(i) >= 0.5) continue
        if (!dust) { a.setX(i, make.burstsAt![n]!); continue }
        const x = at!.getX(i) + PAGE.w / 2, y = PAGE.h / 2 - at!.getY(i)
        a.setX(i, x < CARRIED ? make.burstsAt![shareOf(x, y) < NEAR ? 0 : 1]! : dust.far[n]!)
      }
      // The thinned dust: its strength rides in the second number of its life (0, the old film's, is whole; a puff of smoke has 1 there and is not touched).
      const thin = dust?.thin
      if (thin) {
        if (!(thin.by > 0 && thin.by <= 1 && thin.size > 0 && thin.size <= 1)) throw new Error('wreck body: the thinned dust wants a strength and a width above 0 and no more than 1')
        for (let i = 0; i < a.count; i++) {
          if (a.getY(i) >= 0.5 || a.getX(i) < thin.from) continue
          a.setY(i, (1 - thin.by) / 2)
          at!.setW(i, at!.getW(i) * thin.size)
        }
        at!.needsUpdate = true
        const split = thin.split, way = g.getAttribute('aWay') as THREE.BufferAttribute
        if (split) {
          if (!(Number.isInteger(split.parts) && split.parts >= 2 && split.parts <= 4 && split.size > 0 && split.size <= 1 && split.apart >= 0 && split.late >= 0)) throw new Error('wreck body: the split dust wants two to four parts, each no wider than the one before')
          const whole = g as THREE.InstancedBufferGeometry
          if (!(whole.isInstancedBufferGeometry && at!.itemSize === 4 && way.itemSize === 2 && at!.count === a.count && way.count === a.count)) throw new Error('wreck body: the old dust is not laid out as read')
          const which: number[] = []
          for (let i = 0; i < a.count; i++) if (a.getY(i) < 0.5 && a.getX(i) >= thin.from) which.push(i)
          const more = which.length * (split.parts - 1), count = a.count + more
          const at2 = new Float32Array(count * 4), life2 = new Float32Array(count * 4), way2 = new Float32Array(count * 2)
          at2.set((at!.array as Float32Array).subarray(0, a.count * 4)); life2.set((a.array as Float32Array).subarray(0, a.count * 4)); way2.set((way.array as Float32Array).subarray(0, a.count * 2))
          let n = a.count
          for (const i of which) {
            let x = at!.getX(i), y = at!.getY(i), size = at!.getW(i)
            const seed = a.getZ(i)
            for (let k = 1; k < split.parts; k++, n++) {
              // Round the one before by the puff's own number: no two puffs' parts lie the same way.
              const turn = (seed * 7.31 + k * 0.37) * Math.PI * 2
              x += Math.cos(turn) * size * split.apart; y += Math.sin(turn) * size * split.apart
              size *= split.size
              at2.set([x, y, at!.getZ(i), size], n * 4)
              life2.set([a.getX(i) + k * split.late, a.getY(i), (seed + k * 0.37) % 1, a.getW(i)], n * 4)
              way2.set([way.getX(i), way.getY(i)], n * 2)
            }
          }
          whole.setAttribute('aAt', new THREE.InstancedBufferAttribute(at2, 4))
          whole.setAttribute('aLife', new THREE.InstancedBufferAttribute(life2, 4))
          whole.setAttribute('aWay', new THREE.InstancedBufferAttribute(way2, 2))
          whole.instanceCount = count
          seen.add(whole.getAttribute('aLife'))
          return
        }
      }
      a.needsUpdate = true
    })
    if (make.dust?.thin && thinDust(wounds.object) < 1) throw new Error('wreck body: no dust of the old film is found to thin')
  }
  // The born frame of each hot cut face, as the old body made it: the face's glow is read from the floor's frame and this.
  const lifeOf = (o: THREE.Object3D): THREE.Vector3 | null => { const m = (o.children[1] as THREE.Mesh | undefined)?.material as THREE.ShaderMaterial | undefined; const u = m?.uniforms?.uLife?.value; return u instanceof THREE.Vector3 ? u : null }
  const born = inner.bodies.map((b) => lifeOf(b.stump)?.x ?? null)
  // How many times as fast each pillar's top falls (WreckMake.tops): 1 where nothing is asked.
  const quick = inner.bodies.map((b) => {
    const s = make.tops?.[b.c.index]
    if (s === null || s === undefined) return 1
    if (!(s > 0)) throw new Error('wreck body: a top that is down sooner wants seconds above 0')
    return (b.c.slide + CUT.fall) / s
  })
  // The old fall's second each pillar's top has come to, `age` seconds after its break: the old second times `quick`, or the knocked top's own way (WreckMake.knocked).
  const fallen = inner.bodies.map((b, n) => {
    const k = make.knocked?.[b.c.index], s = make.tops?.[b.c.index]
    if (k === null || k === undefined) return (age: number): number => age * quick[n]!
    if (s === null || s === undefined) throw new Error('wreck body: a knocked top wants the second it touches the floor (tops)')
    if (!(k.slide >= 0) || !(k.slide < s) || !(k.push > 0) || !(k.push <= 1)) throw new Error('wreck body: a knocked top wants a slide from 0 to under its fall, and a push above 0 and not above 1')
    return (age: number): number => {
      if (age < k.slide) return b.c.slide * (age / k.slide)
      if (age < s) return b.c.slide + CUT.fall * ((age - k.slide) / (s - k.slide)) ** k.push
      return b.c.slide + CUT.fall + (age - s) * quick[n]!
    }
  })
  // One more set of stands for each pane, for the pane's own clock: only that pane's glass of it is ever shown.
  const own = PANES.map((_, index) => {
    const s = standsIn(kit)
    s.groups.forEach((g, i) => rafts[i]!.add(g))
    for (const b of s.bodies) { b.stump.visible = false; b.half.visible = false }
    return { ...s, sheet: s.sheets.find((x) => x.g.index === index) ?? null, innerSheet: inner.sheets.find((x) => x.g.index === index) ?? null }
  })
  if (make.stone === 'side' && sideLit(wounds.object) < 1) throw new Error('wreck body: no thrown stone of the old film is found to light from the side')
  // The dusk on the broken pieces: their stuff reads its room light from a number of this body's own (the old film's one number for all its wounds is left as it is).
  const pieceDim = make.dusk ? { value: now.dim.value } : null
  if (pieceDim) {
    if (!(make.dusk!.from < CUE.POWERUP)) throw new Error('wreck body: the pieces\' dusk wants a floor\'s frame before the old power-up')
    let found = 0
    wounds.object.traverse((o) => {
      const of = (o as THREE.Mesh).material
      for (const m of Array.isArray(of) ? of : of ? [of] : []) {
        const own = m as THREE.ShaderMaterial
        if (own.isShaderMaterial && own.uniforms.uKey && own.uniforms.uDim === now.dim) { own.uniforms.uDim = pieceDim; found++ }
      }
    })
    if (found < 1) throw new Error('wreck body: no broken piece of the old film is found to take the dusk')
  }
  // The cracks of light: hung last, after everything of the old film has been found in the old body.
  const cracks = (make.cracks ?? CRACK_SETS).map(makeCracks)
  for (const c of cracks) wounds.object.add(c.object)
  const axis = new THREE.Vector3()
  const hide = (list: readonly THREE.Object3D[]): void => { for (const o of list) o.visible = false }

  const pose = (state: WreckState, how: WreckPose = {}): void => {
    const faded = how.faded ?? null, upright = how.upright ?? 0
    // The groups of wounds on clocks of their own, each at its own frame, before anything of this body is posed (the old film's numbers are left as the floor's pose sets them).
    const apart = !!groupBodies && floorsApart(state)
    groupBodies?.pose(apart ? state.floors! : null, { upright, faded, slabs: how.slabs ?? null })
    // The pieces' dusk: the old film's light as far past its power-up as the floor's frame is past `from`, read out of the old pose first.
    let dusk: number | null = null
    if (pieceDim && state.floor >= make.dusk!.from && state.floor < CUE.POWERUP + DUSK_FALLS) { poseOld(Math.min(CUE.POWERUP + DUSK_FALLS, CUE.POWERUP + state.floor - make.dusk!.from), upright, faded); dusk = now.dim.value }
    // The bursts and the heaps of the last beam, each at its own frame: read out first, written back after the floor's pose.
    // 0: nothing of it yet. 1: flying, on its own clock. 2: it lies, and the floor's frame has not come to it. 3: the floor's frame has it as it lies.
    const how2 = rides.map((r) => {
      // (From the first fixed frame on, the old pose alone: the border is the old wreck itself.)
      if (state.floor >= CUE.WALK) return 3
      const age = r.index < 0 ? null : (r.heap ? state.heaps : state.bursts)[r.index] ?? null
      const own = r.index < 0 ? CUE.WALK - state.toBorder * fps : age === null ? -Infinity : r.lo + age * fps
      if (own < r.lo) return 0
      if (own >= r.rest) return state.floor < r.rest ? 2 : 3
      poseOld(own, upright, faded)
      for (const p of r.parts) { const from = p.mesh.instanceMatrix.array; p.at.forEach((i, k) => { for (let j = 0; j < 16; j++) p.now[k * 16 + j] = from[i * 16 + j]! }) }
      return 1
    })
    // Each thrown piece by its own clock. -3: the floor's frame has it as it lies. -2: it lies, and the floor's frame has not come to it. -1: not yet. Else: the frame of its flight.
    const since = state.bursts[0] ?? null
    const frames = fliers.map((f) => {
      if (state.floor >= CUE.WALK) return -3
      if (since === null) return -1
      const own = Math.floor((since - f.after) * fps + 1e-6)
      return own < 0 ? -1 : own > f.long ? (state.floor < f.rest ? -2 : -3) : own
    })
    // The floor: the old pose at the old frame.
    poseOld(state.floor, upright, faded)
    // The room's shade on the fallen tops, from what they are made with. From the walk on they are as they are made, whatever is handed in.
    const lit = state.floor >= CUE.WALK ? 1 : how.lit ?? 1
    if (!(lit >= 0 && lit <= 1)) throw new Error('wreck body: the shade on the fallen tops wants a share from 0 to 1')
    for (const t of topStuff) { t.stuff.color.copy(t.color).multiplyScalar(lit); t.stuff.envMapIntensity = t.mirror * lit }
    if (pieceDim) pieceDim.value = dusk === null ? now.dim.value : Math.min(dusk, now.dim.value)
    fliers.forEach((f, n) => {
      const k = frames[n]!
      if (k === -3) return
      const into = f.mesh.instanceMatrix.array, from = k === -1 ? EMPTY.elements : k === -2 ? f.lies : f.path, o = k > 0 ? k * 16 : 0
      for (let j = 0; j < 16; j++) into[f.at * 16 + j] = from[o + j]!
      f.mesh.instanceMatrix.needsUpdate = true
    })
    rides.forEach((r, n) => {
      const mode = how2[n]!
      if (mode === 3) return
      for (const p of r.parts) {
        const into = p.mesh.instanceMatrix.array
        p.at.forEach((i, k) => { for (let j = 0; j < 16; j++) into[i * 16 + j] = mode === 0 ? EMPTY.elements[j]! : (mode === 1 ? p.now : p.lies)[k * 16 + j]! })
        p.mesh.instanceMatrix.needsUpdate = true
      }
    })
    cracks.forEach((c, i) => c.pose(state.cracks[i] ?? { reach: 0, glow: 0 }))
    if (how.slabs) rafts.forEach((r, i) => { const m = how.slabs![i]; if (m) { r.matrix.copy(m); r.matrixWorldNeedsUpdate = true } })
    // Each pillar by its own age.
    inner.bodies.forEach((b, n) => {
      const age: Age = state.pillars[b.c.index] ?? null
      const life = lifeOf(b.stump)
      if (age === 'old') { if (life && born[n] !== null) life.x = born[n]!; return }
      const on = age !== null && (faded?.[PILLARS[b.c.index]!.id] ?? 0) < STUMP_FADE
      b.stump.visible = on
      b.half.visible = on
      if (age === null) return
      if (life) life.x = state.floor - age * fps
      const at = halfAt(b.c, Math.min(fallen[n]!(age), landed(b.c)))
      b.half.position.set(at.x, at.y, at.z)
      b.half.quaternion.setFromAxisAngle(axis.set(-Math.sin(b.c.dir), Math.cos(b.c.dir), 0), at.tip)
    })
    // Each pane by its own age: the first break is the old shot (jagged glass left standing in the rail), the second the old blast.
    own.forEach((o, index) => {
      const p = state.panes[index] ?? { first: null, again: null }
      for (const g of o.groups) g.visible = false
      if (!o.sheet || !o.innerSheet) return
      if (p.first === 'old') return
      hide(o.innerSheet.parts)
      if (p.first === null) return
      const g = o.sheet.g
      // Its own clock while the glass flies; once it lies (PANE_SETTLED seconds), the floor's frame, so that the power-up's blast moves the lying glass on the floor's clock.
      const flying = g.shot + p.first * fps
      const frame = p.again !== null && Number.isFinite(g.blown) ? g.blown + p.again * fps : Math.min(p.first < PANE_SETTLED ? flying : Math.max(g.shot + PANE_SETTLED * fps, state.floor), g.blown - 1)
      o.stands.pose(frame, faded)
      for (const b of o.bodies) { b.stump.visible = false; b.half.visible = false }
      for (const s of o.sheets) if (s !== o.sheet) hide(s.parts)
      for (const g of o.groups) g.visible = true
    })
    // The rubble by the hull kept low: each such piece that much lower, where it is drawn at all.
    const t = state.bursts[0] ?? null
    if (t !== null && state.floor < CUE.WALK) for (const h of lowered) if (t >= h.from && t < h.until) {
      const into = h.mesh.instanceMatrix.array
      if (!filled(into, h.at)) continue
      into[h.at * 16 + 12]! += h.down[0]; into[h.at * 16 + 13]! += h.down[1]; into[h.at * 16 + 14]! += h.down[2]
      h.mesh.instanceMatrix.needsUpdate = true
    }
    // The lens's sight on the kill: nothing of a piece kept out of it is drawn while its lens holds.
    if (t !== null && state.floor < CUE.WALK) for (const h of hidden) if (t >= h.from && t < h.until) { h.mesh.setMatrixAt(h.at, EMPTY); h.mesh.instanceMatrix.needsUpdate = true }
    // Last: what a group has is not drawn by this body while the groups stand apart.
    groupBodies?.main(apart)
    // The smoke's running frame: each body's lag behind it, on this frame.
    if (lags) {
      const run = how.run ?? null, dust = run === null ? null : how.dust ?? null
      for (const u of lags.mine) { u.lag.value = run === null ? 0 : run - state.floor; u.aged.value = dust?.aged[0] ?? 0; u.spent.value = dust?.spent[0] ?? -1 }
      for (const u of owns) u.value = run === null ? 0 : 1
      lags.theirs.forEach((l, n) => {
        const f = groupBodies!.bodies[n]!.frame
        for (const u of l) { u.lag.value = run === null || f === null ? 0 : run - f; u.aged.value = f === null ? 0 : dust?.aged[n + 1] ?? 0; u.spent.value = f === null ? -1 : dust?.spent[n + 1] ?? -1 }
      })
    }
    // THE BALLS THE DRAWING LIBRARY KEEPS. Round every mesh of many pieces it reckons one ball, on the first draw that shows the mesh, from where the pieces are
    // then; it keeps that ball while the page lives, and sorts the see-through things by the depth of the ball's middle. So a page that has drawn an earlier frame
    // sorts this one by where the pieces were then (a pane's glass in mid flight), and a page made new for this frame does not. On the first pose of each frame
    // (a whole number is handed, or a frame other than the last one posed) every such ball is thrown away: the first draw of the frame that shows a mesh reckons
    // its ball again, and the frame's later moments keep that one. That is what a page made new for the frame does.
    const of = how.frame
    if (of !== undefined && of !== null) {
      const whole = Math.floor(of)
      if (of === whole || whole !== posed) {
        if (!pieces) { pieces = []; for (const top of [wounds.object, ...(groupBodies?.bodies.map((b) => b.object) ?? [])]) top.traverse((o) => { if ((o as THREE.InstancedMesh).isInstancedMesh) pieces!.push(o as THREE.InstancedMesh) }) }
        for (const m of pieces) m.boundingSphere = null
      }
      posed = whole
    }
  }
  // (Made last of all, further down; the pose reads it, so it stands here, empty, before anything is posed.)
  let groupBodies: GroupBodies | null = null
  let lags: { mine: Runs[]; theirs: Runs[][] } | null = null
  // (Every mesh of many pieces in this body and in its groups' bodies, listed on the first pose that asks; and the whole frame last posed, read only to tell a
  // frame's first pose from its later ones.)
  let pieces: THREE.InstancedMesh[] | null = null
  let posed: number | null = null

  // (The list of the pieces kept out of the lens's sight is filled further down; the pose reads it, so it stands here, empty, before anything is posed.)
  const hidden: { mesh: THREE.InstancedMesh; at: number; from: number; until: number; reach: number; x: number; y: number; up: number }[] = []
  // The many of the old wreck, and the way from a mesh's own space to the room's (no room's slabs: the rafts lie at rest).
  const manyOf = (): THREE.InstancedMesh[] => { const many: THREE.InstancedMesh[] = []; wounds.object.traverse((o) => { if ((o as THREE.InstancedMesh).isInstancedMesh) many.push(o as THREE.InstancedMesh) }); return many }
  const roomOf = (mesh: THREE.Object3D): THREE.Matrix4 => { let top = mesh; while (top.parent) top = top.parent; top.updateMatrixWorld(true); return new THREE.Matrix4().copy(top.matrixWorld).invert().multiply(mesh.matrixWorld) }
  const shown = (mesh: THREE.Object3D): boolean => { for (let o: THREE.Object3D | null = mesh; o; o = o.parent) if (!o.visible) return false; return true }
  // The pieces kept low by the hull (see WreckMake.low), read once on the frames named, each from the body as posed on that frame and on the frame before it.
  const lowered: { mesh: THREE.InstancedMesh; at: number; drop: number; down: [number, number, number]; from: number; until: number; x: number; y: number; top: number }[] = []
  const low = make.low
  if (low) {
    if (!(low.tall >= 0 && low.wide > 0 && low.until > low.from)) throw new Error('wreck body: the rubble kept low wants a height of 0 or more, a width and a stretch of time')
    const many = manyOf(), before = many.map((mesh) => new Float32Array(mesh.count * 16)), found = new Map<string, (typeof lowered)[number]>()
    const m = new THREE.Matrix4(), c = new THREE.Vector3()
    low.lines.forEach((l, n) => {
      pose(l.state)
      many.forEach((mesh, w) => {
        const now2 = mesh.instanceMatrix.array, was = before[w]!
        if (n > 0 && shown(mesh)) {
          if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
          const box = mesh.geometry.boundingBox!, mid = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()), out = roomOf(mesh)
          for (let i = 0; i < mesh.count; i++) {
            if (!filled(now2, i)) continue
            let still = true
            for (let j = 0; j < 16 && still; j++) if (Math.abs(now2[i * 16 + j]! - was[i * 16 + j]!) > 1e-6) still = false
            if (!still) continue
            m.fromArray(now2, i * 16).premultiply(out)
            c.copy(mid).applyMatrix4(m)
            const x = c.x + PAGE.w / 2, y = PAGE.h / 2 - c.y
            if (Math.hypot(x - l.at[0], y - l.at[1]) >= low.wide) continue
            const e = m.elements, top = c.z + (Math.abs(e[2]!) * size.x + Math.abs(e[6]!) * size.y + Math.abs(e[10]!) * size.z) / 2
            if (top <= low.tall) continue
            const key = `${mesh.id}:${i}`, old = found.get(key)
            if (old && old.top >= top) continue
            // Straight down in the room, as the mesh's own space has it on that frame (the old film's slab under it may lean).
            const down = new THREE.Vector3(0, 0, low.tall - top).applyMatrix4(new THREE.Matrix4().copy(out).setPosition(0, 0, 0).invert())
            found.set(key, { mesh, at: i, drop: top - low.tall, down: [down.x, down.y, down.z], from: low.from, until: low.until, x, y, top })
          }
        }
        was.set(now2.subarray(0, mesh.count * 16))
      })
    })
    // Only a piece the pose writes anew on every frame can be drawn lower for a while and then be where it always was: a piece laid once when the body is made (the
    // panes' glass) is left as it is. Found by a mark the pose must wipe out.
    const all = [...found.values()], kept = all.map((h) => h.mesh.instanceMatrix.array[h.at * 16 + 14]!), MARK = 12345678
    if (all.length) {
      for (const h of all) h.mesh.instanceMatrix.array[h.at * 16 + 14] = MARK
      pose(low.lines[low.lines.length - 1]!.state)
      all.forEach((h, n) => { if (h.mesh.instanceMatrix.array[h.at * 16 + 14] === MARK) h.mesh.instanceMatrix.array[h.at * 16 + 14] = kept[n]!; else lowered.push(h) })
    }
  }
  // The pieces that stand in the lens's sight (see WreckMake.sight), read once on the frames named, each from the body as posed on that frame.
  const sight = make.sight
  if (sight) {
    if (!(sight.clear >= 0 && sight.cone >= 0 && sight.least >= 0 && sight.near >= 0 && sight.far > sight.near && sight.far <= 1)) throw new Error('wreck body: the sight kept clear wants widths of 0 or more and a stretch of the way from the eye')
    const many = manyOf()
    const found = new Map<string, (typeof hidden)[number]>()
    const m = new THREE.Matrix4(), c = new THREE.Vector3()
    for (const l of sight.lines) {
      pose(l.state)
      for (const mesh of many) {
        if (!shown(mesh)) continue
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
        const box = mesh.geometry.boundingBox!, mid = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()), half = size.length() / 2, out = roomOf(mesh)
        for (let i = 0; i < mesh.count; i++) {
          if (!filled(mesh.instanceMatrix.array, i)) continue
          m.fromArray(mesh.instanceMatrix.array, i * 16).premultiply(out)
          const reach = half * m.getMaxScaleOnAxis()
          if (reach < sight.least) continue
          c.copy(mid).applyMatrix4(m)
          const x = c.x + PAGE.w / 2, y = PAGE.h / 2 - c.y, z = c.z
          // How far over its middle the piece stands, as it is turned: a flat piece lying under a line of sight is not in it.
          const e = m.elements, top = z + (Math.abs(e[2]!) * size.x + Math.abs(e[6]!) * size.y + Math.abs(e[10]!) * size.z) / 2
          for (let k = 0; k < l.to.length; k++) {
            const to = l.to[k]!, dx = to[0] - l.eye[0], dy = to[1] - l.eye[1], dz = to[2] - l.eye[2], long = Math.hypot(dx, dy, dz)
            const u = ((x - l.eye[0]) * dx + (y - l.eye[1]) * dy + (z - l.eye[2]) * dz) / (long * long)
            if (u < sight.near || u > sight.far) continue
            const wide = sight.clear + (l.round ? (l.round[k] ?? 0) * u : k < l.core ? sight.cone * u * long : 0)
            if (Math.hypot(x - l.eye[0] - dx * u, y - l.eye[1] - dy * u, z - l.eye[2] - dz * u) >= reach + wide) continue
            if (l.eye[2] + dz * u - top >= wide) continue
            if (!found.has(`${mesh.id}:${i}:${l.from}:${l.until}`)) found.set(`${mesh.id}:${i}:${l.from}:${l.until}`, { mesh, at: i, from: l.from, until: l.until, reach, x, y, up: z })
            break
          }
        }
      }
    }
    hidden.push(...found.values())
  }

  // THE DUST OF THE OLD STANDS ON EACH THING'S OWN BREAK (WreckMake.standDust): the old stands' own list of puffs, read in the order the old stands write it (each
  // pane's first break and the burst of its rest, four each; then each pillar's four at the break, the two of smoke off a hot face, the five where its top lands).
  const ownBorn = new Map<string, { thing: 'pillar' | 'pane'; index: number; born: number | null }>()
  if (make.standDust) {
    const list = own[0]?.stands.puffs, told = make.standDust
    if (make.smoke !== 'runs' || make.dust?.thin || !list) throw new Error('wreck body: the stands\' dust on its own break wants the smoke on the running frame, no thinned dust and a pane')
    let k = 0
    // (`per`: how many times as fast that pillar's top falls, WreckMake.tops: the dust where it lands comes that much sooner after the break, with the top.)
    const take = (thing: 'pillar' | 'pane', index: number, on: number | null | 'none' | undefined, from: number, smoke: boolean, exact: boolean, per = 1): void => {
      const p = list[k++]?.puff
      if (!p || p.smoke !== smoke || (exact ? p.born !== from : p.born < from)) throw new Error('wreck body: the dust of the old stands is not made as read')
      if (smoke || on === null || on === undefined) return
      const key = puffKey(p.x, p.y, p.z, p.size, false, p.seed, p.far)
      if (ownBorn.has(key)) throw new Error('wreck body: two puffs of the old stands are alike')
      ownBorn.set(key, { thing, index, born: on === 'none' ? null : on + (p.born - from) / per })
    }
    for (const g of paneCuts()) for (const [old, on] of [[g.shot, told.panes[g.index]?.first], [g.blown, told.panes[g.index]?.again]] as const) if (Number.isFinite(old)) for (let j = 0; j < 4; j++) take('pane', g.index, on, old, false, true)
    for (const c of pillarCuts()) {
      const on = told.pillars[c.index]
      for (let j = 0; j < 4; j++) take('pillar', c.index, on, c.born, false, true)
      if (c.how === 'cut') for (let j = 0; j < 2; j++) take('pillar', c.index, on, c.born, true, false)
      for (let j = 0; j < 5; j++) take('pillar', c.index, on, c.born, false, false, quick[inner.bodies.findIndex((x) => x.c.index === c.index)] ?? 1)
    }
    if (k !== list.length) throw new Error('wreck body: the old stands have dust that is not read')
  }
  const loose = ownBorn.size ? (at: THREE.BufferAttribute, life: THREE.BufferAttribute, i: number): boolean => ownBorn.has(puffKeyAt(at, life, i)) : null
  if (make.groups && make.groups.length) groupBodies = makeGroupBodies(seed, kit, into, wounds.object, { groups: make.groups, turn: make.sweep === 'left-first' ? turnSweepRound : null, pieceDim, loose })
  if (make.smoke === 'runs') {
    const theirs = groupBodies ? groupBodies.bodies.map((b) => smokeRuns(b.object)) : [], mine = smokeRuns(wounds.object)
    if (!mine.length || theirs.some((l) => !l.length)) throw new Error('wreck body: no smoke of the old film is found to run')
    lags = { mine, theirs }
  }
  // Each such puff marked in this body's own shapes, and this body's dust told to read the mark.
  const standDust: { thing: 'pillar' | 'pane'; index: number; born: number | null; x: number; y: number; z: number }[] = []
  let owns: { value: number }[] = []
  if (ownBorn.size) {
    const seen = new Set<unknown>()
    wounds.object.traverse((o) => {
      const g = (o as THREE.Mesh).geometry as THREE.InstancedBufferGeometry | undefined
      const life = g?.getAttribute?.('aLife') as THREE.BufferAttribute | undefined, at = g?.getAttribute?.('aAt') as THREE.BufferAttribute | undefined
      if (!g || !g.isInstancedBufferGeometry || !life || !at || life.itemSize !== 4 || !g.getAttribute('aWay') || seen.has(g)) return
      seen.add(g)
      const mark = new Float32Array(life.count * 2)
      for (let i = 0; i < life.count; i++) {
        const mine = ownBorn.get(puffKeyAt(at, life, i))
        if (!mine) continue
        mark[i * 2] = 1; mark[i * 2 + 1] = mine.born ?? NO_BIRTH
        standDust.push({ ...mine, x: at.getX(i), y: at.getY(i), z: at.getZ(i) })
      }
      g.setAttribute('aOwn', new THREE.InstancedBufferAttribute(mark, 2))
    })
    owns = dustOwn(wounds.object)
    if (!standDust.length || !owns.length) throw new Error('wreck body: no dust of the old stands is found in the old wounds')
  }

  return {
    object: wounds.object,
    pose,
    groups: groupBodies,
    rides: rides.map((r) => ({ heap: r.heap, index: r.index, lo: r.lo, rest: r.rest, pieces: r.parts.flatMap((p) => p.at.map((at) => ({ mesh: p.mesh, at }))) })),
    fliers: fliers.map((f) => ({ mesh: f.mesh, at: f.at, after: f.after, x: f.x, y: f.y, born: f.born, rest: f.rest, long: f.long })),
    hidden: hidden.map((h) => ({ ...h })),
    lowered: lowered.map((h) => ({ ...h, down: [h.down[0], h.down[1], h.down[2]] as const })),
    cracks,
    standDust,
    dispose(): void { groupBodies?.dispose(); wounds.dispose(); for (const c of cracks) c.dispose(); for (const o of own) o.stands.dispose() }
  }
}
