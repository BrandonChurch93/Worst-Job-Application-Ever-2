import * as THREE from 'three'
import { slabAt, slabMatrix } from '../../arena/lava/slabs'
import { hash01 } from '../../core/random'
import { roomLightNow } from '../../arena/roomlight'
import { SHOCK, bossTurnAt, shockAt } from '../film/act'
import { FILM_BREAKS, SLAM, SPLIT, SPLIT_AT, splitShot } from '../film/breaks'
import { CUE, SCENE } from '../film/cues'
import { PARRIES } from '../fight/parries'
import { BODY, hullPointAt } from '../film/top'
import { CANNON } from './numbers'
import { K } from './pose'
import { SOLID } from '../tune'
import { band, lay, order, quad, soft, star, underBar } from './draw'

export const MARK = {
  clear: 0.012,
  rocket: {
    warn: 30, fall: 14, high: 1100, lean: 320, half: 6, ring: 1.6, segs: 48, dim: 0.2, flick: 0.3, add: 1, spin: 0.8,
    close: 20, blink: [2, 3], bright: [3, 6, 5], late: 0.5, char: [[0.66, 0.05, 0.035, 0.03, 0], [0.8, 0.05, 0.035, 0.03, 0.7], [1.01, 0.05, 0.035, 0.03, 0.75], [1.16, 0.05, 0.035, 0.03, 0]],
    pool: [[0.6, 1, 0.2, 0.04, 0], [0.795, 1, 0.24, 0.05, 0.22], [0.805, 1, 0.5, 0.16, 1], [0.835, 1, 0.5, 0.16, 1], [0.845, 1, 0.24, 0.05, 0.3], [0.955, 1, 0.24, 0.05, 0.3], [0.965, 1, 0.62, 0.24, 1], [1, 1, 0.62, 0.24, 1], [1.01, 1, 0.24, 0.05, 0.25], [1.3, 1, 0.2, 0.04, 0]],
    blast: { long: 12, far: 3.2, flash: 6 },
    burn: [[0.5, 0.6, 0.12, 0.02, 0], [0.88, 1, 0.32, 0.05, 0.7], [1.04, 1, 0.72, 0.28, 0.95], [1.28, 0.9, 0.2, 0.03, 0]],
    flame: { high: [70, 0], knee: 0.3, lean: 0.86, jag: [0.35, 1.3], cool: 260, flat: 40, every: 2, wall: [[1, 0.88, 0.55, 1], [1, 0.5, 0.1, 0.8], [0.8, 0.15, 0.02, 0]] }
  },
  split: {
    reach: 1100, hold: 18, half: 9, tail: 4, high: 165, mouth: 105, floor: 6, fork: [14, 40], flash: [44, 3], wide: 3,
    scorch: [[0, 0.03, 0.025, 0.02, 0.92], [0.5, 0.03, 0.025, 0.02, 0.86], [0.8, 0.04, 0.03, 0.025, 0.5], [1, 0.04, 0.03, 0.025, 0]],
    ember: [[0, 1, 0.62, 0.2, 1], [0.22, 1, 0.36, 0.05, 0.7], [0.5, 0.7, 0.1, 0.02, 0]],
    chips: { count: 70, sparks: 40, size: [1.5, 5], spark: [1, 2.5], out: [1.2, 6.5], on: 2.5, up: [7, 18], pull: 0.9, life: 44, glow: [1, 0.55, 0.12] }
  },
  beams: { span: 0.56, lead: 10, tell: 8, thin: 2, swell: 3, over: 0.04, pass: 2, fade: 4, reach: 1150, half: 13, sheath: 2.8, high: [112, 46], muzzle: (CANNON.pivotX + CANNON.brake[1]) * K, breech: (CANNON.pivotX + CANNON.breech[0]) * K, bore: (CANNON.z + BODY.risen) * K, end: 2.6, hit: [260, 70], hitFor: 5, sides: [1, -1, -1, 1] },
  shock: {
    segs: 96, jag: [0.55, 1.45], lift: 9, flash: 3, after: 0.9, night: 0.45, ring: [1, 3], haze: { slam: [560, 700], stage2: [330, 440] },
    dust: [[0.9, 0, 0.3, 0.27, 0.24, 0], [0.93, 0.7, 0.34, 0.3, 0.26, 0.35], [0.955, 1, 0.38, 0.33, 0.28, 0.3], [0.975, 0.5, 0.36, 0.3, 0.24, 0.2], [0.99, 0, 0.36, 0.3, 0.24, 0]],
    glow: [[0.975, 0, 1, 0.4, 0.08, 0], [0.992, 0.35, 1, 0.55, 0.16, 0.8], [1, 0, 1, 0.92, 0.7, 1]],
    scorch: [[0.25, 0.05, 0.04, 0.035, 0], [0.6, 0.05, 0.04, 0.035, 0.5], [0.93, 0.04, 0.03, 0.025, 0.78], [0.99, 0.04, 0.03, 0.025, 0.85], [1, 0.04, 0.03, 0.025, 0]],
    front: [[0.975, 1, 0.4, 0.08, 0], [0.991, 1, 0.5, 0.14, 0.85], [0.995, 1, 0.93, 0.72, 1], [1, 1, 0.95, 0.8, 1], [1.003, 1, 0.95, 0.8, 0]],
    pale: [[0, 1, 0.92, 0.78, 0.35], [1, 1, 0.92, 0.78, 0.8], [1.06, 1, 0.92, 0.78, 0]],
    chips: { count: 220, reach: [0.34, 0.85], ahead: 0.8, size: [2, 6], out: [12, 26], up: [8, 18], pull: 2.2, life: 16, colour: [0.1, 0.095, 0.09] },
    embers: { count: 110, reach: [0.1, 0.85], size: [2, 5], out: [1, 5], up: [2, 7], pull: 0.14, life: 22, colour: [1, 0.5, 0.1] }
  }
} as const

