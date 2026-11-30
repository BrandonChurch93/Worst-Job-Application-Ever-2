import * as THREE from 'three'
import type { BossView, ViewBreak } from '../view'
import { hash01 } from '../../core/random'
import { lowOf, poseOf as lensOf, type Rig, type Shot } from '../finish/camera'
import type { Model } from './model'
import { HIPS, HULL, LEG } from './numbers'
import { K, legIk, type Pose } from './pose'

// A spike for the plan, off unless a switch is set by hand: `on` the tall stance, the eye and the furnace; `size` how many times its size it is drawn; `lens` the low lens in the film's fight; `sweep` the age in seconds of one swept beam, below 0 for none.
export const SPIKE = { on: false, size: 1, lens: false, sweep: -1 }
export const TALL = { legs: 1.75, thick: 1.3, drop: 24, pitch: 0.13 } as const
export const EYE = { wide: 2 * HULL.hy - 10, deep: 26, high: 16, pupil: 44, cone: 900, spread: 0.16, red: [1, 0.05, 0.02], white: [3, 2.4, 1.6], tint: 0.8 } as const
export const FURNACE = { floor: 520, dark: [0.06, 0.03, 0.02, 0.78], glow: [1, 0.36, 0.04, 0.9], inner: 330, seam: [2.2, 0.62, 0.1], beat: 5, smoke: 26, rise: 560, back: 300, puff: [150, 520], black: 0.96, embers: 46, spark: [7, 15] } as const
export const SWEEP = { from: 150, to: 395, seconds: 1.6, r: 590, near: 130, wide: 70, parts: 20, beam: 24, mouth: 105, high: 100, trench: [58, 30, 12], cool: 1.4, steps: 96, dark: [0.07, 0.04, 0.03], hot: [[1, 0.93, 0.7], [1, 0.5, 0.06], [0.5, 0.07, 0.02]] } as const
export const LOW: { at: [number, number, number]; az: number; el: number; tall: number; fov: number } = { at: [0, 8, 170], az: -18, el: -12, tall: 560, fov: 56 }

const RAD = Math.PI / 180
const sweepAngle = (age: number): number => (SWEEP.from + (SWEEP.to - SWEEP.from) * Math.min(1, Math.max(0, age / SWEEP.seconds))) * RAD

export function sweepBreaks(time: number, x: number, y: number): ViewBreak[] {
  if (SPIKE.sweep < 0) return []
  const out: ViewBreak[] = []
  for (let i = 0; i < SWEEP.parts; i++) {
    const a1 = (SWEEP.from + ((SWEEP.to - SWEEP.from) * (i + 1)) / SWEEP.parts) * RAD
    out.push({ id: 100 + i, at: time - SPIKE.sweep + (SWEEP.seconds * (i + 1)) / SWEEP.parts, x0: x + Math.cos(a1) * SWEEP.near, y0: y + Math.sin(a1) * SWEEP.near, x1: x + Math.cos(a1) * SWEEP.r, y1: y + Math.sin(a1) * SWEEP.r, width: SWEEP.wide })
  }
  return out
}

export function lowShot(x = 960, y = 548): Shot {
  const rig: Rig = { at: [x - 960 + LOW.at[0], 540 - y + LOW.at[1], LOW.at[2]], az: LOW.az, el: LOW.el, tall: LOW.tall, fov: LOW.fov }
  return { pose: lensOf(rig), rig, low: lowOf(rig), tip: 0, view: 'charge', glare: 0 }
}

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

