import * as THREE from 'three'
import { slabAt, slabMatrix } from '../../arena/lava/slabs'
import { hash01 } from '../../core/random'
import { roomLightNow } from '../../arena/roomlight'
import { SHOCK, shockAt } from '../film/act'
import { FILM_BREAKS, SLAM, SPLIT, SPLIT_AT, splitShot } from '../film/breaks'
import { CUE, SCENE } from '../film/cues'
import { band, lay, order, quad, soft, star } from './draw'

export const MARK = {
  rocket: { warn: 44, fall: 14, high: 1100, lean: 320, half: 6, ring: 1.6, colour: [1, 0.1, 0.04] },
  split: { reach: 1100, hold: 18, half: 20, high: 165, mouth: 105 },
  beams: { span: 0.56, lead: 10, tell: 8, thin: 2, over: 0.04, pass: 2, fade: 4, reach: 1150, half: 13, sheath: 2.8, high: [112, 46], mouth: 40, end: 2.6, hit: [260, 70], hitFor: 5, sides: [1, -1, -1, 1] },
  shock: { segs: 96, jag: [0.5, 1.5], knee: 0.2, wall: [[1, 0.9, 0.7, 1], [1, 0.5, 0.14, 0.85], [0.36, 0.31, 0.27, 0]], floor: [[0.5, 0.36, 0.3, 0, 0], [0.8, 0.36, 0.3, 0.27, 0.4], [0.95, 1, 0.5, 0.14, 0.9], [1, 1, 0.92, 0.75, 1], [1.07, 1, 0.5, 0.14, 0]], lift: 9 }
} as const

const fps = SCENE.fps

