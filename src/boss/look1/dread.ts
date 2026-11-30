import * as THREE from 'three'
import { roomDimNow, roomLightNow } from '../../arena/roomlight'
import { hash01 } from '../../core/random'
import { headingAt, tellAt } from '../film/act'
import { FILM_BREAKS, STRAFE, SWEEP, strafeReachAt, sweepAngleAt, sweepReach } from '../film/breaks'
import { CUE, SCENE, cueEnd, filmFrameNow } from '../film/cues'
import type { BossView } from '../view'
import type { Model } from './model'
import { GUN, HIPS, HULL, LEG } from './numbers'
import { K, legIk, type Pose } from './pose'

export const TALL = { legs: 1.75, thick: 1.3, drop: 24, pitch: 0.13, from: 70, to: 10, fall: 5 } as const
export const EYE = { wide: 2 * HULL.hy - 10, deep: 26, high: 16, pupil: 44, cone: 900, spread: 0.16, red: [1, 0.05, 0.02], white: [3, 2.4, 1.6], tint: 0.55, open: 40, flare: [150, 410] } as const
export const FURNACE = { floor: 520, dark: [0.06, 0.03, 0.02, 0.5], glow: [1, 0.36, 0.04, 0.6], inner: 620, seam: [2.2, 0.62, 0.1], beat: 5, smoke: 10, rise: 420, back: 440, puff: [50, 190], grey: 0.09, thin: 0.38, embers: 30, spark: [7, 15] } as const
export const BEAM = { half: 15, glow: 3.2, mouth: 105, high: 100, tell: 1.5, strike: 9, hot: 4.5, steps: 160, trench: [56, 20, 9], cool: 2.6, fan: 0.16, dark: [0.07, 0.04, 0.03], hot3: [[1, 0.93, 0.7], [1, 0.5, 0.06], [0.5, 0.07, 0.02]] } as const
export const TRACER = { half: 3, muzzle: 75, flash: 46, colour: [1, 0.9, 0.55] } as const
export const CRATER = { sides: 26, lip: 1.9, core: 0.7, cool: 1.1, long: 1.5, soot: [0.16, 0.13, 0.12], pit: [0.03, 0.025, 0.025], hot: [1, 0.5, 0.08], ash: [0.2, 0.035, 0.015], night: 0.12, ember: 2.5 } as const

const fps = SCENE.fps
const ease = (t: number): number => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k) }

const soft = (): THREE.DataTexture => {
  const n = 48
  const d = new Uint8Array(n * n * 4)
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const r = Math.hypot(i - (n - 1) / 2, j - (n - 1) / 2) / (n / 2)
    const a = Math.max(0, 1 - r)
    d.set([255, 255, 255, Math.round(255 * a * a * (3 - 2 * a))], (j * n + i) * 4)
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat)
  t.magFilter = THREE.LinearFilter
  t.minFilter = THREE.LinearFilter
  t.needsUpdate = true
  return t
}

const band = (): THREE.DataTexture => {
  const n = 32
  const d = new Uint8Array(n * 4)
  for (let i = 0; i < n; i++) {
    const r = Math.abs(i - (n - 1) / 2) / (n / 2)
    const a = Math.max(0, 1 - r)
    const core = Math.min(1, Math.max(0, (a - 0.55) / 0.25))
    d.set([255, Math.round(255 * (0.25 + 0.75 * core)), Math.round(255 * core), Math.round(255 * Math.min(1, a * 1.6))], i * 4)
  }
  const t = new THREE.DataTexture(d, n, 1, THREE.RGBAFormat)
  t.magFilter = THREE.LinearFilter
  t.minFilter = THREE.LinearFilter
  t.needsUpdate = true
  return t
}

const order = <T extends THREE.Object3D>(o: T, n: number): T => { o.renderOrder = n; o.userData.order = n; return o }

const star = (): THREE.BufferGeometry => {
  const g = new THREE.BufferGeometry()
  const h = 0.5
  g.setAttribute('position', new THREE.Float32BufferAttribute([-h, -h, 0, h, -h, 0, -h, h, 0, h, h, 0, -h, 0, -h, h, 0, -h, -h, 0, h, h, 0, h, 0, -h, -h, 0, h, -h, 0, -h, h, 0, h, h], 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0, 0, 1, 1, 1], 2))
  g.setIndex([0, 1, 2, 2, 1, 3, 4, 5, 6, 6, 5, 7, 8, 9, 10, 10, 9, 11])
  return g
}

