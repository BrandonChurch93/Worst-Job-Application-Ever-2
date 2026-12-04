import * as THREE from 'three'
import { slabAt, slabMatrix } from '../../arena/lava/slabs'
import { hash01 } from '../../core/random'
import { roomLightNow } from '../../arena/roomlight'
import { LAST_SPARK, SHOCK, STAB, bossTurnAt, shockAt } from '../film/act'
import { FILM_BREAKS, SLAM, SPLIT, SPLIT_AT, splitShot } from '../film/breaks'
import { CUE, SCENE } from '../film/cues'
import { arrowAt } from '../film/path'
import { PARRIES, type Parry, type ParryWhat } from '../fight/parries'
import { BODY, hullPointAt } from '../film/top'
import { CANNON } from './numbers'
import { K } from './pose'
import { SOLID } from '../tune'
import { band, lay, order, quad, soft, spindle, star, streak, underBar } from './draw'

const SHOT: ParryWhat = 'shot'

export const MARK = {
  clear: 0.012,
  rocket: {
    warn: 30, fall: 14, high: 1100, lean: 320, trail: 0.35, off: 0.3, same: 2, half: 6, ring: 1.6, segs: 48, dim: 0.2, flick: 0.3, add: 1, spin: 0.8,
    close: 20, blink: [2, 3], bright: [3, 6, 5], late: 0.5, char: [[0.66, 0.05, 0.035, 0.03, 0], [0.8, 0.05, 0.035, 0.03, 0.7], [1.01, 0.05, 0.035, 0.03, 0.75], [1.16, 0.05, 0.035, 0.03, 0]],
    pool: [[0.6, 1, 0.2, 0.04, 0], [0.795, 1, 0.24, 0.05, 0.22], [0.805, 1, 0.5, 0.16, 1], [0.835, 1, 0.5, 0.16, 1], [0.845, 1, 0.24, 0.05, 0.3], [0.955, 1, 0.24, 0.05, 0.3], [0.965, 1, 0.62, 0.24, 1], [1, 1, 0.62, 0.24, 1], [1.01, 1, 0.24, 0.05, 0.25], [1.3, 1, 0.2, 0.04, 0]],
    blast: { long: 12, far: 3.2, flash: 6 },
    burn: [[0.5, 0.6, 0.12, 0.02, 0], [0.88, 1, 0.32, 0.05, 0.7], [1.04, 1, 0.72, 0.28, 0.95], [1.28, 0.9, 0.2, 0.03, 0]],
    flame: { burst: 110, high: 40, settle: 30, rows: [[0, 0.45], [0.15, 0.9], [0.35, 1], [0.6, 0.7], [0.82, 0.38], [1, 0.04]], lean: 0.45, jag: [0.45, 1], cool: 260, flat: 40, every: 2, tongues: 14, within: [0.15, 0.92], wide: [0.12, 0.26], last: [0.1, 1], end: 0.1, sway: 0.6, wall: [[0.32, 0.04, 0, 0.5], [0.9, 0.3, 0.04, 0.6], [1, 0.6, 0.18, 0.62], [0.9, 0.3, 0.04, 0.5], [0.6, 0.1, 0.01, 0.3], [0.3, 0.03, 0, 0]], smoke: { puffs: 3, from: 6, life: 80, rise: [34, 150], drift: 22, size: [22, 70], tint: [0.34, 0.27, 0.23], thick: 0.6 } }
  },
  split: {
    reach: 1100, hold: 18, half: 9, tail: 4, high: 165, mouth: 105, floor: 6, fork: [14, 40], flash: [44, 2], seen: 36, wide: 3,
    scorch: [[0, 0.03, 0.025, 0.02, 0.92], [0.5, 0.03, 0.025, 0.02, 0.86], [0.8, 0.04, 0.03, 0.025, 0.5], [1, 0.04, 0.03, 0.025, 0]],
    ember: [[0, 1, 0.62, 0.2, 1], [0.22, 1, 0.36, 0.05, 0.7], [0.5, 0.7, 0.1, 0.02, 0]],
    chips: { count: 70, sparks: 40, size: [1.5, 5], spark: [1, 2.5], out: [1.2, 6.5], on: 2.5, up: [7, 18], pull: 0.9, life: 44, glow: [1, 0.55, 0.12] }
  },
  last: { fwd: (CANNON.pivotX + (CANNON.ribs[0] + CANNON.ribs[1]) / 2) * K, up: (CANNON.z + CANNON.r.ribs + BODY.risen) * K, count: 34, life: 40, size: [1.2, 3], out: [0.8, 5], rise: [3, 11], pull: 0.55, flash: [38, 3] },
  stab: { count: 30, life: 36, size: [1.2, 3.2], out: [1, 6.5], rise: [4, 13], pull: 0.6, flash: [40, 3] },
  bolt: { glow: CUE.GALLOP - 20, leave: CUE.GALLOP - 18, until: CUE.GALLOP - 13, again: { glow: CUE.GALLOP + 10, leave: CUE.GALLOP + 14, until: CUE.GALLOP + 19, flare: 90, under: 70 }, tell: 5, speed: 135, tail: 300, half: 10, sheath: 2.6, puff: [20, 110], flare: [170, 3], faint: 0.35 },
  beams: { span: 0.56, lead: 10, tell: 8, thin: 2, swell: 3, over: 0.04, pass: 2, fade: 4, reach: 1150, half: 13, sheath: 2.8, high: [112, 46], muzzle: (CANNON.pivotX + CANNON.brake[1]) * K, breech: (CANNON.pivotX + CANNON.breech[0]) * K, bore: (CANNON.z + BODY.risen) * K, end: 2.6, hit: [260, 70], hitFor: 5, sides: [1, -1, -1, 1] },
  shock: {
    segs: 96, jag: [0.55, 1.45], lift: 9, flash: 3, after: 0.9, night: 0.45, ring: [1, 3], pane: [0, 1], line: [0, 1], fine: [0.4, 1], haze: { slam: [780, 940], stage2: [330, 440] },
    crest: { count: 600, toward: [0.75, 1], period: [5, 7], size: [28, 56], grow: 1.6, lag: 0.25, sit: 0.3, rise: 2, thick: 1, thin: 0.3, uneven: [0.6, 1.4], sector: 0.16, lumps: [0.3, 1.5], dense: 1.7, edge: { share: 0.6, period: [3, 4], size: [22, 40], lag: 0.85 }, tint: [0.6, 0.57, 0.52] },
    skirt: { count: 26, ring: [40, 170], size: [150, 260], grow: 1.4, rise: [30, 90], life: [10, 16], thick: 0.9 },
    plates: { count: 90, toward: [0.75, 0.9], reach: [0.12, 0.74], late: [1, 3], life: [5, 8], up: [14, 40], size: [3, 7], near: 0.5, thick: 0.3, turn: [1, 3], early: { share: 0.3, half: 0.25, at: [1, 3], up: [14, 34] }, top: [0.3, 0.3, 0.3], side: [0.19, 0.19, 0.19], under: [0.09, 0.09, 0.09] },
    jolt: { count: 36, over: 3, along: [0.1, 0.96], across: 120, size: [30, 90], rise: [5, 24], life: [10, 18], thick: 0.8, tint: [0.62, 0.59, 0.54] },
    dust: [[0.9, 0, 0.3, 0.27, 0.24, 0], [0.93, 0.7, 0.34, 0.3, 0.26, 0.35], [0.955, 1, 0.38, 0.33, 0.28, 0.3], [0.975, 0.5, 0.36, 0.3, 0.24, 0.2], [0.99, 0, 0.36, 0.3, 0.24, 0]],
    glow: [[0.975, 0, 1, 0.4, 0.08, 0], [0.992, 0.35, 1, 0.55, 0.16, 0.8], [1, 0, 1, 0.92, 0.7, 1]],
    scorch: [[0.25, 0.05, 0.04, 0.035, 0], [0.6, 0.05, 0.04, 0.035, 0.5], [0.93, 0.04, 0.03, 0.025, 0.78], [0.99, 0.04, 0.03, 0.025, 0.85], [1, 0.04, 0.03, 0.025, 0]],
    front: [[0.975, 1, 0.4, 0.08, 0], [0.991, 1, 0.5, 0.14, 0.85], [0.995, 1, 0.93, 0.72, 1], [1, 1, 0.95, 0.8, 1], [1.003, 1, 0.95, 0.8, 0]],
    pale: [[0, 1, 0.92, 0.78, 0.35], [1, 1, 0.92, 0.78, 0.8], [1.06, 1, 0.92, 0.78, 0]],
    chips: { count: 220, reach: [0.34, 0.85], ahead: 0.8, size: [2, 6], out: [12, 26], up: [8, 18], pull: 2.2, life: 16, colour: [0.1, 0.095, 0.09] },
    embers: { count: 110, reach: [0.1, 0.85], size: [2, 5], out: [1, 5], up: [2, 7], pull: 0.14, life: 22, colour: [1, 0.5, 0.1] }
  }
} as const