const fps = SCENE.fps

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
  const R = MARK.rocket
  const flatOf = (g: THREE.BufferGeometry, n: number): THREE.Mesh => { const mesh = order(new THREE.Mesh(g, paint(true, true)), n); mesh.frustumCulled = false; return mesh }
  const poolGeo = strip(() => R.pool.map(([r, ...c]) => [r, 0, ...c]), R.segs)
  const burnGeo = strip(() => R.burn.map(([r, ...c]) => [r, 0, ...c]), R.segs)
  const flameGeo = strip((i) => {
    const t = R.flame.jag[0] + (R.flame.jag[1] - R.flame.jag[0]) * hash01(i, 5, 73)
    return [[1, 0, ...R.flame.wall[0]], [1 - (1 - R.flame.lean) * R.flame.knee, R.flame.knee * t, ...R.flame.wall[1]], [R.flame.lean, t, ...R.flame.wall[2]]]
  }, R.segs)
  const pools = falls.map(() => flatOf(poolGeo, 46.3))
  const charGeo = strip(() => R.char.map(([r, ...c]) => [r, 0, ...c]), R.segs)
  const lamps = falls.map(() => { const mesh = order(new THREE.Mesh(charGeo, paint(false, true)), 46.29); mesh.frustumCulled = false; return mesh })
  const blasts = falls.map(() => flatOf(burnGeo, 46.31))
  const burns = falls.map(() => flatOf(burnGeo, 46.32))
  const flames = falls.map(() => { const mesh = order(new THREE.Mesh(flameGeo, paint(true, false)), 46.5); mesh.frustumCulled = false; return mesh })
  const P = MARK.split
  const struck = FILM_BREAKS.find((b) => b.arena === 'shot.0')!
  const char = order(new THREE.Mesh(strip(() => P.scorch.map(([r, ...c]) => [r, 0, ...c]), R.segs), paint(false, true)), 46.27)
  const ember = flatOf(strip(() => P.ember.map(([r, ...c]) => [r, 0, ...c]), R.segs), 46.28)
  const thrown = order(new THREE.InstancedMesh(chipGeo, chipMat, P.chips.count), 46.6)
  const sparks = order(new THREE.InstancedMesh(chipGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(P.chips.glow[0], P.chips.glow[1], P.chips.glow[2]), toneMapped: false }), P.chips.sparks), 46.61)
  for (const mesh of [char, thrown, sparks]) mesh.frustumCulled = false
  const shockMeshes = [shocks.slam, shocks.stage2].flatMap((s) => [...s.wall, ...s.floor, s.pale, s.chips, s.embers])
  for (const mesh of [...streaks, ...heads, ...shot, burst, ...sheaths, ...beams, ...ends, ...hits]) underBar(mesh, SOLID.frame, MARK.clear)
  object.add(char, ember, thrown, sparks, ...lamps, ...pools, ...blasts, ...burns, ...flames, ...streaks, ...heads, ...shot, burst, ...sheaths, ...beams, ...ends, ...hits, ...shockMeshes)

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
    const age = at.k * SHOCK[which].long
    for (const mesh of s.wall) { mesh.position.set(x, y, S.lift); mesh.scale.set(at.r, at.r, high[0] + (high[1] - high[0]) * at.k) }
    for (const mesh of [...s.floor, s.pale]) { mesh.position.set(x, y, S.lift); mesh.scale.set(at.r, at.r, 1) }
    const haze = S.haze[which]
    opaque(s.wall[0]!, at.fade * Math.min(1, Math.max(0, (haze[1] - at.r) / (haze[1] - haze[0]))))
    ;(s.wall[0]!.material as THREE.MeshBasicMaterial).color.setScalar(1 - S.night * light)
    opaque(s.wall[1]!, at.fade * at.fade * light * (age < S.flash ? 1 : S.after))
    opaque(s.floor[0]!, at.fade)
    opaque(s.floor[1]!, at.fade * at.fade * light)
    s.pale.visible = age < S.flash
    opaque(s.pale, light * (1 - age / S.flash))
    for (const [mesh, C, salt] of [[s.chips, S.chips, s.salt], [s.embers, { ...S.embers, ahead: 1 }, s.salt + 7]] as const) {
      for (let i = 0; i < C.count; i++) {
        const reach = C.reach[0] + (C.reach[1] - C.reach[0]) * hash01(i, salt, 74)
        const t = age - (1 - Math.sqrt(1 - reach * C.ahead)) * SHOCK[which].long
        const z = (C.up[0] + (C.up[1] - C.up[0]) * hash01(i, salt, 75)) * t - 0.5 * C.pull * t * t
        const size = t < 0 || t > C.life || z < 0 ? 0 : C.size[0] + (C.size[1] - C.size[0]) * hash01(i, salt, 76)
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
      const heat = Math.max(0, 1 - since / R.flame.cool)
      burns[i]!.visible = burning && since < R.flame.flat
      flames[i]!.visible = burning && heat > 0
      if (burning) {
        onSlab(burns[i]!, b.x, b.y, 8, b.r, f)
        opaque(burns[i]!, Math.max(0, 1 - since / R.flame.flat) * (0.5 + 0.5 * flick) * light)
        if (heat > 0) {
          const beat = Math.floor(f / R.flame.every)
          onSlab(flames[i]!, b.x, b.y, 8, b.r, f, (R.flame.high[1] + (R.flame.high[0] - R.flame.high[1]) * heat) * (0.7 + 0.6 * hash01(beat, i, 85)), hash01(beat, i, 86) * Math.PI * 2)
          opaque(flames[i]!, Math.min(1, heat * 2) * light)
        }
      }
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
    const flat = hit && age < R.flame.flat
    char.visible = flat
    ember.visible = flat
    if (flat) {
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

    shock('stage2', frame, x, y)
    shock('slam', frame, x, y)
  }
  return { pose }
}
