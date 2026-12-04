// The ground of the finish: what the finishing blast scorches, the chips of ceramic it throws out, the smoke that stands over it after, and the arena's answer to the cold light of the beam.
// Everything is a function of the view and of the seed. The scorch is painted out of sight, a few rows a frame, while the arrow charges.
import * as THREE from 'three'
import type { BossView } from '../boss/view'
import type { Emitter } from '../real/types'
import { clamp01, rise, rnd } from './change'
import { ROOM, SCORCHED, type Wounds } from './ground'
import { ARENA, PAGE, PANES, PILLARS } from './layout'
import { softDot, type Kit } from './props'
import { room } from '../post/look'
import { SCORCH, aimOf, beamOf, beamShadow, chipsOf, lineKeyOf, paintScorch, scorchFrom, scorchOf, scorchReach, type BeamLight, type BlastLine, type Chip, type Scorch } from './scorch'
import { HEAD, struck } from '../boss/look1/pose'
import { STANDS, brokenBy } from './solids'
import { lumpGeometry } from './wreck'
import { offButton } from './clear'
import { filmFrameNow } from '../boss/film/cues'
import { roomDayNow, roomLightNow } from './roomlight'
import { makeAfterBlast, wispsLeft } from './afterblast'

const wx = (x: number): number => x - PAGE.w / 2
const wy = (y: number): number => PAGE.h / 2 - y

// The seconds over which the scorch is painted ahead, from the boss's fall on, while the line to it lies still; and the seconds after the fire in which what is still missing is painted. The burn shows once it is all there, and never before the head strikes.
const AHEAD = 1.6
const LATE = 0.4
// Two calls further apart than this are not one run of the page: the picture is then painted at once.
const APART = 0.5
// How long a chip flies, as a share of the blast.
const CHIP_FLIGHT = 0.16
const COLUMNS = 4
// The film's wisps thin out as the day comes back after the boss is gone (the Builder, 3:47 AM MT Dec 1: by day they read as a hard pale cone, not as smoke).
// day: how much of a wisp is left in full daylight; curve: the power of the room's light (1 dusk to 0 day) by which they go, so that they are thin well before the day is whole.
// Only the film: the page's own wisps are as they were.
export const WISP_DAY = { day: 0.12, curve: 6 } as const
export const wispDay = (light: number): number => WISP_DAY.day + (1 - WISP_DAY.day) * Math.pow(clamp01(light), WISP_DAY.curve)
// Up the screen and a little to the left, as everything that stands in the picture leans.
const UP = Math.atan2(ARENA.lean, ARENA.leanX) - Math.PI / 2

export type BeamDriver = (view: BossView) => BeamLight | null

export interface Finish { object: THREE.Group; pose(view: BossView, light?: (e: Emitter) => void, beam?: BeamDriver, upright?: number): void; dispose(): void }

// A wisp of smoke as it is drawn: its middle in page px (the lean of its height taken in), its height off the ground, its size, its turn and its strength.
export interface Wisp { x: number; y: number; z: number; size: number; turn: number; thick: number }

// Where no smoke is drawn in the last moment: the box of the figure that walks to the button, in px round the spot it stands on, and the px beyond it over which a wisp comes back to its whole strength.
export const WISP_CLEAR = { x0: -110, y0: -180, x1: 120, y1: 80, soft: 90 }

// How much of a wisp is left beside the figure: none where its picture reaches the figure's box, all of it `soft` px away.
export function wispShare(w: { x: number; y: number; size: number }, fig: { x: number; y: number } | null): number {
  if (!fig) return 1
  const dx = Math.max(fig.x + WISP_CLEAR.x0 - w.x, 0, w.x - (fig.x + WISP_CLEAR.x1))
  const dy = Math.max(fig.y + WISP_CLEAR.y0 - w.y, 0, w.y - (fig.y + WISP_CLEAR.y1))
  const k = clamp01((Math.hypot(dx, dy) - w.size * 0.95) / WISP_CLEAR.soft)
  return k * k * (3 - 2 * k)
}