export function makeSpike(m: Model, figure: THREE.Group, object: THREE.Group): { pose(view: BossView, p: Pose): void } {
  const dot = soft()
  const puffs = star()
  const flat = (c: readonly number[], additive = false): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ map: dot, color: new THREE.Color(c[0]!, c[1]!, c[2]!), transparent: true, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })
  const tint = (): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })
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

  const smokeMat = Array.from({ length: FURNACE.smoke }, () => flat([0.03, 0.03, 0.035]))
  const smoke = smokeMat.map((mat) => order(new THREE.Mesh(puffs, mat), 53))
  const emberMat = Array.from({ length: FURNACE.embers }, () => flat([1, 0.42, 0.04]))
  const embers = emberMat.map((mat) => order(new THREE.Mesh(puffs, mat), 54))
  const dress = new THREE.Group()
  dress.add(cone, scorch, glow, ...smoke, ...embers)
  figure.add(dress)

  const beamGeo = new THREE.BufferGeometry()
  beamGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(24), 3))
  beamGeo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0, 0, 1, 1, 1], 2))
  beamGeo.setIndex([0, 1, 2, 2, 1, 3, 4, 5, 6, 6, 5, 7])
  const beamMat = new THREE.MeshBasicMaterial({ map: band(), transparent: true, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide })
  const beam = order(new THREE.Mesh(beamGeo, beamMat), 47)
  beam.frustumCulled = false
  const strikeMat = flat([1, 0.5, 0.1])
  strikeMat.depthTest = false
  const strike = order(new THREE.Mesh(puffs, strikeMat), 48)
  const hotMat = flat([1, 1, 0.9])
  hotMat.depthTest = false
  const hot = order(new THREE.Mesh(puffs, hotMat), 49)
  const mouth = order(new THREE.Mesh(puffs, hotMat), 49)
  const N = SWEEP.steps
  const trenchGeo = new THREE.BufferGeometry()
  trenchGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(3 * 6 * (N + 1)), 3))
  trenchGeo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(4 * 6 * (N + 1)), 4))
  const ix: number[] = []
  for (let k = 0; k < 3; k++) for (let i = 0; i < N; i++) { const o = k * 2 * (N + 1) + 2 * i; ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3) }
  trenchGeo.setIndex(ix)
  const trench = order(new THREE.Mesh(trenchGeo, tint()), 45.8)
  trench.frustumCulled = false
  object.add(trench, beam, strike, hot, mouth)

  const pose = (view: BossView, p: Pose): void => {
    const b = view.boss
    const up = p.shown && b.form >= 1 && b.beaten <= 0 && p.gone <= 0
    const live = SPIKE.on && up
    const size = up ? SPIKE.size : 1
    figure.scale.setScalar(K * size)
    figure.rotation.z = 0
    eye.visible = live
    for (const s of seams) s.visible = live
    dress.visible = live
    const age = up ? SPIKE.sweep : -1
    const firing = age >= 0 && age <= SWEEP.seconds
    beam.visible = firing
    strike.visible = firing
    hot.visible = firing
    mouth.visible = firing
    trench.visible = age >= 0
    if (age >= 0) {
      const at = trenchGeo.attributes.position as THREE.BufferAttribute
      const col = trenchGeo.attributes.color as THREE.BufferAttribute
      for (let k = 0; k < 3; k++) for (let i = 0; i <= N; i++) {
        const share = i / N
        const a = (SWEEP.from + (SWEEP.to - SWEEP.from) * share) * RAD
        const since = age - share * SWEEP.seconds
        const rough = k === 0 ? 0.7 + 0.6 * hash01(i, k, 43) : 0.8 + 0.4 * hash01(i, k, 44)
        const w = since < 0 ? 0 : (SWEEP.trench[k]! / 2) * rough
        const r = SWEEP.r + (k === 0 ? 0 : 5 * (hash01(i, 5, 45) - 0.5))
        const o = k * 2 * (N + 1) + 2 * i
        at.setXYZ(o, p.x + Math.cos(a) * (r - w), p.y - Math.sin(a) * (r - w), 6 + k)
        at.setXYZ(o + 1, p.x + Math.cos(a) * (r + w), p.y - Math.sin(a) * (r + w), 6 + k)
        const heat = Math.exp(-Math.max(0, since) / SWEEP.cool)
        const h = SWEEP.hot
        const c3 = k === 0 ? SWEEP.dark : k === 1 ? [h[2][0] + (h[1][0] - h[2][0]) * heat, h[2][1] + (h[1][1] - h[2][1]) * heat, h[2][2] + (h[1][2] - h[2][2]) * heat] : [h[1][0] + (h[0][0] - h[1][0]) * heat, h[1][1] + (h[0][1] - h[1][1]) * heat, h[1][2] + (h[0][2] - h[1][2]) * heat]
        const al = since < 0 ? 0 : k === 0 ? 0.9 : k === 1 ? 0.95 : 0.35 + 0.65 * heat
        col.setXYZW(o, c3[0]!, c3[1]!, c3[2]!, k === 0 ? 0 : al)
        col.setXYZW(o + 1, c3[0]!, c3[1]!, c3[2]!, k === 0 ? 0 : al)
        if (k === 0) { col.setW(o, al * (0.6 + 0.4 * hash01(i, 6, 45))); col.setW(o + 1, al * (0.6 + 0.4 * hash01(i, 7, 45))) }
      }
      at.needsUpdate = true
      col.needsUpdate = true
    }
    if (firing) {
      const a = sweepAngle(age)
      figure.rotation.z = -a - p.body.yaw
      const dx = Math.cos(a)
      const dy = -Math.sin(a)
      const x0 = p.x + dx * SWEEP.mouth * size
      const y0 = p.y + dy * SWEEP.mouth * size
      const z0 = SWEEP.high * size
      const x1 = p.x + dx * SWEEP.r
      const y1 = p.y + dy * SWEEP.r
      const w = SWEEP.beam * size * (0.85 + 0.3 * hash01(Math.round(view.time * 60), 3, 41))
      const at = beamGeo.attributes.position as THREE.BufferAttribute
      at.setXYZ(0, x0 + dy * w, y0 - dx * w, z0)
      at.setXYZ(1, x0 - dy * w, y0 + dx * w, z0)
      at.setXYZ(2, x1 + dy * w, y1 - dx * w, 6)
      at.setXYZ(3, x1 - dy * w, y1 + dx * w, 6)
      at.setXYZ(4, x0, y0, z0 - w)
      at.setXYZ(5, x0, y0, z0 + w)
      at.setXYZ(6, x1, y1, 6 - w)
      at.setXYZ(7, x1, y1, 6 + w)
      at.needsUpdate = true
      strike.position.set(x1, y1, 14)
      strike.scale.setScalar(w * 9)
      hot.position.set(x1, y1, 16)
      hot.scale.setScalar(w * 4.5)
      mouth.position.set(x0, y0, z0)
      mouth.scale.setScalar(w * 4)
    }
    if (!live) return
    m.body.position.z -= TALL.drop
    m.body.rotation.y += TALL.pitch
    p.legs.forEach((l, i) => {
      if (l.show <= 0) return
      const g = m.legs[i]!
      const h = HIPS[i]!
      const hip: [number, number, number] = [l.hip[0], l.hip[1], l.hip[2] - TALL.drop - h[0] * Math.sin(TALL.pitch)]
      const ik = legIk(hip, l.foot, (h[0] * h[1] > 0 ? 1 : -1) * LEG.lean, LEG.a * TALL.legs, LEG.b * TALL.legs)
      g.upper.position.set(...hip)
      g.upper.rotation.set(0, -ik.up, ik.yaw)
      g.upper.scale.set(TALL.legs, TALL.thick, TALL.thick)
      g.lower.position.set(...ik.knee)
      g.lower.rotation.set(0, -ik.down, ik.yaw2)
      g.lower.scale.set(TALL.legs, TALL.thick, TALL.thick)
    })
    const beat = 0.75 + 0.25 * Math.sin(view.time * FURNACE.beat)
    const tell = b.big && b.big.firedAt === null ? b.big.tell : 0
    seamMat.color.setRGB(FURNACE.seam[0] * beat, FURNACE.seam[1] * beat, FURNACE.seam[2] * beat)
    glowMat.opacity = beat
    dress.position.set(p.body.x, p.body.y, 0)
    const c = Math.cos(p.body.yaw)
    const sn = Math.sin(p.body.yaw)
    const to = Math.atan2(540 - view.arrow.y - p.y, view.arrow.x - 960 - p.x) - figure.rotation.z
    const off = Math.max(-1, Math.min(1, Math.sin(to - p.body.yaw) * 1.6)) * (EYE.wide - EYE.pupil) / 2
    cone.position.set(HULL.hx * c - off * sn, HULL.hx * sn + off * c, 24)
    cone.rotation.z = to
    coneMat.opacity = Math.min(1, 0.75 + 0.5 * tell)
    pupil.position.y = off
    flare.position.y = off
    flare.scale.setScalar(150 + 260 * tell)
    smoke.forEach((s, i) => {
      const t = (view.time * (0.22 + 0.1 * hash01(i, 1, 51)) + hash01(i, 2, 51)) % 1
      const side = hash01(i, 3, 51) < 0.5 ? -1 : 1
      const lx = -170 - FURNACE.back * t + 60 * (hash01(i, 4, 51) - 0.5)
      const ly = side * (50 + 50 * hash01(i, 5, 51)) + 160 * t * (hash01(i, 6, 51) - 0.5)
      s.position.set(lx * c - ly * sn, lx * sn + ly * c, HULL.top + 10 + FURNACE.rise * t)
      s.rotation.z = 6.283 * hash01(i, 7, 51)
      s.scale.setScalar(FURNACE.puff[0] + (FURNACE.puff[1] - FURNACE.puff[0]) * t)
      smokeMat[i]!.opacity = FURNACE.black * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.1)), 0.7)
    })
    embers.forEach((s, i) => {
      const t = (view.time * (0.35 + 0.4 * hash01(i, 1, 52)) + hash01(i, 2, 52)) % 1
      const r = 90 + 300 * hash01(i, 3, 52)
      const a = 6.283 * hash01(i, 4, 52) + 1.5 * t
      s.position.set(Math.cos(a) * r * (0.6 + 0.6 * t), Math.sin(a) * r * (0.6 + 0.6 * t), 40 + 520 * t)
      s.scale.setScalar(FURNACE.spark[0] + (FURNACE.spark[1] - FURNACE.spark[0]) * hash01(i, 5, 52))
      emberMat[i]!.opacity = Math.sin(Math.PI * t)
    })
  }
  return { pose }
}
