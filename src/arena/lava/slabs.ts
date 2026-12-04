// The nine floor slabs of the boss arena as bodies, for the film only: the pose of each by film frame (how far it is lifted, how far it is tilted about two axes) and which slab holds a point of the page.
// Pure functions of the film frame, read from the cue table and the list of breaks (and, for the machine's landing alone, of the fight's own count of that frame,
// src/film-clock.ts). With no film frame every slab lies at rest: the live site and every still read rest.
// What rides on a slab (a mark, a crater, the arrow, a stump) asks slabAt for its slab once and slabMatrix or slabCarry for where the slab has taken it.
import * as THREE from 'three'
import { CUE, SCENE, filmFrameNow } from '../../boss/film/cues'
import { FILM_BREAKS } from '../../boss/film/breaks'
import { FIGHT_BEFORE, fightFilm, fightOwn, fileFilm } from '../../film-clock'
import { arrowAt } from '../../boss/film/path'
import { POWER_BURST, POWER_PULSES } from '../../cursor/act/aura'
import { PAGE, SLABS, type Pt } from '../layout'
import { KEEP, offButton, offWalk, walkLine } from '../clear'

// Every number of the motion. Lifts in page px, tilts in radians, times in seconds.
export const SLAB = {
  // How thick a slab is as a body: what shows of its side when it tilts or lifts.
  thick: 64,
  // The slam cracks every slab: a jolt down and back, and what it leaves.
  slam: { jolt: 9, swing: 24, die: 5.5, tilt: 0.012, lift: 5 },
  // The power-up: the floor heaves in rings that run out from this point of the page (where the arrow stands; movable).
  power: { x: 960, y: 800, speed: 1500, heave: 17, swing: 9.5, die: 2.4, lean: 0.03, tilt: 0.008,
    // Each pulse of it pushes the slabs round him outward: the side toward him lifts by this (rad) within `kick` seconds and
    // sinks back at `back` a second; none for a slab whose middle is nearer than the first of `near` (px; his own), whole from
    // the second, less with distance and none past `reach`. `keeps`: the share of one pulse's tilt that every pulse leaves for good.
    pulse: 0.085, kick: 0.17, back: 2.6, near: [120, 300] as readonly [number, number], reach: 1000, keeps: 0.12 },
  // The second stage: the dome of heat runs out from the boss and leaves the slabs leaning away from it.
  dome: { x: 960, y: 548, speed: 2200, heave: 12, swing: 13, die: 3.2, tilt: 0.02 },
  // The floor breaks up slab by slab, and stays so. Each row: the cue it answers and how long after (s), how long it takes (s), how far it
  // tilts (rad), which side goes up (`to`: degrees off the line toward the boss) and how far it is lifted (page px; negative: it sinks
  // into the lake). By the last volley six tilt and two of them have sunk.
  wreck: [
    { slab: 'top-right', cue: 'STAGE2', after: 0.5, takes: 1.0, tilt: 0.085, to: 30, lift: 7 },
    { slab: 'left', cue: 'STAGE2', after: 1.1, takes: 1.1, tilt: 0.075, to: -40, lift: 5 },
    { slab: 'top', cue: 'GALLOP', after: 0.2, takes: 1.0, tilt: 0.06, to: 160, lift: 4 },
    { slab: 'right', cue: 'BEAMS3', after: 0.1, takes: 0.9, tilt: 0.2, to: 10, lift: 16 },
    { slab: 'bottom-left', cue: 'BEAMS3', after: 0.5, takes: 0.9, tilt: 0.17, to: -25, lift: 14 },
    { slab: 'top-left', cue: 'BEAMS3', after: 0.3, takes: 1.4, tilt: 0.1, to: 150, lift: -20 },
    { slab: 'bottom-right', cue: 'BEAMS3', after: 0.7, takes: 1.1, tilt: 0.12, to: 200, lift: -24 }
  ] as readonly { slab: string; cue: 'STAGE2' | 'GALLOP' | 'BEAMS3'; after: number; takes: number; tilt: number; to: number; lift: number }[],
  // The one that rides the flow: carried this far over the page (px, y down) and turned (rad) in `over` seconds.
  rides: { slab: 'left', cue: 'BEAMS3' as const, after: 0.2, over: 5, x: -30, y: 24, turn: 0.06 },
  // The fall: the middle slab breaks free under the boss and tilts like a floe; the rest jolt. It stays standing ground:
  // it rides a little higher than it lay (`sink` below 0), and its side toward `up` (a direction on the page, y down:
  // toward the Submit button and the hero's way to it) is the high one.
  // `tilt` outweighs the lean the power-up left in the slab, wherever the film's path puts the arrow at the burst: with the camera helper's
  // arrowAt mend (the arrow's feet, not its tip) the two all but cancelled at DOWN and the slab lay flat under the falling boss.
  fall: { sink: -7, tilt: 0.06, up: [0.35, 0.94] as readonly [number, number], takes: 0.45, jolt: 8, swing: 17, die: 4 },
  // The strike: the boss's belly comes down flat on the middle slab at the cue DOWN. The slab is driven down and swings
  // back, and the blow runs out through the others.
  strike: { drive: 13, swing: 21, die: 5, jolt: 7, speed: 2400 },
  // The finishing beam: one more jolt through the whole floor.
  fire: { jolt: 10, swing: 20, die: 4.5, speed: 2600 },
  // Once lava stands under them the slabs ride it.
  ride: { lift: 1.3, tilt: 0.0035, slow: 1.1 },
  // The ground of the finish lies flat (the Builder, 3:29 PM MT: the charge figure, the lens, the beam and the cut are built to a flat floor). Every slab
  // that holds the figure's last stand, his walk, the round of `KEEP.clear` about where he kneels, or the fallen button and `button` px round it drops
  // flat and stays so: in `takes` seconds from the boss's fall, falling faster as it goes and stopping hard; the slab the boss comes down on from the
  // frame its belly strikes. `shake`: how far it still shudders as it lands (px); `left`: the share of the beam's jolt it still takes.
  // Where the film rests before the fall both drop from the machine's strike instead (`landing` below).
  flat: { takes: 0.28, quick: 1.6, button: 17, grid: 10, shake: 1.5, swing: 24, die: 6, left: 0.12 },
  // The machine's landing (the Builder's order 674, 5:42 PM MT Dec 3: "the floor's answer belongs ON the strike"). Where the film rests on the frame before the
  // fall while the fight goes on, the hull strikes the ground inside that rest: `ahead` frames of the fight's own count before the frame of the fall comes on the
  // screen. No frame of the file names that moment, so it is counted as the fight counts. On it the ground of the finish begins to drop flat (`flat.takes`), the
  // slab under the hull is driven down (`strike`) and every other slab takes one jolt that runs out at `speed` px a second; all of it dies away so that `still`
  // frames after the strike nothing of it moves any more. Where the film does not rest before the fall (the lengths off) none of this is so: the floor answers
  // the fall and the belly's strike as the file has them.
  // The slab the hull lands on stays whole (the Builder, 9:06 PM MT Dec 3: the four pieces go) and is NOT lowered (9:58 PM MT: the sink is out, the lowered
  // ground does not read). It "keeps Thursday's lean from the strike to the cut and goes level after the cut, out of view" (10:05 PM MT): from the strike
  // it lies exactly as the frame the film rested on left it, takes no jolt and does not ride the lava on, so that the hull's ground neither rises nor
  // sinks, and the ground the torn cannon lands on stays where it lay, above floor level; it drops flat for the finish in the last flat.takes before the
  // frame before the cue DOWN. `hinge` and `lean` (0) are the lowered ground's names, kept so that nothing that imports them breaks; nothing reads them.
  landing: { ahead: 8, still: 18, jolt: 9, swing: 34, die: 5, speed: 9000, hinge: [1180, 440] as readonly [number, number], lean: 0 }
} as const