export const struckBy = (b: { x: number; y: number; frame: number }): Parry | undefined => PARRIES.find((p) => p.what !== SHOT && p.lands === b.frame && Math.hypot(p.to[0] - b.x, p.to[1] - b.y) < MARK.rocket.same)
export function fallWay(b: { x: number; y: number; frame: number }, left: number, sway: number): { head: [number, number, number]; tail: [number, number, number] } | null {
  const R = MARK.rocket, hit = struckBy(b)
  const sent = hit ? hit.lands - hit.frame : 0
  if (!(left > 0 && left <= R.fall + sent)) return null
  const gx = b.x - 960, gy = 540 - b.y
  if (!hit) {
    const k = left / R.fall, t = Math.min(1, k + R.trail)
    return { head: [gx + sway * k, gy + 0.4 * sway * k, 10 + R.high * k], tail: [gx + sway * t, gy + 0.4 * sway * t, 10 + R.high * t] }
  }
  const him = arrowAt(hit.frame)
  const dx = him ? hit.x - him.x : 1, dy = him ? him.y - hit.y : 0, d = Math.hypot(dx, dy) || 1
  const lean = Math.max(Math.abs(sway), R.off * R.lean)
  const ox = hit.x - 960, oy = 540 - hit.y
  const at = (v: number): [number, number, number] => (v >= 0 ? [ox + (dx / d) * lean * v, oy + (dy / d) * lean * v, hit.z + R.high * v] : [ox + (gx - ox) * -v, oy + (gy - oy) * -v, hit.z + (10 - hit.z) * -v])
  const k = left > sent ? (left - sent) / R.fall : left / sent - 1
  return { head: at(k), tail: at(k >= 0 ? Math.min(1, k + R.trail) : Math.min(0, k + R.trail)) }
}

export const flameTall = (i: number, j: number, since: number, beat: number): { tall: number; alive: number } => {
  const F = MARK.rocket.flame, h = hash01(i, j, 85)
  const alive = Math.min(1, Math.max(0, (F.last[0] + (F.last[1] - F.last[0]) * h * h - since / F.cool) / F.end))
  const cap = since < F.settle ? F.burst + (F.high - F.burst) * (since / F.settle) : F.high
  return { tall: cap * (F.jag[0] + (F.jag[1] - F.jag[0]) * hash01(i, j, 89)) * alive * (0.5 + 0.5 * Math.max(0, 1 - since / F.cool)) * (0.75 + 0.25 * hash01(beat, i * 31 + j, 90)), alive }
}

const fps = SCENE.fps