const ringed = (r: number, inner: readonly number[], outer: readonly number[]): THREE.BufferGeometry => {
  const g = new THREE.CircleGeometry(r, 48)
  const cols: number[] = []
  for (let i = 0; i < g.attributes.position!.count; i++) cols.push(...(i === 0 ? inner : outer))
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 4))
  return g
}

const rough = (sides: number, salt: number, edge: number): THREE.BufferGeometry => {
  const g = new THREE.CircleGeometry(1, sides)
  const p = g.attributes.position as THREE.BufferAttribute
  for (let i = 1; i < p.count; i++) {
    const k = 1 + edge * (hash01((i - 1) % sides, salt, 61) - 0.5)
    p.setXY(i, p.getX(i) * k, p.getY(i) * k)
  }
  return g
}

const quad = (): THREE.BufferGeometry => {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(24), 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0, 0, 1, 1, 1], 2))
  g.setIndex([0, 1, 2, 2, 1, 3, 4, 5, 6, 6, 5, 7])
  return g
}

const lay = (g: THREE.BufferGeometry, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, w: number): void => {
  const d = Math.hypot(x1 - x0, y1 - y0) || 1
  const nx = -(y1 - y0) / d, ny = (x1 - x0) / d
  const at = g.attributes.position as THREE.BufferAttribute
  at.setXYZ(0, x0 + nx * w, y0 + ny * w, z0)
  at.setXYZ(1, x0 - nx * w, y0 - ny * w, z0)
  at.setXYZ(2, x1 + nx * w, y1 + ny * w, z1)
  at.setXYZ(3, x1 - nx * w, y1 - ny * w, z1)
  at.setXYZ(4, x0, y0, z0 - w)
  at.setXYZ(5, x0, y0, z0 + w)
  at.setXYZ(6, x1, y1, z1 - w)
  at.setXYZ(7, x1, y1, z1 + w)
  at.needsUpdate = true
}