export interface SlabPose {
  index: number
  // Up out of the floor, page px (negative: sunk).
  lift: number
  // Turned about the page's x axis and about its y axis through `pivot`, radians. In the arena's frame (x right, y up the screen, z toward the eye): tiltX > 0 lifts the slab's upper edge, tiltY > 0 lifts its left edge.
  tiltX: number
  tiltY: number
  // The point the slab turns about: its middle, page px.
  pivot: Pt
  // Carried over the page by the flow (page px, y down) and turned about the upright through `pivot` (rad). 0 for all but the slab
  // that rides.
  slideX: number
  slideY: number
  turn: number
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))
const smooth = (v: number): number => { const k = clamp01(v); return k * k * (3 - 2 * k) }
const hash = (a: number, b = 0): number => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s) }
const since = (frame: number, from: number): number => (frame - from) / SCENE.fps
// A swing that dies: 0 at its start, so no slab ever jumps.
const jolt = (t: number, size: number, swing: number, die: number): number => (t <= 0 ? 0 : size * Math.exp(-t * die) * Math.sin(t * swing))
// Goes a little past and comes back.
const past = (v: number): number => { const k = clamp01(v); const c = 1.6; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2) }

function middleOf(outline: Pt[]): Pt {
  let a = 0, cx = 0, cy = 0
  for (let i = 0; i < outline.length; i++) {
    const p = outline[i]!, q = outline[(i + 1) % outline.length]!
    const k = p.x * q.y - q.x * p.y
    a += k
    cx += (p.x + q.x) * k
    cy += (p.y + q.y) * k
  }
  return { x: cx / (3 * a), y: cy / (3 * a) }
}