export function boltAt(f: number): { glow: { at: [number, number, number]; size: number; light: number } | null; fly: { a: [number, number, number]; b: [number, number, number] } | null } {
  const T = MARK.bolt, B = MARK.beams
  const S = f >= T.again.glow - T.tell ? T.again : T
  let glow = null, fly = null
  if (f >= S.glow - T.tell && f < S.leave + T.flare[1]) {
    const k = Math.min(1, Math.max(0, (f - S.glow + T.tell) / (T.tell + S.leave - S.glow)))
    glow = { at: hullPointAt(f, B.muzzle, 0, B.bore), size: f >= S.leave ? (S === T.again ? T.again.flare : T.flare[0]) * (1 - (f - S.leave) / T.flare[1]) : T.puff[0] + (T.puff[1] - T.puff[0]) * k * k, light: f >= S.glow ? 1 : T.faint + (1 - T.faint) * k }
  }
  if (f >= S.leave && f <= S.until) {
    const head = (f - S.leave + 1) * T.speed, tail = Math.max(0, head - T.tail)
    fly = { a: hullPointAt(S.leave, B.muzzle + tail, 0, B.bore), b: hullPointAt(S.leave, B.muzzle + head, 0, B.bore) }
  }
  return { glow, fly }
}

export function makeMarks(object: THREE.Group): { pose(frame: number | null, x: number, y: number, up: boolean): void } {
  const dot = soft()
  const bandMap = band()
  const puffs = star()
  const line = (c: readonly number[], opacity = 1): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ map: bandMap, color: new THREE.Color(c[0]!, c[1]!, c[2]!), transparent: true, opacity, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide })
  const glow = (c: readonly number[]): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ map: dot, color: new THREE.Color(c[0]!, c[1]!, c[2]!), transparent: true, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide })
  const beamOf = (mat: THREE.Material, n: number): THREE.Mesh => { const mesh = order(new THREE.Mesh(quad(), mat), n); mesh.frustumCulled = false; return mesh }

  const falls = FILM_BREAKS.filter((b) => b.cue === 'ROCKETS' || b.cue === 'VOLLEY' || b.arena.startsWith('near'))
  const streakMat = line([1, 0.8, 0.5])
  streakMat.depthTest = true
  const streaks = falls.map(() => beamOf(streakMat, 50))
  const headMat = glow([1, 0.95, 0.8])
  headMat.depthTest = true
  const heads = falls.map(() => order(new THREE.Mesh(puffs, headMat), 51))

  const shotMat = line([1, 1, 1])
  const shot = [0, 1, 2].map(() => beamOf(shotMat, 47))
  const burst = order(new THREE.Mesh(puffs, glow([1, 0.95, 0.8])), 49)

  const cuts = FILM_BREAKS.filter((b) => b.cue === 'BEAMS3')
  const sheathMat = line([1, 0.42, 0.06], 0.6)
  const sheaths = cuts.map(() => beamOf(sheathMat, 46.9))
  const beams = cuts.map(() => beamOf(shotMat, 47))
  const ends = cuts.map(() => order(new THREE.Mesh(puffs, glow([1, 0.55, 0.12])), 48))
  const hits = cuts.map(() => order(new THREE.Mesh(puffs, glow([1, 0.9, 0.6])), 48.1))
  const burstOf = (L: { count: number; life: number; size: readonly number[]; out: readonly number[]; rise: readonly number[]; pull: number; flash: readonly number[] }, seed: number) => {
    const sparks = order(new THREE.InstancedMesh(spindle(), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.62, 0.2), toneMapped: false }), L.count), 48.2)
    sparks.frustumCulled = false
    const flash = order(new THREE.Mesh(puffs, glow([1, 0.95, 0.85])), 48.3)
    const show = (on: boolean, spent: number, from: () => readonly number[]): void => {
      flash.visible = on && spent >= 0 && spent < L.flash[1]!
      sparks.visible = on && spent >= 0 && spent <= L.life
      if (!sparks.visible) return
      const at = from()
      flash.position.set(at[0]! - 960, 540 - at[1]!, at[2]!)
      flash.scale.setScalar(L.flash[0]! * (1 - spent / (L.flash[1]! + 1)))
      for (let i = 0; i < L.count; i++) {
        const z = at[2]! + (L.rise[0]! + (L.rise[1]! - L.rise[0]!) * hash01(i, seed, 87)) * spent - 0.5 * L.pull * spent * spent
        const size = z < 0 ? 0 : (L.size[0]! + (L.size[1]! - L.size[0]!) * hash01(i, seed, 88)) * (1 - 0.6 * spent / L.life)
        const a = hash01(i, seed, 89) * 2 * Math.PI, rate = L.out[0]! + (L.out[1]! - L.out[0]!) * hash01(i, seed, 90), r = rate * spent
        streak(chipTurn, sparkSize, size, Math.cos(a) * rate, Math.sin(a) * rate, L.rise[0]! + (L.rise[1]! - L.rise[0]!) * hash01(i, seed, 87) - L.pull * spent)
        chipAt.compose(chipPlace.set(at[0]! - 960 + Math.cos(a) * r, 540 - at[1]! + Math.sin(a) * r, z), chipTurn, sparkSize)
        sparks.setMatrixAt(i, chipAt)
      }
      sparks.instanceMatrix.needsUpdate = true
    }
    return { sparks, flash, show }
  }
  const lastBurst = burstOf(MARK.last, 6), stabBurst = burstOf(MARK.stab, 8)
  const bolt = beamOf(shotMat, 47)
  const boltSheath = beamOf(sheathMat, 46.9)
  const boltGlow = order(new THREE.Mesh(puffs, glow([1, 0.75, 0.35])), 48)

  const S = MARK.shock
  const strip = (rows: (i: number) => number[][], segs: number = S.segs): THREE.BufferGeometry => {
    const pos: number[] = [], col: number[] = [], idx: number[] = []
    const n = rows(0).length
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2
      for (const [r, z, ...c] of rows(i % segs)) { pos.push(Math.cos(a) * r!, Math.sin(a) * r!, z!); col.push(...c) }
      if (i < segs) for (let j = 0; j < n - 1; j++) { const q = i * n + j; idx.push(q, q + n, q + 1, q + 1, q + n, q + n + 1) }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4))
    g.setIndex(idx)
    return g
  }
  const paint = (additive: boolean, flat: boolean): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, polygonOffset: flat, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })
  const chipGeo = new THREE.TetrahedronGeometry(1)
  const chipMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(S.chips.colour[0], S.chips.colour[1], S.chips.colour[2]) })
  const emberMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(S.embers.colour[0], S.embers.colour[1], S.embers.colour[2]), toneMapped: false })
  const shockOf = (salt: number): { wall: THREE.Mesh[]; floor: THREE.Mesh[]; pale: THREE.Mesh; chips: THREE.InstancedMesh; embers: THREE.InstancedMesh; salt: number } => {
    const tall = (i: number): number => S.jag[0] + (S.jag[1] - S.jag[0]) * (0.6 * hash01(Math.floor(i / 3), salt, 71) + 0.4 * hash01(i, salt, 72))
    const dustGeo = strip((i) => S.dust.map(([r, z, ...c]) => [r, z * tall(i), ...c]))
    const wide = (r: number): number => 1 - (1 - r) * S.ring[salt - 1]!
    const glowGeo = strip((i) => S.glow.map(([r, z, ...c]) => [wide(r!), z! * tall(i), ...c]))
    const make = (g: THREE.BufferGeometry, additive: boolean, n: number, flat: boolean): THREE.Mesh => { const mesh = order(new THREE.Mesh(g, paint(additive, flat)), n); mesh.frustumCulled = false; return mesh }
    const chips = order(new THREE.InstancedMesh(chipGeo, chipMat, S.chips.count), 46.6)
    chips.frustumCulled = false
    const embers = order(new THREE.InstancedMesh(chipGeo, emberMat, S.embers.count), 46.62)
    embers.frustumCulled = false
    return {
      wall: [make(dustGeo, false, 46.4, false), make(glowGeo, true, 46.45, false)],
      floor: [make(strip(() => S.scorch.map(([r, ...c]) => [r, 0, ...c])), false, 46.2, true), make(strip(() => S.front.map(([r, ...c]) => [wide(r!), 0, ...c])), true, 46.25, true)],
      pale: make(strip(() => S.pale.map(([r, ...c]) => [r, 0, ...c])), true, 46.26, true), chips, embers, salt
    }
  }
  const shocks = { slam: shockOf(1), stage2: shockOf(2) }
  const puffOf = (n: number): THREE.Sprite[] => Array.from({ length: n }, () => { const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, transparent: true, depthWrite: false, toneMapped: false })); puff.visible = false; puff.renderOrder = 46.41; return puff })
  const jolts = puffOf(S.jolt.count), crest = puffOf(S.crest.count), skirt = puffOf(S.skirt.count)
  const plateGeo = new THREE.BoxGeometry(1, 1, 1).toNonIndexed()
  { const n = plateGeo.getAttribute('normal'), c: number[] = []; for (let i = 0; i < n.count; i++) c.push(...(n.getZ(i) > 0.5 ? S.plates.top : n.getZ(i) < -0.5 ? S.plates.under : S.plates.side)); plateGeo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)) }
  const plates = order(new THREE.InstancedMesh(plateGeo, new THREE.MeshBasicMaterial({ vertexColors: true }), S.plates.count), 46.4)
  plates.frustumCulled = false
  plates.visible = false
  const joltAt = new THREE.Vector3()
  const R = MARK.rocket
  const flatOf = (g: THREE.BufferGeometry, n: number): THREE.Mesh => { const mesh = order(new THREE.Mesh(g, paint(true, true)), n); mesh.frustumCulled = false; return mesh }
  const poolGeo = strip(() => R.pool.map(([r, ...c]) => [r, 0, ...c]), R.segs)
  const burnGeo = strip(() => R.burn.map(([r, ...c]) => [r, 0, ...c]), R.segs)
  const flameGeo = ((): THREE.BufferGeometry => {
    const F = R.flame
    const pos: number[] = [], col: number[] = [], idx: number[] = []
    for (let n = 0; n < 3; n++) {
      const cx = Math.cos((n * Math.PI) / 3), cy = Math.sin((n * Math.PI) / 3), q = pos.length / 3
      F.rows.forEach(([z, w], r) => {
        const c = F.wall[r]!
        for (const side of [-1, 0, 1]) { pos.push(cx * side * w + F.lean * z * z, cy * side * w, z); col.push(c[0], c[1], c[2], side === 0 ? c[3] : 0) }
        if (r > 0) { const o = q + 3 * (r - 1); idx.push(o, o + 1, o + 3, o + 1, o + 4, o + 3, o + 1, o + 2, o + 4, o + 2, o + 5, o + 4) }
      })
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4))
    g.setIndex(idx)
    return g
  })()
  const pools = falls.map(() => flatOf(poolGeo, 46.3))
  const charGeo = strip(() => R.char.map(([r, ...c]) => [r, 0, ...c]), R.segs)
  const lamps = falls.map(() => { const mesh = order(new THREE.Mesh(charGeo, paint(false, true)), 46.29); mesh.frustumCulled = false; return mesh })
  const blasts = falls.map(() => flatOf(burnGeo, 46.31))
  const burns = falls.map(() => flatOf(burnGeo, 46.32))
  const flames = falls.map(() => { const mesh = order(new THREE.InstancedMesh(flameGeo, paint(true, false), R.flame.tongues), 46.5); mesh.frustumCulled = false; return mesh })
  const tongue = new THREE.Matrix4(), tongueSize = new THREE.Vector3()
  const smokeDot = soft()
  const smokes = falls.map(() => Array.from({ length: R.flame.smoke.puffs }, () => { const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeDot, color: new THREE.Color(R.flame.smoke.tint[0], R.flame.smoke.tint[1], R.flame.smoke.tint[2]), transparent: true, depthWrite: false, toneMapped: false })); puff.visible = false; puff.renderOrder = 46.6; return puff }))
  const smokeAt = new THREE.Vector3()
  const P = MARK.split
  const struck = FILM_BREAKS.find((b) => b.arena === 'shot.0')!
  const char = order(new THREE.Mesh(strip(() => P.scorch.map(([r, ...c]) => [r, 0, ...c]), R.segs), paint(false, true)), 46.27)
  const ember = flatOf(strip(() => P.ember.map(([r, ...c]) => [r, 0, ...c]), R.segs), 46.28)
  const thrown = order(new THREE.InstancedMesh(chipGeo, chipMat, P.chips.count), 46.6)
  const sparks = order(new THREE.InstancedMesh(chipGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(P.chips.glow[0], P.chips.glow[1], P.chips.glow[2]), toneMapped: false }), P.chips.sparks), 46.61)
  for (const mesh of [char, thrown, sparks]) mesh.frustumCulled = false
  const shockMeshes = [shocks.slam, shocks.stage2].flatMap((s) => [...s.wall, ...s.floor, s.pale, s.chips, s.embers])
  for (const mesh of [...streaks, ...heads, ...shot, burst, ...sheaths, ...beams, ...ends, ...hits]) underBar(mesh, SOLID.frame, MARK.clear)
  const burstAt = new THREE.Vector3(), eyeAt = new THREE.Vector3(), barred = burst.onBeforeRender
  burst.onBeforeRender = (renderer, scene, camera, geometry, material, group) => {
    barred.call(burst, renderer, scene, camera, geometry, material, group)
    const cam = camera as THREE.PerspectiveCamera
    if (!cam.isPerspectiveCamera) return
    const far = burstAt.setFromMatrixPosition(burst.matrixWorld).distanceTo(eyeAt.setFromMatrixPosition(cam.matrixWorld))
    const unit = eyeAt.setFromMatrixColumn(burst.parent!.matrixWorld, 0).length()
    burst.scale.setScalar(Math.min(burst.scale.x, (MARK.split.seen * 2 * far * Math.tan((cam.fov * Math.PI) / 360) * cam.aspect) / 1920 / unit))
    burst.updateMatrixWorld()
  }
  object.add(char, ember, thrown, sparks, ...lamps, ...pools, ...blasts, ...burns, ...flames, ...smokes.flat(), ...streaks, ...heads, ...shot, burst, ...sheaths, ...beams, ...ends, ...hits, boltSheath, bolt, boltGlow, lastBurst.sparks, lastBurst.flash, stabBurst.sparks, stabBurst.flash, ...shockMeshes, ...jolts, ...crest, ...skirt, plates)

  const carry = new THREE.Matrix4()
  const flat = new THREE.Matrix4()
  const scaled = new THREE.Vector3()
  const onSlab = (mesh: THREE.Mesh, x: number, y: number, z: number, r: number, frame: number, high = 1, turn = 0): void => {
    flat.makeRotationZ(turn).scale(scaled.set(r, r, high)).setPosition(x - 960, 540 - y, z)
    mesh.matrixAutoUpdate = false
    mesh.matrix.copy(slabMatrix(slabAt(x, y), frame, carry)).multiply(flat)
    mesh.matrixWorldNeedsUpdate = true
  }
  const opaque = (mesh: THREE.Mesh, a: number): void => { (mesh.material as THREE.MeshBasicMaterial).opacity = a }
  const chipAt = new THREE.Matrix4()
  const sparkSize = new THREE.Vector3()
  const chipTurn = new THREE.Quaternion()
  const chipSpin = new THREE.Euler()
  const chipPlace = new THREE.Vector3()
  const shock = (which: 'slam' | 'stage2', frame: number | null, x: number, y: number): void => {
    const at = frame === null ? null : shockAt(frame, which)
    const s = shocks[which]
    for (const mesh of [...s.wall, ...s.floor, s.pale, s.chips, s.embers]) mesh.visible = at !== null
    if (!at) return
    const high = SHOCK[which].high
    const light = roomLightNow()
    const age = at.k * SHOCK[which].long, n = s.salt - 1
    for (const mesh of s.wall) { mesh.position.set(x, y, S.lift); mesh.scale.set(at.r, at.r, high[0] + (high[1] - high[0]) * at.k) }
    for (const mesh of [...s.floor, s.pale]) { mesh.position.set(x, y, S.lift); mesh.scale.set(at.r, at.r, 1) }
    const haze = S.haze[which]
    opaque(s.wall[0]!, S.pane[n]! * at.fade * Math.min(1, Math.max(0, (haze[1] - at.r) / (haze[1] - haze[0]))))
    ;(s.wall[0]!.material as THREE.MeshBasicMaterial).color.setScalar(1 - S.night * light)
    opaque(s.wall[1]!, S.line[n]! * at.fade * at.fade * light * (age < S.flash ? 1 : S.after))
    opaque(s.floor[0]!, at.fade)
    opaque(s.floor[1]!, S.line[n]! * at.fade * at.fade * light)
    s.pale.visible = age < S.flash
    opaque(s.pale, light * (1 - age / S.flash))
    for (const [mesh, C, salt, fine] of [[s.chips, S.chips, s.salt, 1], [s.embers, { ...S.embers, ahead: 1 }, s.salt + 7, S.fine[n]!]] as const) {
      for (let i = 0; i < C.count; i++) {
        const reach = C.reach[0] + (C.reach[1] - C.reach[0]) * hash01(i, salt, 74)
        const t = age - (1 - Math.sqrt(1 - reach * C.ahead)) * SHOCK[which].long
        const z = (C.up[0] + (C.up[1] - C.up[0]) * hash01(i, salt, 75)) * t - 0.5 * C.pull * t * t
        const size = t < 0 || t > C.life || z < 0 ? 0 : fine * (C.size[0] + (C.size[1] - C.size[0]) * hash01(i, salt, 76))
        const a = hash01(i, salt, 77) * 2 * Math.PI
        const r = reach * SHOCK[which].far + (C.out[0] + (C.out[1] - C.out[0]) * hash01(i, salt, 78)) * t
        chipAt.compose(chipPlace.set(x + Math.cos(a) * r, y + Math.sin(a) * r, S.lift + z), chipTurn.setFromEuler(chipSpin.set(t * 0.5 + i, t * 0.37 + 2 * i, 0)), scaled.set(size, size, size))
        mesh.setMatrixAt(i, chipAt)
      }
      mesh.instanceMatrix.needsUpdate = true
    }
  }

  const pose = (frame: number | null, x: number, y: number, up: boolean): void => {
    const film = frame !== null
    const f = frame ?? 0
    falls.forEach((b, i) => {
      const left = b.frame - f
      const since = -left
      const light = roomLightNow()
      const flick = 1 - R.flick * hash01(Math.round(f), i, 84)
      const lastly = R.warn - R.close - left
      const warned = film && left > 0 && left <= R.warn && (lastly < 0 || lastly % (R.blink[0] + R.blink[1]) >= R.blink[0])
      const flash = film && since >= 0 && since < R.blast.flash
      pools[i]!.visible = warned || flash
      lamps[i]!.visible = warned
      if (warned) {
        const u = Math.min(1, (R.warn - left) / R.close)
        onSlab(pools[i]!, b.x, b.y, 8, b.r * (R.ring + (1 - R.ring) * u * (2 - u)), f, 1, (1 - u) * R.spin)
        const born = R.warn - left
        const hot = 1 - Math.min(1, Math.max(0, (born - R.bright[1]) / R.bright[2]))
        ;(pools[i]!.material as THREE.MeshBasicMaterial).color.setScalar(R.late + (1 - R.late) * (1 - u) + (R.bright[0] - 1) * hot)
        opaque(pools[i]!, light * R.add)
        lamps[i]!.matrixAutoUpdate = false
        lamps[i]!.matrix.copy(pools[i]!.matrix)
        lamps[i]!.matrixWorldNeedsUpdate = true
        opaque(lamps[i]!, R.dim + (1 - R.dim) * u)
      } else if (flash) {
        onSlab(pools[i]!, b.x, b.y, 8, b.r * (1 + since / R.blast.flash), f)
        ;(pools[i]!.material as THREE.MeshBasicMaterial).color.setScalar(1)
        opaque(pools[i]!, (1 - since / R.blast.flash) * light)
      }
      const blown = film && since >= 0 && since < R.blast.long
      blasts[i]!.visible = blown
      if (blown) {
        const k = since / R.blast.long
        onSlab(blasts[i]!, b.x, b.y, 8, b.r * (1 + (R.blast.far - 1) * (1 - (1 - k) * (1 - k))), f)
        opaque(blasts[i]!, (1 - k) * (1 - k) * light)
      }
      const burning = film && since >= 0
      smokes[i]!.forEach((puff, n) => {
        const M = R.flame.smoke, warm = Math.max(0, 1 - since / R.flame.cool)
        const age = (((since + hash01(i, n, 93) * M.life) % M.life) + M.life) % M.life / M.life
        puff.visible = burning && since >= M.from && warm > 0
        if (!puff.visible) return
        const a = hash01(i, n, 94) * Math.PI * 2
        puff.position.copy(smokeAt.set(b.x - 960 + Math.cos(a) * b.r * 0.3 + M.drift * age, 540 - b.y + Math.sin(a) * b.r * 0.3, M.rise[0] + (M.rise[1] - M.rise[0]) * age).applyMatrix4(slabMatrix(slabAt(b.x, b.y), f, carry)))
        puff.scale.setScalar(M.size[0] + (M.size[1] - M.size[0]) * age)
        puff.material.opacity = M.thick * Math.sin(Math.PI * age) * Math.min(1, 2 * warm)
      })
      const heat = Math.max(0, 1 - since / R.flame.cool)
      burns[i]!.visible = burning && since < R.flame.flat
      flames[i]!.visible = burning && heat > 0
      if (burning) {
        onSlab(burns[i]!, b.x, b.y, 8, b.r, f)
        opaque(burns[i]!, Math.max(0, 1 - since / R.flame.flat) * (0.5 + 0.5 * flick) * light)
        if (heat > 0) {
          const F = R.flame
          const beat = Math.floor(f / F.every)
          onSlab(flames[i]!, b.x, b.y, 8, b.r, f)
          for (let j = 0; j < F.tongues; j++) {
            const t = flameTall(i, j, since, beat)
            const a = hash01(i, j, 86) * Math.PI * 2, far = F.within[0] + (F.within[1] - F.within[0]) * Math.sqrt(hash01(i, j, 87))
            const wide = (F.wide[0] + (F.wide[1] - F.wide[0]) * hash01(i, j, 88)) * (0.5 + 0.5 * t.alive)
            tongue.makeRotationZ(a + (hash01(beat, i * 31 + j, 91) - 0.5) * F.sway).scale(tongueSize.set(wide, wide, t.tall)).setPosition(Math.cos(a) * far, Math.sin(a) * far, 0)
            flames[i]!.setMatrixAt(j, tongue)
          }
          flames[i]!.instanceMatrix.needsUpdate = true
          opaque(flames[i]!, light)
        }
      }
      const way = film ? fallWay(b, left, (hash01(i, 3, 81) - 0.5) * 2 * R.lean) : null
      streaks[i]!.visible = !!way
      heads[i]!.visible = !!way
      if (!way) return
      const [hx, hy, hz] = way.head
      lay(streaks[i]!.geometry, way.tail[0], way.tail[1], way.tail[2], hx, hy, hz, R.half)
      heads[i]!.position.set(hx, hy, hz)
      heads[i]!.scale.setScalar(R.half * 8)
    })

    const S = MARK.split, fist = PARRIES.find((k) => k.frame === SPLIT_AT)?.z ?? S.fork[0]
    const firing = film && up && f >= SPLIT_AT - SPLIT.grow && f < SPLIT_AT + S.hold
    const sp = splitShot()
    const sx = sp.at.x - 960, sy = 540 - sp.at.y
    const d = Math.hypot(sx - x, sy - y) || 1
    const ux = (sx - x) / d, uy = (sy - y) / d
    const split = f >= SPLIT_AT
    const fade = split ? Math.max(0, 1 - (f - SPLIT_AT) / S.hold) : 1
    const gone = split ? Math.min(1, (f - SPLIT_AT) / S.tail) : 0
    shot.forEach((mesh, i) => { mesh.visible = firing && (i === 0 ? gone < 1 : split) })
    burst.visible = firing && split && f < SPLIT_AT + S.flash[1]
    if (firing) {
      const grown = Math.min(1, (f - SPLIT_AT + SPLIT.grow + 1) / SPLIT.grow)
      const w = S.half * (0.85 + 0.3 * hash01(Math.round(f), 4, 82)) * (0.4 + 0.6 * fade)
      const from = S.mouth + (d - S.mouth) * gone
      lay(shot[0]!.geometry, x + ux * from, y + uy * from, S.high + (fist - S.high) * (from / d), x + ux * d * grown, y + uy * d * grown, S.high + (fist - S.high) * grown, w)
      if (split) {
        lay(shot[1]!.geometry, sx, sy, fist, sx + sp.up.x * sp.reach, sy - sp.up.y * sp.reach, S.fork[1], w * 0.7)
        lay(shot[2]!.geometry, sx, sy, fist, sx + sp.down.x * S.reach, sy - sp.down.y * S.reach, S.fork[1], w * 0.7)
        burst.position.set(sx, sy, fist)
        burst.scale.setScalar(S.flash[0])
      }
    }
    const age = f - SPLIT_AT
    const hit = film && age >= 0
    const scorched = hit && age < R.flame.flat
    char.visible = scorched
    ember.visible = scorched
    if (scorched) {
      onSlab(char, struck.x, struck.y, 8, struck.r * S.wide, f)
      onSlab(ember, struck.x, struck.y, 8, struck.r * S.wide, f)
      opaque(char, 1 - age / R.flame.flat)
      opaque(ember, (1 - age / R.flame.flat) * roomLightNow())
    }
    const C = S.chips
    const flying = hit && age <= C.life
    thrown.visible = flying
    sparks.visible = flying
    if (flying) {
      for (const [mesh, count, sizes, salt] of [[thrown, C.count, C.size, 3], [sparks, C.sparks, C.spark, 4]] as const) {
        for (let i = 0; i < count; i++) {
          const z = (C.up[0] + (C.up[1] - C.up[0]) * hash01(i, salt, 87)) * age - 0.5 * C.pull * age * age
          const size = z < 0 ? 0 : sizes[0] + (sizes[1] - sizes[0]) * hash01(i, salt, 88)
          const a = hash01(i, salt, 89) * 2 * Math.PI
          const r = (C.out[0] + (C.out[1] - C.out[0]) * hash01(i, salt, 90)) * age
          chipAt.compose(chipPlace.set(sx + Math.cos(a) * r + ux * C.on * age, sy + Math.sin(a) * r + uy * C.on * age, S.floor + z), chipTurn.setFromEuler(chipSpin.set(age * 0.5 + i, age * 0.37 + 2 * i, 0)), scaled.set(size, size, size))
          mesh.setMatrixAt(i, chipAt)
        }
        mesh.instanceMatrix.needsUpdate = true
      }
    }

    const B = MARK.beams
    cuts.forEach((cut, i) => {
      const since = f - cut.frame
      const lit = film && up && since >= -B.lead - B.tell && since < B.pass + B.fade
      const struck = film && up && since >= 0 && since < B.hitFor
      beams[i]!.visible = lit
      sheaths[i]!.visible = lit && since >= -B.lead
      ends[i]!.visible = lit
      hits[i]!.visible = struck
      const tx = cut.x - 960, ty = 540 - cut.y
      if (struck) {
        hits[i]!.position.set(tx, ty, B.high[1])
        hits[i]!.scale.setScalar(B.hit[0] + (B.hit[1] - B.hit[0]) * (since / B.hitFor))
      }
      if (!lit) return
      const side = B.sides[i % B.sides.length]!
      const u = Math.min(1, Math.max(0, (since + B.lead) / B.lead))
      const past = Math.min(1, Math.max(0, since / B.pass))
      const fore = Math.cos(Math.atan2(cut.y - 540 + y, cut.x - 960 - x) - bossTurnAt(cut.frame)) > 0
      const a = fore ? -bossTurnAt(f) : Math.atan2(ty - y, tx - x) + side * (B.span * (1 - u) - B.over * past)
      const dx = Math.cos(a), dy = Math.sin(a)
      const full = since < (fore ? 0 : -B.lead) ? (B.thin + (fore ? B.swell * u : 0)) / B.half : Math.max(0, 1 - Math.max(0, since - B.pass) / B.fade)
      const w = B.half * full * (0.85 + 0.3 * hash01(Math.round(f), i, 83))
      const from = hullPointAt(f, fore ? B.muzzle : B.breech, 0, B.bore), sx = from[0] - 960, sy = 540 - from[1]
      lay(beams[i]!.geometry, sx, sy, from[2], sx + dx * B.reach, sy + dy * B.reach, B.high[1], w)
      lay(sheaths[i]!.geometry, sx, sy, from[2], sx + dx * B.reach, sy + dy * B.reach, B.high[1], w * B.sheath)
      ends[i]!.position.set(sx, sy, from[2])
      ends[i]!.scale.setScalar(w * B.end * 2)
    })

    const T = MARK.bolt
    const shotNow = film && up ? boltAt(f) : null
    boltGlow.visible = !!shotNow?.glow
    bolt.visible = !!shotNow?.fly
    boltSheath.visible = !!shotNow?.fly
    if (shotNow?.glow) {
      const g = shotNow.glow
      boltGlow.position.set(g.at[0] - 960, 540 - g.at[1], g.at[2])
      boltGlow.scale.setScalar(g.size)
      opaque(boltGlow, g.light)
    }
    if (shotNow?.fly) {
      const { a, b } = shotNow.fly
      const w = T.half * (0.9 + 0.2 * hash01(Math.round(f), 5, 83))
      lay(bolt.geometry, a[0] - 960, 540 - a[1], a[2], b[0] - 960, 540 - b[1], b[2], w)
      lay(boltSheath.geometry, a[0] - 960, 540 - a[1], a[2], b[0] - 960, 540 - b[1], b[2], w * T.sheath)
    }

    lastBurst.show(film && up, f - LAST_SPARK, () => hullPointAt(LAST_SPARK, MARK.last.fwd, 0, MARK.last.up))
    stabBurst.show(film, f - STAB.lands, () => STAB.point)

    shock('stage2', frame, x, y)
    shock('slam', frame, x, y)
    {
    const Q = MARK.shock, J = Q.jolt, landed = CUE.SLAM + SLAM.rear, lies = film ? arrowAt(landed) : null, shade = 1 - Q.night * roomLightNow()
    const dx = lies ? lies.x - 960 - x : 1, dy = lies ? 540 - lies.y - y : 0, d = Math.hypot(dx, dy) || 1, toward = Math.atan2(dy, dx), since = f - landed
    const mixed = (r: readonly number[], k: number): number => r[0]! + (r[1]! - r[0]!) * k
    const front = (t: number): number => shockAt(landed + Math.max(0, Math.min(SHOCK.slam.long - 0.001, t)), 'slam')!.r
    const aimed = (T: readonly number[], i: number, n: number): number => (hash01(i, n, 101) < T[0]! ? toward + (hash01(i, n, 102) * 2 - 1) * T[1]! : hash01(i, n, 102) * 2 * Math.PI)
    const put = (puff: THREE.Sprite, px: number, py: number, z: number, size: number, thick: number, tint: readonly number[]): void => {
      puff.position.copy(joltAt.set(px, py, z).applyMatrix4(slabMatrix(slabAt(px + 960, 540 - py), f, carry)))
      puff.scale.setScalar(size)
      puff.material.opacity = thick
      puff.material.color.setRGB(tint[0]! * shade, tint[1]! * shade, tint[2]! * shade)
    }
    jolts.forEach((puff, i) => {
      const t = since - 1 - J.over * hash01(i, 5, 96), life = mixed(J.life, hash01(i, 5, 97))
      puff.visible = film && lies !== null && t >= 0 && t < life
      if (!puff.visible) return
      const along = mixed(J.along, hash01(i, 5, 98)), across = (hash01(i, 5, 99) - 0.5) * J.across, k = t / life
      put(puff, x + dx * along - (dy / d) * across, y + dy * along + (dx / d) * across, mixed(J.rise, k * (2 - k)), mixed(J.size, k * (2 - k)), J.thick * Math.sin(Math.PI * Math.sqrt(k)), J.tint)
    })
    const C = Q.crest, ring = film ? shockAt(f, 'slam') : null, seen = ring ? ring.fade * Math.min(1, Math.max(0, (Q.haze.slam[1] - ring.r) / (Q.haze.slam[1] - Q.haze.slam[0]))) : 0
    crest.forEach((puff, i) => {
      const edge = hash01(i, 6, 120) < C.edge.share, span = mixed(edge ? C.edge.period : C.period, hash01(i, 6, 103)), n = Math.floor((since - hash01(i, 6, 104) * span) / span), born = hash01(i, 6, 104) * span + n * span, age = since - born
      puff.visible = seen > 0 && born >= 1
      if (!puff.visible) return
      const k = age / span, a = aimed(C.toward, i, n + 7), r = front(born) + (front(since) - front(born)) * (edge ? C.edge.lag : C.lag), lump = mixed(C.lumps, hash01(Math.floor(a / C.sector), 6, 122)), size = mixed(edge ? C.edge.size : C.size, hash01(i, n + 7, 105)) * (1 + (C.grow - 1) * k) * lump
      put(puff, x + Math.cos(a) * r, y + Math.sin(a) * r, size * C.sit * mixed(C.uneven, hash01(i, n + 7, 121)) + C.rise * age, size, seen * Math.min(1, lump * C.dense) * (edge ? C.thick * (1 - k * k * k * k) : C.thin * (1 - k) * (1 - k * k)), C.tint)
    })
    const K2 = Q.skirt
    skirt.forEach((puff, i) => {
      const life = mixed(K2.life, hash01(i, 8, 106)), k = since / life
      puff.visible = film && since >= 0 && k < 1
      if (!puff.visible) return
      const a = hash01(i, 8, 107) * 2 * Math.PI, r = mixed(K2.ring, hash01(i, 8, 108)) * (1 + 0.5 * k), size = mixed(K2.size, hash01(i, 8, 109)) * (1 + (K2.grow - 1) * k)
      put(puff, x + Math.cos(a) * r, y + Math.sin(a) * r, size * 0.3 + mixed(K2.rise, hash01(i, 8, 110)) * k, size, K2.thick * (1 - k) * (1 - k * k), C.tint)
    })
    const P = Q.plates
    plates.visible = film && since >= 0 && since < SHOCK.slam.long + P.late[1] + P.life[1]
    if (plates.visible) {
      ;(plates.material as THREE.MeshBasicMaterial).color.setScalar(shade)
      for (let i = 0; i < P.count; i++) {
        const early = hash01(i, 9, 111) < P.early.share, reach = mixed(P.reach, hash01(i, 9, 112)), r = reach * SHOCK.slam.far
        const a = early ? toward + (hash01(i, 9, 113) * 2 - 1) * P.early.half : aimed(P.toward, i, 9)
        const pops = early ? mixed(P.early.at, hash01(i, 9, 114)) : (1 - Math.sqrt(1 - reach)) * SHOCK.slam.long + mixed(P.late, hash01(i, 9, 114))
        const u = (since - pops) / mixed(P.life, hash01(i, 9, 115)), size = u < 0 || u >= 1 ? 0 : mixed(P.size, hash01(i, 9, 116)) * (1 - P.near * reach) * Math.min(1, (1 - u) * 6)
        const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r, z = 4 * mixed(early ? P.early.up : P.up, hash01(i, 9, 117)) * u * (1 - u)
        chipAt.compose(chipPlace.set(px, py, z + size * P.thick), chipTurn.setFromEuler(chipSpin.set(Math.PI * mixed(P.turn, hash01(i, 9, 118)) * u, 0, hash01(i, 9, 119) * 6.283, 'ZYX')), scaled.set(size, size * 0.7, size * P.thick))
        plates.setMatrixAt(i, chipAt.premultiply(slabMatrix(slabAt(px + 960, 540 - py), f, carry)))
      }
      plates.instanceMatrix.needsUpdate = true
    }
    }
  }
  return { pose }
}