export function makeMarks(object: THREE.Group): { pose(frame: number | null, x: number, y: number, up: boolean): void } {
  const dot = soft()
  const bandMap = band()
  const puffs = star()
  const line = (c: readonly number[], opacity = 1): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ map: bandMap, color: new THREE.Color(c[0]!, c[1]!, c[2]!), transparent: true, opacity, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide })
  const glow = (c: readonly number[]): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ map: dot, color: new THREE.Color(c[0]!, c[1]!, c[2]!), transparent: true, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide })
  const flatRing = (c: readonly number[], inner: number): THREE.Mesh => {
    const mesh = order(new THREE.Mesh(new THREE.RingGeometry(inner, 1, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(c[0]!, c[1]!, c[2]!), transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })), 46.2)
    mesh.frustumCulled = false
    return mesh
  }
  const beamOf = (mat: THREE.Material, n: number): THREE.Mesh => { const mesh = order(new THREE.Mesh(quad(), mat), n); mesh.frustumCulled = false; return mesh }

  const falls = FILM_BREAKS.filter((b) => b.cue === 'ROCKETS' || b.cue === 'VOLLEY' || b.arena.startsWith('near'))
  const rings = falls.map(() => flatRing(MARK.rocket.colour, 0.86))
  const streakMat = line([1, 0.8, 0.5])
  const streaks = falls.map(() => beamOf(streakMat, 50))
  const heads = falls.map(() => order(new THREE.Mesh(puffs, glow([1, 0.95, 0.8])), 51))

  const shotMat = line([1, 1, 1])
  const shot = [0, 1, 2].map(() => beamOf(shotMat, 47))
  const burst = order(new THREE.Mesh(puffs, glow([1, 0.8, 0.3])), 49)

  const cuts = FILM_BREAKS.filter((b) => b.cue === 'BEAMS3')
  const sheathMat = line([1, 0.42, 0.06], 0.6)
  const sheaths = cuts.map(() => beamOf(sheathMat, 46.9))
  const beams = cuts.map(() => beamOf(shotMat, 47))
  const ends = cuts.map(() => order(new THREE.Mesh(puffs, glow([1, 0.55, 0.12])), 48))
  const hits = cuts.map(() => order(new THREE.Mesh(puffs, glow([1, 0.9, 0.6])), 48.1))

  const S = MARK.shock
  const strip = (rows: (i: number) => number[][]): THREE.BufferGeometry => {
    const pos: number[] = [], col: number[] = [], idx: number[] = []
    const n = rows(0).length
    for (let i = 0; i <= S.segs; i++) {
      const a = (i / S.segs) * Math.PI * 2
      for (const [r, z, ...c] of rows(i % S.segs)) { pos.push(Math.cos(a) * r!, Math.sin(a) * r!, z!); col.push(...c) }
      if (i < S.segs) for (let j = 0; j < n - 1; j++) { const q = i * n + j; idx.push(q, q + n, q + 1, q + 1, q + n, q + n + 1) }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4))
    g.setIndex(idx)
    return g
  }
  const paint = (additive: boolean, flat: boolean): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, polygonOffset: flat, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })
  const shockOf = (salt: number): { wall: THREE.Mesh[]; floor: THREE.Mesh[] } => {
    const tall = (i: number): number => S.jag[0] + (S.jag[1] - S.jag[0]) * (0.6 * hash01(Math.floor(i / 3), salt, 71) + 0.4 * hash01(i, salt, 72))
    const wallGeo = strip((i) => [[1, 0, ...S.wall[0]], [1, S.knee * tall(i), ...S.wall[1]], [1, tall(i), ...S.wall[2]]])
    const floorGeo = strip(() => S.floor.map(([r, ...c]) => [r, 0, ...c]))
    const make = (g: THREE.BufferGeometry, additive: boolean, n: number, flat: boolean): THREE.Mesh => { const mesh = order(new THREE.Mesh(g, paint(additive, flat)), n); mesh.frustumCulled = false; return mesh }
    return { wall: [make(wallGeo, false, 46.4, false), make(wallGeo, true, 46.45, false)], floor: [make(floorGeo, false, 46.2, true), make(floorGeo, true, 46.25, true)] }
  }
  const shocks = { slam: shockOf(1), stage2: shockOf(2) }
  const shockMeshes = [shocks.slam, shocks.stage2].flatMap((s) => [...s.wall, ...s.floor])
  object.add(...rings, ...streaks, ...heads, ...shot, burst, ...sheaths, ...beams, ...ends, ...hits, ...shockMeshes)

  const carry = new THREE.Matrix4()
  const flat = new THREE.Matrix4()
  const onSlab = (mesh: THREE.Mesh, x: number, y: number, z: number, r: number, frame: number): void => {
    flat.makeScale(r, r, 1).setPosition(x - 960, 540 - y, z)
    mesh.matrixAutoUpdate = false
    mesh.matrix.copy(slabMatrix(slabAt(x, y), frame, carry)).multiply(flat)
    mesh.matrixWorldNeedsUpdate = true
  }
  const shock = (which: 'slam' | 'stage2', frame: number | null, x: number, y: number): void => {
    const at = frame === null ? null : shockAt(frame, which)
    const s = shocks[which]
    for (const mesh of [...s.wall, ...s.floor]) mesh.visible = at !== null
    if (!at) return
    const high = SHOCK[which].high
    const light = roomLightNow()
    for (const mesh of s.wall) { mesh.position.set(x, y, MARK.shock.lift); mesh.scale.set(at.r, at.r, high[0] + (high[1] - high[0]) * at.k) }
    for (const mesh of s.floor) { mesh.position.set(x, y, MARK.shock.lift); mesh.scale.set(at.r, at.r, 1) }
    ;[s.wall, s.floor].forEach((pair) => { (pair[0]!.material as THREE.MeshBasicMaterial).opacity = at.fade; (pair[1]!.material as THREE.MeshBasicMaterial).opacity = at.fade * light })
  }

  const pose = (frame: number | null, x: number, y: number, up: boolean): void => {
    const film = frame !== null
    const f = frame ?? 0
    falls.forEach((b, i) => {
      const left = b.frame - f
      const R = MARK.rocket
      const warned = film && left > 0 && left <= R.warn
      rings[i]!.visible = warned
      if (warned) onSlab(rings[i]!, b.x, b.y, 8, b.r * (1 + (R.ring - 1) * (left / R.warn)), f)
      const falling = film && left > 0 && left <= R.fall
      streaks[i]!.visible = falling
      heads[i]!.visible = falling
      if (!falling) return
      const k = left / R.fall
      const lean = (hash01(i, 3, 81) - 0.5) * 2 * R.lean
      const hx = b.x - 960 + lean * k, hy = 540 - b.y + 0.4 * lean * k, hz = 10 + R.high * k
      const tail = Math.min(1, k + 0.35)
      lay(streaks[i]!.geometry, b.x - 960 + lean * tail, 540 - b.y + 0.4 * lean * tail, 10 + R.high * tail, hx, hy, hz, R.half)
      heads[i]!.position.set(hx, hy, hz)
      heads[i]!.scale.setScalar(R.half * 8)
    })

    const S = MARK.split
    const firing = film && up && f >= SPLIT_AT - SPLIT.grow && f < SPLIT_AT + S.hold
    const sp = splitShot()
    const sx = sp.at.x - 960, sy = 540 - sp.at.y
    const d = Math.hypot(sx - x, sy - y) || 1
    const ux = (sx - x) / d, uy = (sy - y) / d
    const split = f >= SPLIT_AT
    const fade = split ? Math.max(0, 1 - (f - SPLIT_AT) / S.hold) : 1
    shot.forEach((mesh, i) => { mesh.visible = firing && (i === 0 || split) })
    burst.visible = firing && split
    if (firing) {
      const grown = Math.min(1, (f - SPLIT_AT + SPLIT.grow + 1) / SPLIT.grow)
      const w = S.half * (0.85 + 0.3 * hash01(Math.round(f), 4, 82)) * (0.4 + 0.6 * fade)
      lay(shot[0]!.geometry, x + ux * S.mouth, y + uy * S.mouth, S.high, x + ux * d * grown, y + uy * d * grown, 40, w)
      if (split) {
        lay(shot[1]!.geometry, sx, sy, 40, sx + sp.up.x * sp.reach, sy - sp.up.y * sp.reach, 40, w * 0.7)
        lay(shot[2]!.geometry, sx, sy, 40, sx + sp.down.x * S.reach, sy - sp.down.y * S.reach, 40, w * 0.7)
        burst.position.set(sx, sy, 44)
        burst.scale.setScalar(w * 12)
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
      const a = Math.atan2(ty - y, tx - x) + side * (B.span * (1 - u) - B.over * past)
      const dx = Math.cos(a), dy = Math.sin(a)
      const full = since < -B.lead ? B.thin / B.half : Math.max(0, 1 - Math.max(0, since - B.pass) / B.fade)
      const w = B.half * full * (0.85 + 0.3 * hash01(Math.round(f), i, 83))
      lay(beams[i]!.geometry, x + dx * B.mouth, y + dy * B.mouth, B.high[0], x + dx * B.reach, y + dy * B.reach, B.high[1], w)
      lay(sheaths[i]!.geometry, x + dx * B.mouth, y + dy * B.mouth, B.high[0], x + dx * B.reach, y + dy * B.reach, B.high[1], w * B.sheath)
      ends[i]!.position.set(x + dx * B.mouth, y + dy * B.mouth, B.high[0])
      ends[i]!.scale.setScalar(w * B.end * 2)
    })

    shock('stage2', frame, x, y)
    shock('slam', frame, x, y)
  }
  return { pose }
}