// The middle of every slab, page px.
export const SLAB_MIDDLES: readonly Pt[] = SLABS.map((s) => middleOf(s.outline))

const inside = (o: Pt[], x: number, y: number): boolean => {
  let hit = false
  for (let i = 0, j = o.length - 1; i < o.length; j = i++) {
    const a = o[i]!, b = o[j]!
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) hit = !hit
  }
  return hit
}

// Which slab holds a point of the page, 0 to 8 as in SLABS. A point in a seam belongs to the slab whose side of the seam's middle it lies on; a point off the page to the slab nearest to it.
export function slabAt(x: number, y: number): number {
  const px = Math.min(PAGE.w - 0.01, Math.max(0.01, x)), py = Math.min(PAGE.h - 0.01, Math.max(0.01, y))
  for (let i = 0; i < SLABS.length; i++) if (inside(SLABS[i]!.outline, px, py)) return i
  let best = 0, least = Infinity
  SLAB_MIDDLES.forEach((m, i) => {
    const d = Math.hypot(m.x - px, m.y - py)
    if (d < least) { least = d; best = i }
  })
  return best
}

const cracked = SLABS.map((_, i) => FILM_BREAKS.find((b) => b.thing === 'slab' && b.index === i && b.how === 'cracked')?.frame ?? CUE.SLAM)
const blown = FILM_BREAKS.find((b) => b.thing === 'slab' && b.how === 'blown')
const REST: readonly SlabPose[] = SLABS.map((_, i) => ({ index: i, lift: 0, tiltX: 0, tiltY: 0, pivot: SLAB_MIDDLES[i]!, slideX: 0, slideY: 0, turn: 0 }))