// (The Builder, 5:51 PM MT: the soot star round the fallen button is the ground's own scorch; its look by day in the film goes toward the approved picture, a burn round the button
// along the beam's line, not a black star.) Film only: as the film's day comes back after the blast (the sky helper's roomDayNow, 0 whenever no film frame is drawn) the soot
// farther than `line` px from the trench's line and `button` px from the button's box thins to `left` of itself; inside those it stays. On the live site the scorch is as it was.
// (The Builder, 6:45 PM MT: the band widest at the button, running out to a point at each end along the beam's line.) `line`: the band's half width at its ends and at the button; `reach`: px before the button and after it over which it runs out.
export const DAY_SCORCH = { line: [60, 212], reach: [340, 640], button: [30, 130], left: 0.22, steps: 16 } as const
// (The Builder, Dec 1, on the wiring helper's switch-off sheet of film frame 10250: "Inside the reach of the wreck ground only the wreck
// ground may be seen: no tan wash through it, no orange smudge of yours on it. At its edge your scorch may stay as a soft grey brown
// fall-off of soot, at most about 80 film px wide, without orange smudges, and no bare white gap may open between the two.") Film
// only, by the same day: the scorch is cut by the reach of the wreck helper's ground. `under`: px the soot still runs in under that
// ground's edge, so that no bare gap opens; `edge`: px outside it over which the soot falls off to nothing; `cell`: px of the grid the
// distance to that edge is measured on. Its embers and its relief go with it, and no ember of it glows by day anywhere.
// (Page px. MEASURED on film frame 10250: the Submit button, 177 px of the page, is about 380 px of the film's picture wide there, so
// 36 px of the page are about 77 px of the film.)
// `standIn`: until the wreck helper exports the reach of its ground as one mask, the reach is taken as this share of the day's band
// along the beam's line (DAY_SCORCH.line and reach, which follow that ground's own band), with a smooth edge; the true one is broken.
// `share`: how much of the cut is made, 0 to 1. HELD AT 0 (the arena helper, Dec 2 07:27Z): MEASURED on film frames 10128 and 10166
// against the join cb4be3a6, the cut lightens the ground in the 10 px ring round the arrow by up to 142 levels (726 and 525 px over 8)
// and under the button's housing (60 and 68 px), and with the cut off those counts are 0. The Builder, Dec 2 03:57Z: in his ring "the
// ground there at most 8 levels lighter than the join's"; change note 013, item 14: nothing changes in the walk, the landing or the
// press. The cut waits for the wreck helper's mask and the Builder's word; the one number to raise then.
export const WRECK_CUT = { under: 12, edge: 36, cell: 4, standIn: 0.86, share: 0 } as const
// How much of the scorch's soot is left by full day at `d` px from the edge of the wreck ground's reach (under 0: inside it).
export function wreckCut(d: number): number {
  const soft = (a: number, b: number, x: number): number => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u) }
  return d <= 0 ? soft(-WRECK_CUT.under, 0, d) : 1 - soft(0, WRECK_CUT.edge, d)
}
// How far each cell of a grid lies from the edge of the cells that are `inside`, in cells: under 0 inside. (Two sweeps each way, the
// steps 1 and the diagonal's 1.4: near enough for a feather.)
export function edgeFar(inside: Uint8Array, w: number, h: number): Float32Array {
  const far = (of: number): Float32Array => {
    const d = new Float32Array(w * h)
    for (let n = 0; n < w * h; n++) d[n] = inside[n] === of ? 0 : 1e6
    const pull = (n: number, m: number, by: number): void => { if (d[m]! + by < d[n]!) d[n] = d[m]! + by }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const n = j * w + i
      if (i > 0) pull(n, n - 1, 1)
      if (j > 0) { pull(n, n - w, 1); if (i > 0) pull(n, n - w - 1, 1.4142); if (i < w - 1) pull(n, n - w + 1, 1.4142) }
    }
    for (let j = h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) {
      const n = j * w + i
      if (i < w - 1) pull(n, n + 1, 1)
      if (j < h - 1) { pull(n, n + w, 1); if (i < w - 1) pull(n, n + w + 1, 1.4142); if (i > 0) pull(n, n + w - 1, 1.4142) }
    }
    return d
  }
  const out = far(1), into = far(0), d = new Float32Array(w * h)
  for (let n = 0; n < w * h; n++) d[n] = inside[n] ? -(into[n]! - 0.5) : out[n]! - 0.5
  return d
}
// (The Builder, 2:28 PM MT: grey wisps stood over the fallen Submit button on film frame 10100.) In the film no wisp is drawn over the button either:
// none where its picture reaches the button's box (the one box, SIZE.button, read through the arena's offButton) or the `top` px the button stands over the floor, all of it `soft` px further off.
// Film only: on the live site every wisp is as it was.
export const WISP_BUTTON = { top: 17, soft: 50 } as const
export function wispOffButton(w: { x: number; y: number; size: number }): number {
  if (filmFrameNow() === null) return 1
  const k = clamp01((offButton(w.x, w.y) - w.size * 0.95 - WISP_BUTTON.top) / WISP_BUTTON.soft)
  return k * k * (3 - 2 * k)
}