export function makeDread(m: Model, figure: THREE.Group, object: THREE.Group): { pose(view: BossView, p: Pose): void } {
  const dot = soft()
  const puffs = star()
  const flat = (c: readonly number[], additive = false): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ map: dot, color: new THREE.Color(c[0]!, c[1]!, c[2]!), transparent: true, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })
  const tint = (): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })
  const plain = (): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })
  const lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.2, 0.05), toneMapped: false })
  const pupilMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(EYE.white[0], EYE.white[1], EYE.white[2]), toneMapped: false })
  const seamMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(FURNACE.seam[0], FURNACE.seam[1], FURNACE.seam[2]), toneMapped: false })
  const dark = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.5, metalness: 0.6 })
  const eye = new THREE.Group()
  const brow = new THREE.Mesh(new THREE.BoxGeometry(EYE.deep + 16, EYE.wide + 18, EYE.high + 14), dark)
  const slit = new THREE.Mesh(new THREE.BoxGeometry(EYE.deep, EYE.wide, EYE.high), lamp)
  slit.position.set(12, 0, 3)
  const pupil = new THREE.Mesh(new THREE.BoxGeometry(EYE.deep + 4, EYE.pupil, EYE.high + 4), pupilMat)
  pupil.position.set(14, 0, 4)
  const flareMat = flat([1, 0.25, 0.08], true)
  const flare = order(new THREE.Mesh(puffs, flareMat), 46)
  flare.position.set(20, 0, 6)
  eye.add(brow, slit, pupil, flare)
  eye.position.set(HULL.hx - 6, 0, HULL.top + 4)
  eye.rotation.y = -0.7
  const seams = [1, -1].map((side) => { const s = new THREE.Mesh(new THREE.BoxGeometry(2 * HULL.hx - 150, 10, 6), seamMat); s.position.set(-20, side * (HULL.hy - 14), HULL.top + 2); return s })
  m.body.add(eye, ...seams)

  const fan = new THREE.BufferGeometry()
  const half = Math.tan(EYE.spread) * EYE.cone
  fan.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, EYE.cone, -half, 0, EYE.cone, half, 0], 3))
  fan.setAttribute('color', new THREE.Float32BufferAttribute([...EYE.red, EYE.tint, ...EYE.red, 0, ...EYE.red, 0], 4))
  const coneMat = tint()
  const cone = order(new THREE.Mesh(fan, coneMat), 45.7)
  const scorch = order(new THREE.Mesh(ringed(FURNACE.floor, FURNACE.dark, [FURNACE.dark[0], FURNACE.dark[1], FURNACE.dark[2], 0]), tint()), 45.5)
  scorch.position.z = 18
  const glowMat = tint()
  const glow = order(new THREE.Mesh(ringed(FURNACE.inner, FURNACE.glow, [FURNACE.glow[0], FURNACE.glow[1], FURNACE.glow[2], 0]), glowMat), 45.6)
  glow.position.z = 21
  const puff = (c: readonly number[]): THREE.SpriteMaterial => new THREE.SpriteMaterial({ map: dot, color: new THREE.Color(c[0]!, c[1]!, c[2]!), transparent: true, depthWrite: false, toneMapped: false })
  const smokeMat = Array.from({ length: FURNACE.smoke }, () => puff([FURNACE.grey, FURNACE.grey, FURNACE.grey * 1.1]))
  const smoke = smokeMat.map((mat) => order(new THREE.Sprite(mat), 53))
  const emberMat = Array.from({ length: FURNACE.embers }, () => puff([1, 0.42, 0.04]))
  const embers = emberMat.map((mat) => order(new THREE.Sprite(mat), 54))
  const dress = new THREE.Group()
  dress.add(cone, scorch, glow, ...smoke, ...embers)
  figure.add(dress)

  const beamGeo = quad()
  const bandMap = band()
  const beamMat = new THREE.MeshBasicMaterial({ map: bandMap, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide })
  const beam = order(new THREE.Mesh(beamGeo, beamMat), 47)
  beam.frustumCulled = false
  const haloGeo = quad()
  const haloMat = new THREE.MeshBasicMaterial({ map: bandMap, color: new THREE.Color(1, 0.45, 0.12), transparent: true, opacity: 0.55, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide })
  const halo = order(new THREE.Mesh(haloGeo, haloMat), 46.9)
  halo.frustumCulled = false
  const strikeMat = flat([1, 0.5, 0.1])
  strikeMat.depthTest = false
  const strike = order(new THREE.Mesh(puffs, strikeMat), 48)
  const hotMat = flat([1, 1, 0.9])
  hotMat.depthTest = false
  const hot = order(new THREE.Mesh(puffs, hotMat), 49)
  const mouth = order(new THREE.Mesh(puffs, hotMat), 49)

  const N = BEAM.steps
  const trenchGeo = new THREE.BufferGeometry()
  trenchGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(3 * 8 * (N + 1)), 3))
  trenchGeo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(4 * 8 * (N + 1)), 4))
  const ix: number[] = []
  for (let k = 0; k < 4; k++) for (let i = 0; i < N; i++) { const o = k * 2 * (N + 1) + 2 * i; ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3) }
  trenchGeo.setIndex(ix)
  const trench = order(new THREE.Mesh(trenchGeo, tint()), 45.8)
  trench.frustumCulled = false

  const tracerMat = new THREE.MeshBasicMaterial({ map: bandMap, color: new THREE.Color(TRACER.colour[0], TRACER.colour[1], TRACER.colour[2]), transparent: true, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide })
  const tracers = [-1, 1].map(() => { const t = order(new THREE.Mesh(quad(), tracerMat), 47); t.frustumCulled = false; return t })
  const flashes = [-1, 1].map(() => order(new THREE.Mesh(puffs, hotMat), 49))

  const holes = FILM_BREAKS.filter((b) => b.r > 0)
  const layer = (salt: number, edge: number, n: number): THREE.InstancedMesh => {
    const mesh = order(new THREE.InstancedMesh(rough(CRATER.sides, salt, edge), plain(), holes.length), n)
    mesh.frustumCulled = false
    return mesh
  }
  const lips = layer(1, 1.1, 45.82)
  const pits = layer(2, 0.45, 45.84)
  const cores = layer(3, 0.7, 45.86)
  ;(cores.material as THREE.MeshBasicMaterial).map = dot
  object.add(trench, lips, pits, cores, halo, beam, strike, hot, mouth, ...tracers, ...flashes)

  const m4 = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const v = new THREE.Vector3()
  const sc = new THREE.Vector3()
  const col = new THREE.Color()
  const axis = new THREE.Vector3(0, 0, 1)
  const hole = (mesh: THREE.InstancedMesh, i: number, x: number, y: number, z: number, r: number, turn: number, c: readonly number[]): void => {
    q.setFromAxisAngle(axis, turn)
    m4.compose(v.set(x - 960, 540 - y, z), q, sc.set(r * CRATER.long, r, 1))
    mesh.setMatrixAt(i, m4)
    mesh.setColorAt(i, col.setRGB(c[0]!, c[1]!, c[2]!))
  }
  const sweepEnd = cueEnd('SWEEP')

  const pose = (view: BossView, p: Pose): void => {
    const frame = filmFrameNow()
    const b = view.boss
    const film = frame !== null
    const f = frame ?? 0
    const up = film && p.shown && b.beaten * TALL.fall < 1 && p.gone <= 0
    const tall = up ? ease((f - CUE.FORMED + TALL.from) / (TALL.from - TALL.to)) * (1 - ease(b.beaten * TALL.fall)) : 0
    const live = tall > 0
    figure.rotation.z = 0
    eye.visible = live
    for (const s of seams) s.visible = live
    dress.visible = live

    const turned = film && up ? headingAt(f) : null
    if (turned !== null) figure.rotation.z = -turned - p.body.yaw

    const shade = Math.max(CRATER.night, roomDimNow())
    const ember = 1 + CRATER.ember * roomLightNow()
    const lipDark = [BEAM.dark[0] * shade, BEAM.dark[1] * shade, BEAM.dark[2] * shade]
    const since = film ? (f - CUE.SWEEP) / fps : -1
    const firing = film && f >= CUE.SWEEP && f <= sweepEnd
    const warning = film && !firing && f < CUE.SWEEP && tellAt(f) > 0 && f >= CUE.SWEEP - 40
    beam.visible = firing || warning
    halo.visible = firing
    strike.visible = firing
    hot.visible = firing
    mouth.visible = firing || warning
    trench.visible = film && since >= 0
    if (trench.visible) {
      const at = trenchGeo.attributes.position as THREE.BufferAttribute
      const c4 = trenchGeo.attributes.color as THREE.BufferAttribute
      const total = (sweepEnd - CUE.SWEEP) / fps
      for (let k = 0; k < 4; k++) for (let i = 0; i <= N; i++) {
        const share = i / N
        const a = sweepAngleAt(CUE.SWEEP + share * (sweepEnd - CUE.SWEEP))
        const age = since - share * total
        const o = k * 2 * (N + 1) + 2 * i
        const reach = sweepReach(a)
        const dx = Math.cos(a), dy = -Math.sin(a)
        if (k === 3) {
          at.setXYZ(o, p.x + dx * SWEEP.near, p.y + dy * SWEEP.near, 5)
          at.setXYZ(o + 1, p.x + dx * reach, p.y + dy * reach, 5)
          c4.setXYZW(o, lipDark[0]!, lipDark[1]!, lipDark[2]!, 0)
          c4.setXYZW(o + 1, lipDark[0]!, lipDark[1]!, lipDark[2]!, age < 0 ? 0 : BEAM.fan)
          continue
        }
        const jag = k === 0 ? 0.35 + 1.3 * hash01(i, k, 43) : 0.6 + 0.8 * hash01(i >> 1, k, 44)
        const w = age < 0 ? 0 : (BEAM.trench[k]! / 2) * jag
        const r = reach + (k === 0 ? 0 : 4 * (hash01(i, 5, 45) - 0.5))
        at.setXYZ(o, p.x + dx * (r - w), p.y + dy * (r - w), 6 + k)
        at.setXYZ(o + 1, p.x + dx * (r + w), p.y + dy * (r + w), 6 + k)
        const heat = Math.exp(-Math.max(0, age) / BEAM.cool)
        const h = BEAM.hot3
        const c3 = k === 0 ? lipDark : k === 1 ? [(h[2][0] + (h[1][0] - h[2][0]) * heat) * ember, (h[2][1] + (h[1][1] - h[2][1]) * heat) * ember, (h[2][2] + (h[1][2] - h[2][2]) * heat) * ember] : [h[1][0] + (h[0][0] - h[1][0]) * heat, h[1][1] + (h[0][1] - h[1][1]) * heat, h[1][2] + (h[0][2] - h[1][2]) * heat]
        const al = age < 0 ? 0 : k === 0 ? 0.94 : k === 1 ? 0.95 : (0.25 + 0.75 * heat) * (heat + (1 - heat) * hash01(i >> 2, 9, 46))
        c4.setXYZW(o, c3[0]!, c3[1]!, c3[2]!, al)
        c4.setXYZW(o + 1, c3[0]!, c3[1]!, c3[2]!, al)
      }
      at.needsUpdate = true
      c4.needsUpdate = true
    }
    if (firing || warning) {
      const a = firing ? sweepAngleAt(f) : (turned ?? 0)
      const dx = Math.cos(a), dy = -Math.sin(a)
      const reach = sweepReach(a)
      const w = firing ? BEAM.half * (0.85 + 0.3 * hash01(Math.round(f), 3, 41)) : BEAM.tell
      beamMat.opacity = firing ? 1 : 0.5 * tellAt(f)
      lay(beamGeo, p.x + dx * BEAM.mouth, p.y + dy * BEAM.mouth, BEAM.high, p.x + dx * reach, p.y + dy * reach, 6, w)
      lay(haloGeo, p.x + dx * BEAM.mouth, p.y + dy * BEAM.mouth, BEAM.high, p.x + dx * reach, p.y + dy * reach, 6, w * BEAM.glow)
      strike.position.set(p.x + dx * reach, p.y + dy * reach, 14)
      strike.scale.setScalar(w * BEAM.strike)
      hot.position.set(p.x + dx * reach, p.y + dy * reach, 16)
      hot.scale.setScalar(w * BEAM.hot)
      mouth.position.set(p.x + dx * BEAM.mouth, p.y + dy * BEAM.mouth, BEAM.high)
      mouth.scale.setScalar(firing ? w * 4 : 30 * tellAt(f))
    }

    const reach = film ? strafeReachAt(f) : 0
    const stitching = film && up && reach > STRAFE.near && reach < STRAFE.far
    tracers.forEach((t, i) => {
      const on = stitching && hash01(Math.round(f), i, 71) > 0.3
      t.visible = on
      flashes[i]!.visible = on
      if (!on) return
      const side = i === 0 ? -1 : 1
      const a = STRAFE.heading * Math.PI / 180
      const dx = Math.cos(a), dy = -Math.sin(a)
      const ox = p.x + side * STRAFE.side * Math.sin(a), oy = p.y - side * STRAFE.side * Math.cos(a)
      const r = reach - STRAFE.step * hash01(Math.round(f), i, 72)
      lay(t.geometry, ox + dx * TRACER.muzzle, oy + dy * TRACER.muzzle, GUN.z * K, ox + dx * r, oy + dy * r, 6, TRACER.half)
      flashes[i]!.position.set(ox + dx * r, oy + dy * r, 12)
      flashes[i]!.scale.setScalar(TRACER.flash * (0.7 + 0.6 * hash01(Math.round(f), i, 73)))
    })

    lips.visible = film
    pits.visible = film
    cores.visible = film
    if (film) {
      holes.forEach((c, i) => {
        const age = (f - c.frame) / fps
        const on = age >= 0
        const grow = on ? Math.min(1, 0.4 + age * 6) : 0
        const heat = on ? Math.exp(-age / CRATER.cool) : 0
        const turn = -Math.atan2(c.y - c.fromY, c.x - c.fromX)
        hole(lips, i, c.x, c.y, 6.2, c.r * CRATER.lip * grow, turn, [CRATER.soot[0] * shade, CRATER.soot[1] * shade, CRATER.soot[2] * shade])
        hole(pits, i, c.x, c.y, 6.6, c.r * grow, turn, [CRATER.pit[0] * shade, CRATER.pit[1] * shade, CRATER.pit[2] * shade])
        hole(cores, i, c.x, c.y, 7, c.r * CRATER.core * grow * (0.3 + 0.7 * heat), turn, [(CRATER.ash[0] + (CRATER.hot[0] - CRATER.ash[0]) * heat) * ember, (CRATER.ash[1] + (CRATER.hot[1] - CRATER.ash[1]) * heat) * ember, (CRATER.ash[2] + (CRATER.hot[2] - CRATER.ash[2]) * heat) * ember])
      })
      for (const mesh of [lips, pits, cores]) { mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true }
    }

    if (!live) return
    const legs = 1 + (TALL.legs - 1) * tall
    const thick = 1 + (TALL.thick - 1) * tall
    const pitch = TALL.pitch * tall
    m.body.position.z -= TALL.drop * tall
    m.body.rotation.y += pitch
    p.legs.forEach((l, i) => {
      if (l.show <= 0) return
      const g = m.legs[i]!
      const h = HIPS[i]!
      const hip: [number, number, number] = [l.hip[0], l.hip[1], l.hip[2] - TALL.drop * tall - h[0] * Math.sin(pitch)]
      const ik = legIk(hip, l.foot, (h[0] * h[1] > 0 ? 1 : -1) * LEG.lean, LEG.a * legs, LEG.b * legs)
      g.upper.position.set(...hip)
      g.upper.rotation.set(0, -ik.up, ik.yaw)
      g.upper.scale.set(legs, thick, thick)
      g.lower.position.set(...ik.knee)
      g.lower.rotation.set(0, -ik.down, ik.yaw2)
      g.lower.scale.set(legs, thick, thick)
    })
    const beat = 0.75 + 0.25 * Math.sin(view.time * FURNACE.beat)
    const tell = Math.max(tellAt(f), b.big && b.big.firedAt === null ? b.big.tell : 0)
    const open = ease((f - CUE.FORMED + EYE.open) / EYE.open)
    eye.scale.set(1, 1, 0.15 + 0.85 * open)
    seamMat.color.setRGB(FURNACE.seam[0] * beat * tall, FURNACE.seam[1] * beat * tall, FURNACE.seam[2] * beat * tall)
    glowMat.opacity = beat * tall
    dress.position.set(p.body.x, p.body.y, 0)
    const c = Math.cos(p.body.yaw)
    const sn = Math.sin(p.body.yaw)
    const to = Math.atan2(540 - view.arrow.y - p.y, view.arrow.x - 960 - p.x) - figure.rotation.z
    const off = Math.max(-1, Math.min(1, Math.sin(to - p.body.yaw) * 1.6)) * (EYE.wide - EYE.pupil) / 2
    cone.position.set(HULL.hx * c - off * sn, HULL.hx * sn + off * c, 24)
    cone.rotation.z = to
    coneMat.opacity = Math.min(1, 0.6 + 0.4 * tell) * open
    pupil.position.y = off
    flare.position.y = off
    flare.scale.setScalar(EYE.flare[0] + (EYE.flare[1] - EYE.flare[0]) * tell)
    pupilMat.color.setRGB(EYE.white[0] * (1 + tell), EYE.white[1] * (1 + tell), EYE.white[2] * (1 + tell))
    smoke.forEach((s, i) => {
      const t = (view.time * (0.22 + 0.1 * hash01(i, 1, 51)) + hash01(i, 2, 51)) % 1
      const side = i % 2 === 0 ? -1 : 1
      const lx = -HULL.hx - 20 - FURNACE.back * t
      const ly = side * (HULL.hy + 20 + 60 * t * hash01(i, 6, 51))
      s.position.set(lx * c - ly * sn, lx * sn + ly * c, HULL.top + FURNACE.rise * t)
      s.scale.setScalar(FURNACE.puff[0] + (FURNACE.puff[1] - FURNACE.puff[0]) * t)
      smokeMat[i]!.opacity = FURNACE.thin * tall * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.1)), 0.7)
    })
    embers.forEach((s, i) => {
      const t = (view.time * (0.35 + 0.4 * hash01(i, 1, 52)) + hash01(i, 2, 52)) % 1
      const r = 90 + 300 * hash01(i, 3, 52)
      const a = 6.283 * hash01(i, 4, 52) + 1.5 * t
      s.position.set(Math.cos(a) * r * (0.6 + 0.6 * t), Math.sin(a) * r * (0.6 + 0.6 * t), 40 + 520 * t)
      s.scale.setScalar(FURNACE.spark[0] + (FURNACE.spark[1] - FURNACE.spark[0]) * hash01(i, 5, 52))
      emberMat[i]!.opacity = tall * Math.sin(Math.PI * t)
    })
  }
  return { pose }
}