// The slabs that hold the ground of the finish, found once from the names of that ground.
let flatSlabs: boolean[] | null = null
export function slabsOfFinish(): readonly boolean[] {
  if (flatSlabs) return flatSlabs
  const F = SLAB.flat, kneel = walkLine().to
  const held = SLABS.map(() => false)
  held[slabAt(KEEP.feet.x, KEEP.feet.y)] = true
  for (let y = F.grid / 2; y < PAGE.h; y += F.grid) for (let x = F.grid / 2; x < PAGE.w; x += F.grid) {
    if (offWalk(x, y) <= F.grid || Math.hypot(x - kneel.x, y - kneel.y) <= KEEP.clear || offButton(x, y) <= F.button) held[slabAt(x, y)] = true
  }
  return (flatSlabs = held)
}
// The machine's strike on the ground, in the fight's own count (src/film-clock.ts), and the count from which the ground lies still; null where the film does not
// rest before the fall. Read from the film's clock: the frames the film rests on the frame before the fall, and the count on which the fall comes on the screen.
export const LANDING: { strike: number; still: number } | null = ((): { strike: number; still: number } | null => {
  const before = CUE.FALL - 1, last = fightFilm(before)
  let first = last
  while (first > last - 100000 && Math.abs(fileFilm(first - 1) - before) < 1e-6) first--
  const rests = last - first
  if (!(rests > 0)) return null
  const strike = fightFilm(CUE.FALL) - FIGHT_BEFORE - Math.min(SLAB.landing.ahead, rests)
  return { strike, still: strike + SLAB.landing.still }
})()
// The seconds since that strike at a film frame (the frame on the screen answers with the count as played, so it runs through the rest), and how much of the
// landing's shaking is left (1 at the strike, 0 from the count the ground lies still). Null where there is no such strike.
function landingAt(frame: number): { s: number; left: number } | null {
  if (!LANDING) return null
  const n = fightOwn(frame) - LANDING.strike
  return { s: n / SCENE.fps, left: 1 - smooth(n / SLAB.landing.still) }
}
// How far a slab has dropped flat at a film frame (0 not at all, 1 flat), and the seconds since it landed (below 0 before). `sinks`: for the slab the hull
// lands on, on the machine's strike, how far it is driven down and still lies so (0 none; it goes back to 0 as the slab comes level for the finish).
function flatAt(index: number, frame: number): { k: number; landed: number; sinks: number } {
  if (!slabsOfFinish()[index]) return { k: 0, landed: -1, sinks: 0 }
  const land = landingAt(frame)
  if (!land) {
    const t = since(frame, blown && index === blown.index ? CUE.DOWN : CUE.FALL)
    return { k: Math.pow(clamp01(t / SLAB.flat.takes), 1.5), landed: t - SLAB.flat.takes, sinks: 0 }
  }
  // Struck down, not let fall: quickest on the strike and slowing to rest, so that what lies across a seam of this ground is torn under the blow and nothing
  // of it jumps as the slab comes to rest (the Builder, 7:27 PM MT Dec 3).
  const k = 1 - Math.pow(1 - clamp01(land.s / SLAB.flat.takes), SLAB.flat.quick)
  if (!(blown && index === blown.index)) return { k, landed: land.s - SLAB.flat.takes, sinks: 0 }
  // The slab the hull lands on is not struck flat (the Builder, 10:05 PM MT Dec 3: "the struck slab keeps Thursday's lean from the strike to the cut and
  // goes level after the cut, out of view; nothing else changes"): it lies as it lay, so that the hull's ground neither rises nor sinks under the fall, and
  // drops flat for the finish in the last flat.takes before the cue DOWN, so that nothing of the ground answers on that cue. (The camera's rows cannot be
  // read here, the slabs load before them: tests/c8s-arena-load. That this stretch lies after the cut of the shot of the strike is held by
  // tests/c8s-arena-slabs, which reads the rows.) `sinks` stays 0: the sink is out.
  // (One frame before that cue: it lies level on the frame before the cue is played, and on the cue nothing moves.)
  const late = Math.pow(clamp01(since(frame, CUE.DOWN - 1) / SLAB.flat.takes + 1), 1.5)
  return { k: late, landed: -1, sinks: 0 }
}

// Where the power-up's rings run out from: the arrow's place at the burst. Asked at first use and kept, never as this module loads:
// the arrow's path (src/boss/film/path) reaches this module through its own imports, and a call made while the modules load would
// meet the path half loaded (the Builder, 7:23 PM MT, as MEASURED by the camera helper).
let powerAt: Pt | null = null
const powerPlace = (): Pt => (powerAt ??= arrowAt(POWER_BURST) ?? { x: SLAB.power.x, y: SLAB.power.y })