// The wisps over a scorch at a time: thin columns that stand over the burn and on the middle line of the trench. `strong` is 0 to 1; `fig` is where the figure of the last moment stands, or null.
export function wispsOf(s: Scorch, seed: number, t: number, strong: number, fig: { x: number; y: number } | null, each: (w: Wisp) => void): void {
  const n = Math.floor(SCORCH.smoke / COLUMNS)
  const w: Wisp = { x: 0, y: 0, z: 0, size: 0, turn: 0, thick: 0 }
  for (let c = 0; c < COLUMNS; c++) {
    const along = c < 2 ? s.at + (0.1 + 0.6 * rnd(seed, 460, c)) * SCORCH.burn : s.at * (0.2 + 0.2 * rnd(seed, 461, c))
    const across = (rnd(seed, 462, c) - 0.5) * (c < 2 ? SCORCH.burn * 1.3 : SCORCH.half * 0.1)
    const x = s.sx + s.ux * along - s.uy * across, y = s.sy + s.uy * along + s.ux * across
    const period = 2.6 + 1.2 * rnd(seed, 463, c)
    for (let j = 0; j < n; j++) {
      const g = (((t / period + j / n + rnd(seed, 464, c)) % 1) + 1) % 1
      // Thin smoke: the two over the burn stand a little taller than the wisps along the trench.
      const big = c < 2 ? 1 : 0
      w.size = 12 + (56 + 22 * big) * g
      w.z = 8 + (230 + 70 * big) * g
      w.x = x + 16 * g * Math.sin(t * 1.3 + c * 2.1 + g * 5) + ARENA.leanX * w.z
      w.y = y - ARENA.lean * w.z
      w.turn = UP + 0.5 * (rnd(seed, 465, c * 8 + j) - 0.5)
      w.thick = (0.3 + 0.05 * big) * strong * Math.sin(Math.PI * Math.sqrt(g)) * (1 - g) ** 1.2 * wispShare(w, fig) * wispOffButton(w)
      each(w)
    }
  }
}

export function makeFinish(seed: number, kit: Kit, wounds: Wounds): Finish {
  const PANE = { colour: kit.glass.color.clone(), coat: kit.glass.clearcoat, shine: kit.glass.specularIntensity }
  const root = new THREE.Group()
  root.name = 'arena-finish'
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3()
  const lean = ARENA.lean, leanX = ARENA.leanX

  const lump = lumpGeometry(seed + 7)
  const broken = [kit.tooth, kit.shard].map((m) => ({ m, colour: m.color.clone() }))
  const chips = new THREE.InstancedMesh(lump, kit.chip, SCORCH.chips)
  chips.name = 'arena-chips'
  chips.count = 0
  chips.visible = false
  chips.frustumCulled = false
  chips.castShadow = true
  chips.receiveShadow = true
  chips.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  chips.userData.small = 'count'
  chips.userData.endsAtSlab = true
  root.add(chips)

  // Wisps of smoke: grey, lighter than the black they stand over and darker than the white beside it. Each has its own strength.
  const plane = new THREE.PlaneGeometry(1, 1)
  const fade = new THREE.InstancedBufferAttribute(new Float32Array(SCORCH.smoke), 1)
  fade.setUsage(THREE.DynamicDrawUsage)
  plane.setAttribute('arenaFade', fade)
  const dot = softDot()
  const smokeStuff = new THREE.MeshBasicMaterial({ map: dot, color: new THREE.Color(0.42, 0.42, 0.43), transparent: true, depthWrite: false, toneMapped: false, fog: false })
  smokeStuff.onBeforeCompile = (shader) => {
    shader.vertexShader = 'attribute float arenaFade;\nvarying float vArenaFade;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvArenaFade = arenaFade;')
    shader.fragmentShader = 'varying float vArenaFade;\n' + shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n\tdiffuseColor.a *= vArenaFade;')
  }
  smokeStuff.customProgramCacheKey = () => 'arena-wisps'
  const smoke = new THREE.InstancedMesh(plane, smokeStuff, SCORCH.smoke)
  smoke.name = 'arena-wisps'
  smoke.count = 0
  smoke.visible = false
  smoke.frustumCulled = false
  smoke.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  smoke.userData.small = 'count'
  smoke.renderOrder = 5
  root.add(smoke)

  // The smoke of the scorched ground after the blast, in the film only (change note 013, item 13).
  // Built at the first frame of the film and not before: a plain arena, with nothing said, holds no body of it (the wiring helper,
  // 4:09 AM MT Dec 2: 90 more bodies stood in a plain makeArena()).
  let after: ReturnType<typeof makeAfterBlast> | null = null

  // The shadows the beam throws: what is drawn is the light they leave, laid over the ground by multiplying.
  const QUADS = STANDS.length
  const shadowPos = new Float32Array(QUADS * 18)
  const shadowCol = new Float32Array(QUADS * 18)
  const shadowGeo = new THREE.BufferGeometry()
  const shadowAt = new THREE.BufferAttribute(shadowPos, 3)
  const shadowTint = new THREE.BufferAttribute(shadowCol, 3)
  shadowAt.setUsage(THREE.DynamicDrawUsage)
  shadowTint.setUsage(THREE.DynamicDrawUsage)
  shadowGeo.setAttribute('position', shadowAt)
  shadowGeo.setAttribute('color', shadowTint)
  const shadowStuff = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, depthWrite: false, depthFunc: THREE.GreaterDepth, toneMapped: false, side: THREE.DoubleSide })
  const shadows = new THREE.Mesh(shadowGeo, shadowStuff)
  shadows.name = 'arena-beam-shadows'
  shadows.frustumCulled = false
  shadows.visible = false
  shadows.renderOrder = 3
  // It lies a hair under the top of the slabs and is drawn only where something lies over it: on the ceramic and on what stands on it, never down in a seam or a hole, whose light a shadow cannot dim.
  shadows.position.z = -1.4
  shadows.userData.endsAtSlab = true
  root.add(shadows)

  let job: { key: string; s: Scorch; next: number; j1: number; done: boolean } | null = null
  let aimedLast = ''
  let last: BlastLine | null = null
  let chipsKey = ''
  let chipList: Chip[] = []
  const W = SCORCHED.w, H = SCORCHED.h

  let seenAt = -Infinity
  // Paints rows of the scorch of a line: `more` of them as a share of all, or as many as bring the share painted up to `upTo` (1: all that is left).
  const paint = (line: BlastLine, more: number, upTo = 0): void => {
    const key = lineKeyOf(line)
    if (!job || job.key !== key) {
      // Another line: the picture is wiped where the old one lay.
      if (job) {
        const r = scorchReach(job.s, W, H)
        for (let j = r.j0; j <= r.j1; j++) wounds.scorchData.fill(0, (j * W + r.i0) * 4, (j * W + r.i1 + 1) * 4)
      }
      const s = scorchFrom(line)
      const r = scorchReach(s, W, H)
      job = { key, s, next: r.j0, j1: r.j1, done: false }
    }
    if (job.done) return
    const j0 = scorchReach(job.s, W, H).j0
    const rows = job.j1 - j0 + 1
    const to = upTo >= 1 ? job.j1 + 1 : Math.min(job.j1 + 1, Math.max(job.next + Math.ceil(rows * more), j0 + Math.ceil(rows * upTo)))
    if (to > job.next) paintScorch(wounds.scorchData, W, H, job.s, seed, job.next, to)
    job.next = to
    if (to > job.j1) {
      job.done = true
      wounds.scorch.needsUpdate = true
    }
  }

  // The soot by day (see DAY_SCORCH): the scorch's soot as it was painted, kept aside, and the picture's soot written anew from it at each step of the day.
  // (And by the wreck ground's reach, see WRECK_CUT: its relief and its embers are kept aside as well, and the distance to that reach's edge.)
  let sootOf: Uint8Array | null = null, sootKey = '', sootDay = 0
  let reliefOf: Uint8Array | null = null, emberOf: Uint8Array | null = null, wreckFar: Float32Array | null = null, farW = 0, farH = 0
  const dayScorch = (day: number): void => {
    if (!job || !job.done) return
    if (sootKey !== job.key) { sootOf = reliefOf = emberOf = null; wreckFar = null; sootDay = 0; sootKey = job.key }
    const q = Math.round(clamp01(day) * DAY_SCORCH.steps)
    if (q === sootDay) return
    const r = scorchReach(job.s, W, H), s = job.s, data = wounds.scorchData
    const wide = r.i1 - r.i0 + 1
    if (!sootOf) {
      sootOf = new Uint8Array(wide * (r.j1 - r.j0 + 1))
      reliefOf = new Uint8Array(sootOf.length)
      emberOf = new Uint8Array(sootOf.length)
      for (let j = r.j0, n = 0; j <= r.j1; j++) for (let i = r.i0; i <= r.i1; i++, n++) { const at = (j * W + i) * 4; sootOf[n] = data[at]!; reliefOf[n] = data[at + 1]!; emberOf[n] = data[at + 2]! }
    }
    const k = q / DAY_SCORCH.steps, L = DAY_SCORCH.line, B = DAY_SCORCH.button
    const soft = (a: number, b: number, x: number): number => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u) }
    // How much of the soot the day leaves at a place of the page, by the band along the beam's line and the button's box.
    // The band along the beam's line at a place of the page: px from the line, and the band's half width there.
    const bandOf = (x: number, y: number): { off: number; half: number } => {
      const along = Math.max(0, Math.min(s.end, (x - s.sx) * s.ux + (y - s.sy) * s.uy))
      const from = (x - s.sx) * s.ux + (y - s.sy) * s.uy - s.at
      return { off: Math.hypot(x - s.sx - s.ux * along, y - s.sy - s.uy * along), half: L[0] + (L[1] - L[0]) * Math.max(0, 1 - Math.abs(from) / (from < 0 ? DAY_SCORCH.reach[0] : DAY_SCORCH.reach[1])) ** 1.3 }
    }
    const keepAt = (x: number, y: number): number => { const b = bandOf(x, y); return Math.max(1 - soft(b.half * 0.45, b.half, b.off), 1 - soft(B[0], B[1], offButton(x, y))) }
    // The reach of the wreck helper's ground. A STAND-IN until that helper exports its mask (the Builder: "until they are there, build
    // the cut against a stand-in mask and say so on the sheet"): see WRECK_CUT.standIn. The one line to change when the mask is there.
    const inWreck = (x: number, y: number): boolean => { const b = bandOf(x, y); return b.off < b.half * WRECK_CUT.standIn }
    const C = WRECK_CUT.cell
    if (!wreckFar) {
      farW = Math.ceil(wide / C) + 2
      farH = Math.ceil((r.j1 - r.j0 + 1) / C) + 2
      const inside = new Uint8Array(farW * farH)
      for (let b = 0; b < farH; b++) for (let a = 0; a < farW; a++) inside[b * farW + a] = inWreck((r.i0 + (a - 0.5) * C) * (PAGE.w / W), PAGE.h - (r.j0 + (b - 0.5) * C) * (PAGE.h / H)) ? 1 : 0
      wreckFar = edgeFar(inside, farW, farH)
    }
    const pagePx = C * (PAGE.w / W)
    for (let j = r.j0, n = 0; j <= r.j1; j++) {
      const y = PAGE.h - (j + 0.5) * (PAGE.h / H)
      for (let i = r.i0; i <= r.i1; i++, n++) {
        const was = sootOf[n]!
        if (!was && !reliefOf![n] && !emberOf![n]) continue
        const x = (i + 0.5) * (PAGE.w / W)
        const keep = keepAt(x, y)
        // How far from the edge of the wreck ground's reach, px: read between the four cells round the place.
        const ga = (i - r.i0 + 0.5) / C + 0.5, gb = (j - r.j0 + 0.5) / C + 0.5
        const a0 = Math.min(farW - 2, Math.floor(ga)), b0 = Math.min(farH - 2, Math.floor(gb)), fa = ga - a0, fb = gb - b0, at0 = b0 * farW + a0
        const d = ((wreckFar[at0]! * (1 - fa) + wreckFar[at0 + 1]! * fa) * (1 - fb) + (wreckFar[at0 + farW]! * (1 - fa) + wreckFar[at0 + farW + 1]! * fa) * fb) * pagePx
        const cut = 1 - k * WRECK_CUT.share * (1 - wreckCut(d))
        const at = (j * W + i) * 4
        data[at] = Math.round(was * (1 - (1 - DAY_SCORCH.left) * (1 - keep) * k) * cut)
        data[at + 1] = Math.round(reliefOf![n]! * cut)
        // Its embers stay as they are by day (the Builder, 5:52 AM MT Dec 2: nothing changes in the walk, the landing or the press).
        data[at + 2] = Math.round(emberOf![n]! * cut)
      }
    }
    wounds.scorch.needsUpdate = true
    sootDay = q
  }

  const pose = (view: BossView, light?: (e: Emitter) => void, beam?: BeamDriver, upright = 0): void => {
    const t = view.time
    if (view.finish) last = { x0: view.finish.x0, y0: view.finish.y0, x1: view.finish.x1, y1: view.finish.y1 }
    const burnt = scorchOf(view, last)
    const aim = burnt ? null : aimOf(view)
    const flowing = Math.abs(t - seenAt) < APART
    const step = flowing ? Math.max(0, t - seenAt) : 0
    seenAt = t
    if (burnt) paint(burnt.line, 0, view.finish && flowing ? clamp01((t - view.finish.firedAt) / LATE) : 1)
    else if (aim) {
      // A line that still moves is not painted: the work starts once it has lain still from one call to the next.
      const key = lineKeyOf(aim)
      if (key === aimedLast) paint(aim, step / AHEAD)
      aimedLast = key
    }
    const waits = !!view.finish && !((view.boss.gone ?? 0) > 0) && t - view.finish.firedAt < HEAD[HEAD.pace]
    const share = burnt && job?.done && !waits ? (view.finish ? struck(burnt.share) : burnt.share) : 0
    wounds.burn.value.set(share, (1 + 1.4 * Math.sqrt(Math.max(0, Math.sin(Math.PI * share)))) * (SCORCH.dim + (1 - SCORCH.dim) * Math.exp(-(view.boss.goneFor ?? 0) / SCORCH.cool)))
    dayScorch(filmFrameNow() === null ? 0 : roomDayNow())

    // The chips: thrown out as the front passes, then they lie.
    let nChips = 0
    if (burnt && share > 0 && job) {
      if (chipsKey !== job.key) {
        chipList = chipsOf(job.s, seed)
        chipsKey = job.key
      }
      for (let i = 0; i < chipList.length; i++) {
        const c = chipList[i]!
        const f = clamp01((share * 1.12 - c.when) / CHIP_FLIGHT)
        if (f <= 0) continue
        const out = 1 - (1 - f) * (1 - f)
        const z = c.size * 0.3 + Math.sin(Math.PI * f) * (14 + 44 * rnd(seed, 450, i))
        e.set((1 - f) * (3 + 5 * rnd(seed, 451, i)) + rnd(seed, 452, i) * 6, (1 - f) * 4 * rnd(seed, 453, i) + rnd(seed, 454, i) * 6, c.turn)
        q.setFromEuler(e)
        m4.compose(v.set(wx(c.fx + (c.x - c.fx) * out) + leanX * z, wy(c.fy + (c.y - c.fy) * out) + lean * z, z), q, sc.set(c.size, c.size * (0.6 + 0.5 * rnd(seed, 455, i)), c.size * 0.66))
        chips.setMatrixAt(nChips++, m4)
      }
    }
    chips.count = nChips
    chips.visible = nChips > 0
    if (nChips > 0) {
      chips.instanceMatrix.needsUpdate = true
      chips.computeBoundingSphere()
    }

    // Smoke: thin columns that stand over the burn and the trench once the black is there.
    let nSmoke = 0
    if (burnt && share > 0.35 && job) {
      // In the film the older wisps give way to the smoke columns of afterblast.ts once the blast has ended (the critic, 01:49Z Dec 2: no smoke as a line or a jet).
      const thin = filmFrameNow() === null ? 1 : wispDay(roomLightNow()) * wispsLeft(filmFrameNow())
      wispsOf(job.s, seed, t, clamp01((share - 0.35) / 0.4), view.last ?? null, (w) => {
        q.setFromAxisAngle(v.set(0, 0, 1), w.turn)
        m4.compose(v.set(wx(w.x), wy(w.y), w.z), q, sc.set(w.size, w.size * 1.9, 1))
        smoke.setMatrixAt(nSmoke, m4)
        fade.setX(nSmoke++, w.thick * thin)
      })
    }
    smoke.count = nSmoke
    smoke.visible = nSmoke > 0
    if (nSmoke > 0) {
      smoke.instanceMatrix.needsUpdate = true
      fade.needsUpdate = true
      smoke.computeBoundingSphere()
    }

    if (!after && filmFrameNow() !== null) {
      after = makeAfterBlast()
      root.add(after.object)
    }
    after?.pose(burnt && job ? job.s : null, seed, view.last ?? null, upright)

    // The cold beam: light on the ground from its line, and the shadows of what stands.
    const b = (beam ?? beamOf)(view)
    const on = !!b && b.strength > 0
    wounds.cold.value = on ? clamp01(b!.strength) : 0
    room.beam = 1 - ROOM.fall * wounds.cold.value
    kit.glass.emissiveIntensity = room.beam
    kit.glass.color.copy(PANE.colour).multiplyScalar(room.beam * room.beam)
    kit.glass.clearcoat = PANE.coat * room.beam
    kit.glass.specularIntensity = PANE.shine * room.beam
    for (const g of broken) {
      g.m.emissiveIntensity = room.beam * room.glass
      g.m.color.copy(g.colour).multiplyScalar(room.glass)
    }
    shadows.visible = on
    if (on && b) {
      wounds.beam.value.set(b.x0, b.y0, b.x1, b.y1)
      let k = 0
      const quad = (x: number[], y: number[], dark: number, glass: boolean): void => {
        const order = [0, 1, 2, 0, 2, 3]
        for (const n of order) {
          shadowPos[k] = wx(x[n]!)
          shadowPos[k + 1] = wy(y[n]!)
          shadowPos[k + 2] = 0
          // Dark at the thing, gone at the far end.
          const d = n < 2 ? dark : 0
          shadowCol[k] = 1 - d * (glass ? 0.95 : 1)
          shadowCol[k + 1] = 1 - d * (glass ? 0.7 : 0.95)
          shadowCol[k + 2] = 1 - d * (glass ? 0.8 : 0.84)
          k += 3
        }
      }
      PILLARS.forEach((p, i) => {
        if (rise(t, 0) <= 0) return
        const broken = !!brokenBy(view.breaks, t, STANDS[i]!)
        // Across the way the shadow falls: the pillar's width as the beam sees it.
        const ex = b.x1 - b.x0, ey = b.y1 - b.y0, l = Math.hypot(ex, ey) || 1
        const half = ARENA.pillar.side * 0.56
        const sh = beamShadow(b, [{ x: p.x - (ex / l) * half, y: p.y - (ey / l) * half }, { x: p.x + (ex / l) * half, y: p.y + (ey / l) * half }], broken ? 60 : ARENA.pillar.high, false)
        if (sh) quad(sh.x, sh.y, sh.dark, false)
      })
      PANES.forEach((p, i) => {
        if (brokenBy(view.breaks, t, STANDS[PILLARS.length + i]!)) return
        const sh = beamShadow(b, [{ x: p.x, y: p.y0 }, { x: p.x, y: p.y1 }], ARENA.pane.high, true)
        if (sh) quad(sh.x, sh.y, sh.dark, true)
      })
      shadowGeo.setDrawRange(0, k / 3)
      shadowAt.needsUpdate = true
      shadowTint.needsUpdate = true
      shadows.visible = k > 0
      if (light && !beam) {
        // The beam itself is another's. Nobody drives it: three cold lights along it stand in for the light it throws on the arena's own things. Whoever drives it brings its own lights, so there are none of mine then.
        for (const u of [0.15, 0.5, 0.85]) light({ x: b.x0 + (b.x1 - b.x0) * u, y: b.y0 + (b.y1 - b.y0) * u, z: 46, colour: [0.72, 0.86, 1], power: 1.6 * b.strength, reach: ROOM.lamp })
      }
    }
  }

  return {
    object: root,
    pose,
    dispose(): void {
      room.beam = 1
      kit.glass.emissiveIntensity = 1
      kit.glass.color.copy(PANE.colour)
      kit.glass.clearcoat = PANE.coat
      kit.glass.specularIntensity = PANE.shine
      for (const g of broken) {
        g.m.emissiveIntensity = 1
        g.m.color.copy(g.colour)
      }
      lump.dispose()
      plane.dispose()
      dot.dispose()
      smokeStuff.dispose()
      shadowGeo.dispose()
      shadowStuff.dispose()
      chips.dispose()
      smoke.dispose()
      after?.dispose()
    }
  }
}