// The pose of a slab at a film frame. Frames may be fractions (the shutter's samples). No film frame, or a frame outside the scene: at rest.
export function slabPose(index: number, frame: number | null): SlabPose {
  const rest = REST[index] ?? REST[0]!
  if (frame === null || frame < SCENE.first || frame > SCENE.last) return rest
  const m = rest.pivot
  // The slab the hull lands on lies STILL from the machine's strike until it drops flat for the finish (the Builder, 10:05 PM MT Dec 3: it "keeps
  // Thursday's lean from the strike to the cut"): it is held as the frame the film rested on left it (the frame before the fall), and does not ride the
  // lava on while the hull lies on it. `live` is the frame as it is, for the landing's own clock.
  const live = frame
  if (LANDING && blown && index === blown.index && frame < CUE.DOWN && fightOwn(frame) > LANDING.strike) frame = Math.min(frame, CUE.FALL - 1)
  let lift = 0, tx = 0, ty = 0
  // The slab's own way to lean: one direction on the floor, the same at every frame.
  const own = hash(index, 1) * Math.PI * 2
  const lean = (size: number, towardX: number, towardY: number): void => {
    // To lift the side that looks toward (towardX, towardY) of the page (y down): about the x axis by the y share, about the y axis by the x share.
    tx += size * -towardY
    ty += size * -towardX
  }
  const away = (from: { x: number; y: number }): { x: number; y: number; far: number } => {
    const dx = m.x - from.x, dy = m.y - from.y
    const far = Math.hypot(dx, dy)
    return far < 1 ? { x: Math.cos(own), y: Math.sin(own), far } : { x: dx / far, y: dy / far, far }
  }
  // 1. The slam.
  {
    const t = since(frame, cracked[index]!)
    if (t > 0) {
      const s = SLAB.slam
      lift -= jolt(t, s.jolt, s.swing, s.die)
      const k = smooth(t / 0.25)
      lift += (hash(index, 2) - 0.5) * s.lift * k
      lean(s.tilt * k, Math.cos(own), Math.sin(own))
    }
  }
  // 2. The power-up's rings.
  {
    const p = SLAB.power
    // From where the arrow stands at the burst (the film's path); the point written above only if the path has none.
    const a = away(powerPlace())
    const t = since(frame, POWER_BURST) - a.far / p.speed
    // The pulses: pushed outward from him, each a little less far out, and a little of each stays.
    const share = smooth((a.far - p.near[0]) / (p.near[1] - p.near[0])) * clamp01(1 - (a.far - p.near[1]) / (p.reach - p.near[1]))
    if (share > 0) for (const pulse of [POWER_BURST, ...POWER_PULSES]) {
      const u = since(frame, pulse) - a.far / p.speed
      if (u > 0) lean(p.pulse * share * (smooth(u / p.kick) * Math.exp(-Math.max(0, u - p.kick) * p.back) * (1 - p.keeps) + p.keeps * smooth(u / p.kick)), -a.x, -a.y)
    }
    if (t > 0) {
      lift += jolt(t, p.heave, p.swing, p.die)
      // The side toward the arrow lifts first as the ring passes under.
      lean(jolt(t, p.lean, p.swing, p.die), -a.x, -a.y)
      lean(p.tilt * smooth(t / 0.6), a.x, a.y)
    }
  }
  // 3. The dome of heat.
  {
    const d = SLAB.dome
    const a = away(d)
    const t = since(frame, CUE.STAGE2) - a.far / d.speed
    if (t > 0) {
      lift += jolt(t, d.heave, d.swing, d.die)
      // What it leaves: the side toward the boss stands higher, as if the floor had been pushed up there.
      if (index !== 0) lean(d.tilt * smooth(t / 0.5), -a.x, -a.y)
      // From here on the slab rides the lava.
      const r = SLAB.ride
      const on = smooth(t / 2)
      lift += on * r.lift * Math.sin(t * r.slow + index * 1.7)
      lean(on * r.tilt * Math.sin(t * r.slow * 0.8 + index * 2.9), Math.cos(own + 1), Math.sin(own + 1))
    }
  }
  // 4. The floor breaks up.
  let slideX = 0, slideY = 0, turn = 0
  for (const w of SLAB.wreck) {
    if (w.slab !== SLABS[index]!.id) continue
    const t = since(frame, CUE[w.cue]) - w.after
    if (t <= 0) continue
    const k = past(t / w.takes)
    const a = away(SLAB.dome)
    const c = Math.cos(w.to * (Math.PI / 180)), q = Math.sin(w.to * (Math.PI / 180))
    // At `to` 0 its inner edge stands up out of the floor and its outer edge goes under.
    lean(w.tilt * k, -a.x * c + a.y * q, -a.y * c - a.x * q)
    lift += w.lift * k
  }
  if (SLAB.rides.slab === SLABS[index]!.id) {
    const r = SLAB.rides
    const t = since(frame, CUE[r.cue]) - r.after
    if (t > 0) {
      // It sets off slowly and slows as it runs aground.
      const k = smooth(t / r.over)
      slideX = r.x * k
      slideY = r.y * k
      turn = r.turn * k
    }
  }
  // 5. The fall.
  const land = landingAt(live)
  if (land) {
    // The landing on the strike: every slab that keeps its lean takes one jolt as the blow reaches it, and all of it has died away by the count the ground
    // lies still. A slab that drops flat answers with its drop alone, and the slab under the hull gives way (5c). The slab he stands on takes none (the
    // Builder, 8:13 PM MT Dec 3: "He does not ride it, so his ground must not move against his shoes").
    if (land.s > 0 && land.left > 0) {
      const L = SLAB.landing
      if (!slabsOfFinish()[index] && index !== slabAt(KEEP.stand.x, KEEP.stand.y)) lift += land.left * jolt(land.s - away(SLAB.dome).far / L.speed, L.jolt, L.swing, L.die)
    }
  } else if (blown) {
    const f = SLAB.fall
    const t = since(frame, blown.frame)
    if (t > 0) {
      if (index === blown.index) {
        // It breaks as the legs buckle and gives way for good when the belly strikes.
        const k = 0.3 * past(t / f.takes) + 0.7 * past(since(frame, CUE.DOWN) / f.takes)
        lift -= f.sink * k
        lean(f.tilt * k, f.up[0], f.up[1])
      } else {
        const a = away(SLAB.dome)
        lift += jolt(t - a.far / SLAB.dome.speed, f.jolt, f.swing, f.die)
      }
    }
  }
  // 5b. The belly strikes the middle slab.
  if (!land) {
    const k = SLAB.strike
    const t = since(frame, CUE.DOWN)
    if (blown && index === blown.index) lift -= jolt(t, k.drive, k.swing, k.die)
    else lift += jolt(t - away(SLAB.dome).far / k.speed, k.jolt, k.swing, k.die)
  }
  // 5c. The ground of the finish drops flat, shudders once as it lands, and lies still.
  const flat = flatAt(index, live)
  if (flat.k > 0) {
    lift *= 1 - flat.k
    tx *= 1 - flat.k
    ty *= 1 - flat.k
    lift -= (land ? land.left : 1) * jolt(flat.landed, SLAB.flat.shake, SLAB.flat.swing, SLAB.flat.die)
  }
  if (flat.sinks > 0) {
    // The slab the hull lands on, driven down by the strike as a door on its hinge (SLAB.landing): its high side looks to the hinge, and the hinge stays
    // at floor level.
    const h = SLAB.landing.hinge, far = Math.hypot(h[0] - m.x, h[1] - m.y), by = SLAB.landing.lean * flat.sinks
    lean(by, (h[0] - m.x) / far, (h[1] - m.y) / far)
    lift -= Math.sin(by) * far
  }
  // 6. The finishing beam.
  {
    const f = SLAB.fire
    const a = away(SLAB.dome)
    lift += jolt(since(frame, CUE.FIRE) - a.far / f.speed, f.jolt, f.swing, f.die) * (1 - (1 - SLAB.flat.left) * flat.k)
  }
  return { index, lift, tiltX: tx, tiltY: ty, pivot: m, slideX, slideY, turn }
}

// The same for the picture now being drawn: rest whenever it is not a frame of the real film.
export const slabPoseNow = (index: number): SlabPose => slabPose(index, filmFrameNow())

const turnX = new THREE.Matrix4(), turnY = new THREE.Matrix4(), turnZ = new THREE.Matrix4(), move = new THREE.Matrix4()

// The pose as a matrix in the arena's own frame (x = page x - 960, y = 540 - page y, z = 0 on the floor, page px): it takes a point of the slab at rest to where the slab has carried it.
export function slabMatrix(index: number, frame: number | null, out = new THREE.Matrix4()): THREE.Matrix4 {
  const p = slabPose(index, frame)
  const cx = p.pivot.x - PAGE.w / 2, cy = PAGE.h / 2 - p.pivot.y
  out.makeTranslation(cx + p.slideX, cy - p.slideY, p.lift)
  out.multiply(turnZ.makeRotationZ(p.turn)).multiply(turnX.makeRotationX(p.tiltX)).multiply(turnY.makeRotationY(p.tiltY)).multiply(move.makeTranslation(-cx, -cy, 0))
  return out
}

const carried = new THREE.Vector3(), carry = new THREE.Matrix4()
// Where the floor has carried a point of the page (page px, `z` above the floor at rest): the point in the arena's frame, and the slab it rides.
export function slabCarry(x: number, y: number, frame: number | null, z = 0): { x: number; y: number; z: number; slab: number } {
  const slab = slabAt(x, y)
  carried.set(x - PAGE.w / 2, PAGE.h / 2 - y, z).applyMatrix4(slabMatrix(slab, frame, carry))
  return { x: carried.x, y: carried.y, z: carried.z, slab }
}
