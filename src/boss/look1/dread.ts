import * as THREE from 'three'
import { slabAt, slabCarry, slabMatrix, slabPose } from '../../arena/lava/slabs'
import { BEYOND } from '../../arena/beyond'
import { roomDimNow, roomLight, roomLightNow, roomShaftNow } from '../../arena/roomlight'
import { hash01 } from '../../core/random'
import { barrelAt } from '../film/barrel'
import { barrelDroopAt, eyeHotAt } from '../film/top'
import { BRACE, DEATH, FALLS, ROAR, SHOWN, SLAMS, STAB, STATE, WAVE, linesAt, recoilAt, braceAt, dyingAt, fallAt, headingAt, legActAt, deathOn, lookFrameNow, barrelFrameNow, reelAt, roarAct, roarAt, slamAt, stateAt, strikeOwn, tellAt, tuckAt } from '../film/act'
import { BARREL, FILM_BREAKS, STRAFE, SWEEP, strafeReachAt, sweepAngleAt, sweepReach } from '../film/breaks'
import { fightPlaceAt } from '../fight/choreo'
import { CUE, SCENE, cueEnd, filmFrameNow } from '../film/cues'
import { CAP, capHeld, capLit, capSet } from '../film/cap'
import { fightShotIn, sceneShot } from '../film/shots'
import { dayBack } from '../film/day'
import type { BossView } from '../view'
import type { Model } from './model'
import { SOLID } from '../tune'
import { band, ease, lay, order, quad, ringed, rough, soft, star, underBar, underRail } from './draw'
import { ARMOUR, blade, makeArmour } from './armour'
import { RIM, UNDERLIT, bossMetals, bossRim, lookKit, rimlit } from './kit'
import { underlit } from '../../arena/lava/under'
import { studio } from '../../post/studio'
import { makeBlows, type Lens } from './blows'
import { handClear, staggerAt } from '../film/blows-answer'
import { answeredAt, lashOf, restOf, wornAt } from '../film/answers'
import { MARK, makeMarks } from './marks'
import { BTN, CANNON, GUN, HIPS, HULL, LEG } from './numbers'
import { GONE, K, LEGLIT, RISEN, WORD, legIk, spearEnd, wordOwn, type Pose } from './pose'
import { block } from '../../shell/metrics'
import { geometryOf, setRun, styleName, styles } from '../../shell/real/type'
import { words } from '../../shell/words'
import { STEP, makeTreads, pairOf, plantOf, turnedAt } from './steps'

export const TALL = { legs: 1.9, thick: 1.6, drop: 24, rise: 170, pitch: 0.13, from: RISEN.from, to: 10, fall: 5, clear: 6, crush: 70, dark: 0.8, day: 0.6, metal: 0.94, limb: 0x131417, button: 0.7, ember: 1, gloss: 0.35, env: 0.4, spread: 0.36, daylit: 0.3, dusk: 1, deep: [0.95, 0.52], face: [1, 0.88, 0.52], matt: 0.95 } as const
const hipWas = new THREE.Quaternion(), hipNow = new THREE.Quaternion(), hipRide = new THREE.Quaternion(), hipLie = new THREE.Euler(), hipAt = new THREE.Vector3(), hipOld = new THREE.Vector3()
export const buttonDay = dayBack
export function buttonGlow(frame: number, light: number): number {
  if (frame <= CUE.GONE) return TALL.ember * light
  const day = buttonDay(frame, light)
  return TALL.ember * (Math.max(light, roomLight(CUE.GONE)) + TALL.daylit * day + TALL.dusk * 4 * day * (1 - day))
}
export const EYE = { wide: 2 * ARMOUR.helm.slit.y[1], deep: 26, high: ARMOUR.helm.slit.high, pupil: 64, shut: 0.3, cone: 1000, spread: 0.2, red: [1, 0.05, 0.02], white: [3, 2.4, 1.6], tint: 0.85, open: 40, streak: [900, 30], flare: [190, 460, 0], clear: [12, 60], blow: [6, 3, 8], fist: 0.4, strike: [1, 4], film: false } as const
export const eyeCone = (film: boolean): number => (film && !EYE.film ? 0 : 1)
export const SCAR = { count: 16, r: [15, 27], core: 0.55, soot: [0.02, 0.016, 0.014], hot: [2.6, 1.3, 0.5], keep: 0.4, cool: 2.5 } as const
export const FURNACE = { floor: 520, dark: [0.06, 0.03, 0.02, 0.5], glow: [1, 0.36, 0.04, 0.6], inner: 620, seam: [2.2, 0.62, 0.1], beat: 5, smoke: 10, rise: 420, back: 440, puff: [50, 190], grey: 0.09, thin: 0.38, embers: 30, spark: [7, 15], pool: 880, cast: [1, 0.4, 0.06, 0.55], drift: [46, 34], flick: [9.1, 23.7], vent: 20 } as const
const still = (): number => 0
const rest = [0, 0] as const
const risen = (frame: number): number => { const a = roarAct(frame); return (a ? ROAR.rise * a.lift - ROAR.sink * a.gather : 0) + SLAMS.lift * slamAt(frame).lift }
export const BEAM = { half: 15, glow: 3.2, mouth: 105, high: 165, tell: 1.5, strike: 9, hot: 4.5, steps: 160, trench: [56, 20, 6], cool: 0.4, fan: 0.16, dark: [0.07, 0.04, 0.03], core: [[1, 0.93, 0.7], [0.55, 0.13, 0.02]], bed: [[1, 0.5, 0.06], [0.09, 0.03, 0.015]], faint: 0.45 } as const
export const TRACER = { half: 3, muzzle: 75, flash: 46, colour: [1, 0.9, 0.55] } as const
export const CRATER = { sides: 26, lip: 1.9, core: 0.7, cool: 1.1, long: 1.5, soot: [0.16, 0.13, 0.12], pit: [0.03, 0.025, 0.025], hot: [1, 0.5, 0.08], ash: [0.2, 0.035, 0.015], night: 0.12, ember: 2.5 } as const

const fps = SCENE.fps
const lensOf = (f: number, view: BossView): Lens | null => {
  const shot = sceneShot(Math.floor(f), f, [view.arrow.x - 960, 540 - view.arrow.y, 0], [view.boss.x - 960, 540 - view.boss.y, 0])
  if (!shot) return null
  const e = shot.pose.eye, t = shot.pose.target, u = shot.pose.up ?? [0, 0, 1]
  const d = [t[0] - e[0], t[1] - e[1], t[2] - e[2]]
  const n = Math.hypot(d[0]!, d[1]!, d[2]!) || 1
  const w = [d[0]! / n, d[1]! / n, d[2]! / n]
  const r = [w[1]! * u[2] - w[2]! * u[1], w[2]! * u[0] - w[0]! * u[2], w[0]! * u[1] - w[1]! * u[0]]
  const m = Math.hypot(r[0]!, r[1]!, r[2]!) || 1
  const right = [r[0]! / m, r[1]! / m, r[2]! / m]
  return { eye: [e[0], e[1], e[2]], right, up: [right[1]! * w[2]! - right[2]! * w[1]!, right[2]! * w[0]! - right[0]! * w[2]!, right[0]! * w[1]! - right[1]! * w[0]!], px: 540 / Math.tan((shot.rig.fov * Math.PI) / 360) }
}
const SAYS = 'copy:step4.submit'
export const TREADS = { film: false } as const
let wounds = true
export const setBossWounds = (on: boolean): void => { wounds = on }

export function makeDread(m: Model, figure: THREE.Group, object: THREE.Group): { pose(view: BossView, p: Pose): void } {
  const dot = soft()
  const puffs = star()
  const flat = (c: readonly number[], additive = false): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ map: dot, color: new THREE.Color(c[0]!, c[1]!, c[2]!), transparent: true, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })
  const tint = (): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })
  const plain = (): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })
  const pupilMat = underRail(new THREE.MeshBasicMaterial({ color: new THREE.Color(EYE.white[0], EYE.white[1], EYE.white[2]), toneMapped: false }))
  const seamMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(FURNACE.seam[0], FURNACE.seam[1], FURNACE.seam[2]), toneMapped: false })
  const eye = new THREE.Group()
  const pupil = new THREE.Mesh(blade(ARMOUR.helm.pupil, 1, EYE.deep), pupilMat)
  pupil.position.set(4 - EYE.deep, 0, 0)
  const flareMat = underRail(flat([1, 0.25, 0.08], true))
  const flare = order(new THREE.Mesh(puffs, flareMat), 46)
  flare.position.set(20, 0, 0)
  const streak = order(new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: new THREE.Color(EYE.red[0], EYE.red[1], EYE.red[2]), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })), 46)
  streak.position.set(24, 0, 0)
  streak.scale.set(EYE.streak[0], EYE.streak[1], 1)
  const seen = new THREE.Vector3()
  let fistFree = 1
  let gaze = 1
  streak.onBeforeRender = (_renderer, _scene, camera) => {
    if (filmFrameNow() === null) { streak.material.opacity = 1; return }
    seen.setFromMatrixPosition(streak.matrixWorld).project(camera)
    streak.material.opacity = gaze * fistFree * Math.max(0, Math.min(1, ((1 - seen.y) * 540 - SOLID.frame[3]! - EYE.clear[0]) / EYE.clear[1]))
  }
  eye.add(pupil, flare, streak)
  eye.position.set(ARMOUR.helm.x + ARMOUR.helm.deep + ARMOUR.helm.bevel, 0, ARMOUR.helm.slit.z)
  const seams = [1, -1].map((side) => { const s = new THREE.Mesh(new THREE.BoxGeometry(2 * HULL.hx - 150, FURNACE.vent, 6), seamMat); s.position.set(-20, side * (HULL.hy - 14), HULL.top + 2); return s })
  m.body.add(...seams)
  const scars = Array.from({ length: SCAR.count }, (_, i) => {
    const side = i % 2 === 0 ? 1 : -1
    const top = i % 5 === 4
    const r = SCAR.r[0] + (SCAR.r[1] - SCAR.r[0]) * hash01(i, 1, 96)
    const soot = new THREE.Mesh(rough(8, i + 20, 0.9), new THREE.MeshBasicMaterial({ color: new THREE.Color(SCAR.soot[0], SCAR.soot[1], SCAR.soot[2]), side: THREE.DoubleSide, toneMapped: false }))
    const coreMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false })
    const core = new THREE.Mesh(rough(6, i + 60, 1.1), coreMat)
    core.position.z = 0.6
    core.scale.setScalar(SCAR.core)
    const g = new THREE.Group()
    g.add(soot, core)
    g.scale.setScalar(r)
    const x = -HULL.hx + 60 + (2 * HULL.hx - 150) * hash01(i, 2, 96)
    if (top) { g.position.set(x, side * (HULL.hy - 26), HULL.top + 1.5) }
    else { g.position.set(x, side * (HULL.hy + 1.5), HULL.belly + 20 + (HULL.top - HULL.belly - 40) * hash01(i, 3, 96)); g.rotation.x = -side * Math.PI / 2 }
    g.rotation.z = top ? 6.283 * hash01(i, 4, 96) : 0
    m.body.add(g)
    return { g, coreMat }
  })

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
  const poolMat = tint()
  poolMat.blending = THREE.AdditiveBlending
  const pool = order(new THREE.Mesh(ringed(FURNACE.pool, FURNACE.cast, [FURNACE.cast[0], FURNACE.cast[1], FURNACE.cast[2], 0]), poolMat), 45.65)
  const puff = (c: readonly number[]): THREE.SpriteMaterial => new THREE.SpriteMaterial({ map: dot, color: new THREE.Color(c[0]!, c[1]!, c[2]!), transparent: true, depthWrite: false, toneMapped: false })
  const smokeMat = Array.from({ length: FURNACE.smoke }, () => puff([FURNACE.grey, FURNACE.grey, FURNACE.grey * 1.1]))
  const smoke = smokeMat.map((mat) => order(new THREE.Sprite(mat), 53))
  const emberMat = Array.from({ length: FURNACE.embers }, () => puff([1, 0.42, 0.04]))
  const embers = emberMat.map((mat) => order(new THREE.Sprite(mat), 54))
  const dress = new THREE.Group()
  dress.add(cone, scorch, glow, pool, ...smoke, ...embers)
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

  const holes = FILM_BREAKS.filter((b) => b.r > 0 && b.cue !== 'DOWN')
  const layer = (salt: number, edge: number, n: number): THREE.InstancedMesh => {
    const mesh = order(new THREE.InstancedMesh(rough(CRATER.sides, salt, edge), plain(), holes.length), n)
    mesh.frustumCulled = false
    return mesh
  }
  const lips = layer(1, 1.1, 45.82)
  const pits = layer(2, 0.45, 45.84)
  const cores = layer(3, 0.7, 45.86)
  ;(cores.material as THREE.MeshBasicMaterial).map = dot
  for (const mesh of [halo, beam, strike, hot, mouth, ...tracers, ...flashes]) underBar(mesh, SOLID.frame, MARK.clear)
  object.add(trench, lips, pits, cores, halo, beam, strike, hot, mouth, ...tracers, ...flashes)

  const m4 = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const v = new THREE.Vector3()
  const sc = new THREE.Vector3()
  const col = new THREE.Color()
  const axis = new THREE.Vector3(0, 0, 1)
  const carry = new THREE.Matrix4()
  const ride = (at: THREE.BufferAttribute, o: number, x: number, y: number, z: number, frame: number): void => { const c = slabCarry(x + 960, 540 - y, frame, z); at.setXYZ(o, c.x, c.y, c.z) }
  const hole = (mesh: THREE.InstancedMesh, i: number, x: number, y: number, z: number, r: number, turn: number, c: readonly number[]): void => {
    q.setFromAxisAngle(axis, turn)
    m4.compose(v.set(x - 960, 540 - y, z), q, sc.set(r * CRATER.long, r, 1))
    m4.premultiply(slabMatrix(slabAt(x, y), filmFrameNow(), carry))
    mesh.setMatrixAt(i, m4)
    mesh.setColorAt(i, col.setRGB(c[0]!, c[1]!, c[2]!))
  }
  const sweepEnd = cueEnd('SWEEP')
  const marks = makeMarks(object)
  const blows = makeBlows(object, m.body)
  const treadMarks = makeTreads(object)
  const armour = makeArmour(m)
  armour.helm.add(eye)
  const kit = lookKit()
  const dimmed = [...new Set(bossMetals(kit))].map((mat) => ({ mat, base: mat.color.clone(), metal: mat.metalness, env: mat.envMapIntensity }))
  const limbDark = rimlit(underlit(studio(new THREE.MeshPhysicalMaterial({ color: TALL.limb, roughness: 0.42, metalness: TALL.metal })), UNDERLIT.reach, UNDERLIT.strength))
  const limbs: THREE.Mesh[] = []
  const buttonLit = kit.button.emissive.clone()
  const warmLit = kit.warm.color.clone()
  const warmCoat = [kit.warm.clearcoat, kit.warm.envMapIntensity, kit.warm.specularIntensity]
  const buttonOwn = kit.button.color.clone().multiplyScalar(TALL.button)
  const buttonEnv = kit.button.envMapIntensity
  const buttonFace = kit.button.color.clone()
  const buttonCoat = kit.button.clearcoat
  const buttonRough = kit.button.roughness
  const buttonShine = kit.button.specularIntensity
  let word: THREE.Mesh | null = null
  const wordOn = (): THREE.Mesh => {
    if (word) return word
    const b = block(WORD.font, words(SAYS), WORD.px)
    const data = setRun({ font: WORD.font, px: WORD.px, lines: b.lines, align: 'centre', x: 0, y: -b.cap / 2, lead: b.lead, style: styles()[styleName('gloss', 'inkLight')]! })
    word = new THREE.Mesh(geometryOf(data), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }))
    word.scale.setScalar(1 / K)
    word.rotation.z = Math.PI
    word.position.z = BTN.tall + 1.5
    m.button.add(word)
    return word
  }
  m.legs.forEach((leg, i) => { leg.upper.name = `thigh.${i}`; leg.lower.name = `shin.${i}`; leg.foot.name = `foot.${i}` })
  for (const leg of m.legs) for (const g of [leg.upper, leg.lower, leg.foot]) g.traverse((c) => { if (c instanceof THREE.Mesh && c.material === kit.limb) limbs.push(c) })
  const warms: THREE.Mesh[] = []
  object.traverse((c) => { if (c instanceof THREE.Mesh && c.material === kit.orange) warms.push(c) })

  const inv = new THREE.Matrix4(), rel = new THREE.Matrix4(), mounted = new THREE.Matrix4(), thrown = new THREE.Matrix4()
  const shift = new THREE.Matrix4().makeTranslation(-(CANNON.breech[0] + CANNON.brake[1]) / 2, 0, 0)
  const p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), s0 = new THREE.Vector3(), s1 = new THREE.Vector3(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), lie = new THREE.Euler()
  const torn = studio(kit.steel.clone()), steels: THREE.Mesh[] = []
  m.cannon.carriage.traverse((o) => { if ((o as THREE.Mesh).isMesh && (o as THREE.Mesh).material === kit.steel) steels.push(o as THREE.Mesh) })
  const tear = (p: Pose): void => {
    const c = m.cannon.carriage
    const frame = barrelFrameNow()
    const t = frame !== null && p.shown && p.cannon.show ? barrelAt(frame) : null
    c.quaternion.identity()
    c.scale.set(1, 1, 1)
    const loose = !!t && deathOn()
    for (const s of steels) s.material = loose ? torn : kit.steel
    if (loose) torn.emissive.copy(torn.color.copy(kit.steel.color)).multiplyScalar(LEGLIT * t!.free)
    if (!t) return
    if (t.gone) { c.visible = false; return }
    const air = deathOn() && frame! <= BARREL.landAt, far = air ? Math.sin(Math.PI * Math.sqrt((frame! - BARREL.shearAt) / (BARREL.landAt - BARREL.shearAt))) : 0, free = air ? ease((frame! - BARREL.shearAt) / DEATH.loose) : t.free
    c.updateMatrix()
    m.body.updateWorldMatrix(true, false)
    rel.multiplyMatrices(inv.copy(object.matrixWorld).invert(), m.body.matrixWorld)
    mounted.multiplyMatrices(rel, c.matrix).decompose(p0, q0, s0)
    thrown.compose(p1.set(t.x - 960 + far * DEATH.clear, 540 - t.y + far * DEATH.north, t.z + far * DEATH.lift), q1.setFromEuler(lie.set(t.roll, air ? BARREL.nose - DEATH.noseUp * Math.sin((Math.PI * (BARREL.nose - t.pitch)) / (2 * Math.PI * BARREL.turns)) : t.pitch, -t.yaw, 'ZYX')), s1.setScalar(K)).multiply(shift).decompose(p1, q1, s1)
    thrown.compose(p0.lerp(p1, free), q0.slerp(q1, free), s0.lerp(s1, free))
    rel.invert().multiply(thrown).decompose(c.position, c.quaternion, c.scale)
  }

  const posed = (view: BossView, p: Pose): void => {
    const frame = lookFrameNow()
    const b = view.boss
    const film = frame !== null
    const f = frame ?? 0
    const up = film && p.shown && b.beaten * TALL.fall < 1 && p.gone <= 0
    const tall = up ? ease((f - CUE.FORMED + TALL.from) / (TALL.from - TALL.to)) * (1 - ease(b.beaten * TALL.fall)) : 0
    const live = tall > 0
    figure.rotation.set(0, 0, 0)
    const tell = film ? Math.max(tellAt(f), b.big && b.big.firedAt === null ? b.big.tell : 0) : 0
    const hush = film && !fallAt(f) && answeredAt(f)?.free === false
    const stage2 = film && !hush ? roarAt(f) : 0
    const roar = film && !hush ? Math.max(slamAt(f).lift, stage2) : 0
    const brace = film && !hush ? braceAt(f) : 0
    const recoil = film && !hush ? recoilAt(f) : 0
    if (word || (film && wordOwn())) { const w = wordOn(); w.visible = film && wordOwn() && p.shown; w.scale.set(1 / (K * p.button.sx), 1 / (K * p.button.sy), 1) }
    eye.visible = live && f < CUE.DOWN
    const dim = 1 - TALL.dark * tall * (TALL.day + (1 - TALL.day) * roomLightNow())
    const night = (1 - dim) / TALL.dark
    for (const d of dimmed) { d.mat.color.copy(d.base).multiplyScalar(dim); d.mat.metalness = d.metal + Math.max(0, TALL.metal - d.metal) * night; d.mat.envMapIntensity = d.env * (1 - (1 - TALL.env) * night) }
    for (const c of limbs) { if (live && c.material === kit.limb) c.material = limbDark; else if (!live && c.material === limbDark) c.material = kit.limb }
    bossRim.value = live ? RIM.strength * tall * roomLightNow() : 0
    const day = film ? buttonDay(f, roomLightNow()) : 0
    if (film && p.shown) {
      const own = capHeld(f, roomLightNow(), Math.max(tall, buttonGlow(f, roomLightNow())) * capLit(p.gone, p.after, CAP.from[0], CAP.from[1])).own, shaft = BEYOND.veil.shaft, lift = shaft.lift * (1 / roomDimNow() - 1) * roomShaftNow()
      kit.button.emissive.setRGB(buttonOwn.r * own / (1 + shaft.colour[0] * lift), buttonOwn.g * own * (1 - (1 - TALL.deep[0]) * day) / (1 + shaft.colour[1] * lift), buttonOwn.b * own * (1 - (1 - TALL.deep[1]) * day) / (1 + shaft.colour[2] * lift))
    } else kit.button.emissive.copy(buttonLit)
    kit.button.color.setRGB(buttonFace.r * (1 - (1 - TALL.face[0]) * day), buttonFace.g * (1 - (1 - TALL.face[1]) * day), buttonFace.b * (1 - (1 - TALL.face[2]) * day))
    kit.button.clearcoat = buttonCoat * (1 - TALL.matt * day)
    kit.button.roughness = buttonRough + (1 - buttonRough) * TALL.matt * day
    kit.button.specularIntensity = buttonShine * (1 - TALL.matt * day)
    kit.button.envMapIntensity = film && p.shown ? buttonEnv * TALL.gloss * (1 - TALL.matt * day) * capHeld(f, roomLightNow(), 0).mirror : buttonEnv
    for (const s of seams) s.visible = live
    if (!live) for (const s of scars) s.g.visible = false
    dress.visible = live

    m.button.rotation.z = film && Math.cos(p.word.rot) < 0 ? Math.PI * ease((p.gone - GONE.button[0]) / (GONE.button[1] - GONE.button[0])) : 0
    capSet(film && p.shown ? m.button : null, BTN.w, BTN.h, BTN.r, BTN.tall, p.gone > 0, p.gone < 1 ? 0 : p.after)
    marks.pose(frame, p.x, p.y, up)
    blows.pose(filmFrameNow(), live, tall, film ? lensOf(filmFrameNow() ?? f, view) : null)
    treadMarks.pose(wounds && TREADS.film ? frame : null)
    const stage = film ? ease((f - CUE.STAGE2) / 20) * (1 - 0.8 * ease((f - CUE.DOWN) / 40)) : 0
    const act = film && !hush ? roarAct(f) : null
    const state = film ? stateAt(Math.floor(f)) : { lit: 1, sputter: 0, eye: 1, sag: 0 }
    const vent = film ? Math.max(act?.slit ?? 0, slamAt(f).lift, state.sputter) : 0
    const wave = film && WAVE.on ? linesAt(Math.floor(f)) : null
    armour.pose({ hit: film ? eyeHotAt(Math.floor(f)) : null, tall, time: view.time, dying: film ? dyingAt(f) : 1, eye: state.eye, glow: (0.45 + 0.55 * roomLightNow()) * (act?.lit ?? 1) * (film ? dyingAt(f) : 1) * (wave ? wave.body : state.lit), lines: wave?.lines, core: (0.3 + 0.7 * stage) * (act?.lit ?? 1) * state.lit, shed: film ? (f - CUE.DOWN) / fps : -1, ash: film && deathOn() ? ease((f - CUE.DOWN) / DEATH.ashen) : 0, part: ROAR.part * vent, gather: Math.max(act?.gather ?? 0, film ? tuckAt(f) : 0), fold: ROAR.fold, spread: ROAR.spread, fan: act ? act.fan : still, rattle: act ? act.rattle : film && deathOn() && f >= CUE.DOWN && f < CUE.DOWN + DEATH.shake ? (i: number) => DEATH.rattles * (1 - (f - CUE.DOWN) / DEATH.shake) * ((Math.floor((f - CUE.DOWN) / 2) + i) % 2 ? -1 : 1) : still, flare: vent, slit: film ? Math.max(act?.slit ?? 0, slamAt(f).lift) : 0, boost: ROAR.flare, sway: film ? [((headingAt(f) ?? 0) - (headingAt(f - 1) ?? 0)) * fps, risen(f) - risen(f - 1)] : rest })
    const turned = film && up ? headingAt(f) : null
    if (turned !== null) figure.rotation.z = -turned - p.body.yaw
    if (film) {
      const ride = slabCarry(p.x + 960, 540 - p.y, f, 0)
      const lean = slabPose(ride.slab, f)
      figure.position.set(ride.x, ride.y, ride.z)
      figure.rotation.x = lean.tiltX
      figure.rotation.y = lean.tiltY
    }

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
    trench.visible = film && wounds && since >= 0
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
          ride(at, o, p.x + dx * SWEEP.near, p.y + dy * SWEEP.near, 5, f)
          ride(at, o + 1, p.x + dx * reach, p.y + dy * reach, 5, f)
          c4.setXYZW(o, lipDark[0]!, lipDark[1]!, lipDark[2]!, 0)
          c4.setXYZW(o + 1, lipDark[0]!, lipDark[1]!, lipDark[2]!, age < 0 ? 0 : BEAM.fan)
          continue
        }
        const jag = k === 0 ? 0.35 + 1.3 * hash01(i, k, 43) : 0.6 + 0.8 * hash01(i >> 1, k, 44)
        const w = age < 0 ? 0 : (BEAM.trench[k]! / 2) * jag
        const r = reach + (k === 0 ? 0 : 4 * (hash01(i, 5, 45) - 0.5))
        ride(at, o, p.x + dx * (r - w), p.y + dy * (r - w), 6 + k, f)
        ride(at, o + 1, p.x + dx * (r + w), p.y + dy * (r + w), 6 + k, f)
        const heat = Math.exp(-Math.max(0, age) / BEAM.cool)
        const hc = BEAM.core, hb = BEAM.bed
        const c3 = k === 0 ? lipDark : k === 1 ? [hb[1][0] + (hb[0][0] - hb[1][0]) * heat, hb[1][1] + (hb[0][1] - hb[1][1]) * heat, hb[1][2] + (hb[0][2] - hb[1][2]) * heat] : [(hc[1][0] + (hc[0][0] - hc[1][0]) * heat) * ember, (hc[1][1] + (hc[0][1] - hc[1][1]) * heat) * ember, (hc[1][2] + (hc[0][2] - hc[1][2]) * heat) * ember]
        const al = age < 0 ? 0 : k === 0 ? 0.94 : k === 1 ? 0.95 : (BEAM.faint + (1 - BEAM.faint) * heat) * (heat + (1 - heat) * hash01(i >> 2, 9, 46))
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

    lips.visible = film && wounds
    pits.visible = film && wounds
    cores.visible = film && wounds
    if (film && wounds) {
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

    const left = !film || f < CUE.HIT3 ? 1 : f >= CUE.DOWN ? STATE.dead.low : state.lit
    if (left < 1) for (const lamp of [m.cannon.window, m.cannon.bore, m.cannon.slits, ...m.guns.map((g) => g.lamp)]) lamp.color.multiplyScalar(left)
    const warm = STATE.dead.warm + (1 - STATE.dead.warm) * Math.min(1, left)
    const skin = film && f >= CUE.HIT3 ? kit.warm : kit.orange
    for (const c of warms) if (c.material !== skin && (c.material === kit.orange || c.material === kit.warm)) c.material = skin
    kit.warm.color.copy(warmLit).multiplyScalar(warm)
    kit.warm.clearcoat = warmCoat[0]! * warm
    kit.warm.envMapIntensity = warmCoat[1]! * warm
    kit.warm.specularIntensity = warmCoat[2]! * warm
    kit.warm.emissive.copy(warmLit).multiplyScalar(film && f >= CUE.STAGE2 ? STATE.dead.glow * ease((f - CUE.STAGE2) / STATE.dead.wake) * Math.min(1, left) : 0)
    if (!live) return
    const legs = 1 + (TALL.legs - 1) * tall
    const thick = 1 + (TALL.thick - 1) * tall
    const fa = fallAt(f)
    const sl = hush ? { lift: 0, leg: 0, dip: 0 } : slamAt(f)
    const st1 = staggerAt(Math.floor(f)), st2 = hush ? { ...st1, x: 0, y: 0, pitch: 0, roll: 0, dip: 0 } : st1, rl = film ? reelAt(f) : { x: 0, y: 0, pitch: 0, dip: 0 }, st = { ...st2, x: st2.x + rl.x, y: st2.y + rl.y, pitch: st2.pitch + rl.pitch, dip: st2.dip + rl.dip }
    const an = film ? (fa ? wornAt(f, 1 - fa.sink) : answeredAt(f)) : null
    const pitch0 = (-st.pitch + TALL.pitch * (fa ? 1 - fa.sink : 1) + (fa ? fa.pitch : 0) + SHOWN.slam * sl.lift + SHOWN.bow * stage2 - BRACE.pitch * brace - BRACE.rear * recoil) * tall
    const roll0 = fa ? fa.roll * tall : (st.roll - SHOWN.roll * roar) * tall
    const pitch = pitch0 + (an ? an.pitch * tall : 0), roll = roll0 + (an ? an.roll * tall : 0)
    const stand = (TALL.drop - TALL.rise) * tall - SLAMS.lift * sl.lift * tall + SLAMS.dip * sl.dip * tall + BRACE.dip * brace * tall + (ROAR.sink * (act?.gather ?? 0) - ROAR.rise * (act?.lift ?? 0) + (st.dip + state.sag) / K) * tall
    const lie = m.body.position.z + HULL.belly - HULL.hx * Math.sin(Math.abs(pitch)) - TALL.clear - TALL.crush
    const laid = m.body.position.z - restOf(roll, pitch)
    const sink = fa ? stand + (lie - stand) * fa.sink - fa.hop - (an ? (an.up / K) * tall : 0) : an ? stand + (laid - stand) * an.lie - (an.up / K) * tall : stand
    m.body.position.z -= sink
    m.body.rotation.y += pitch
    m.body.rotation.x += roll
    if (an) {
      hipWas.setFromEuler(hipLie.set(m.body.rotation.x - an.roll * tall, m.body.rotation.y - an.pitch * tall, m.body.rotation.z, 'ZYX'))
      m.body.rotation.z += an.yaw * tall
      hipNow.setFromEuler(m.body.rotation)
      hipRide.copy(hipWas).invert().premultiply(hipNow)
    }
    m.wings.forEach((w, i) => { const side = i === 0 ? 1 : -1; const a = SHOWN.wing * (act?.wings ?? 0) * tall; w.rotation.x += side * a; w.position.y += side * HULL.hy * (1 - Math.cos(a)); w.position.z -= HULL.hy * Math.sin(a) })
    if (fa) { m.cannon.root.rotation.z += fa.swing; m.cannon.root.rotation.y += fa.droop }
    if (film) m.cannon.root.rotation.y += barrelDroopAt(f) * tall
    if (an) m.cannon.root.rotation.y -= an.gun * tall
    m.cannon.root.rotation.y -= Math.max(0, Math.PI / 2 - p.cannon.elev) * ROAR.cannon * stage2 * tall
    m.cannon.barrel.position.x -= ROAR.kick[0] * (act?.kick ?? 0) * tall
    m.cannon.root.rotation.y += (ROAR.droop * (act?.gather ?? 0) - ROAR.jerk * (act?.kick ?? 0)) * tall
    const yawNow = m.body.rotation.z - (an ? an.yaw * tall : 0)
    const away = (BRACE.back * brace + BRACE.away * recoil + ROAR.back * (act?.gather ?? 0) - ROAR.fore * (act?.lift ?? 0)) * tall
    const paged = (x: number, y: number): [number, number] => { const cz = Math.cos(figure.rotation.z), sz = Math.sin(figure.rotation.z); return [((x * cz - y * sz) / K) * tall, ((-y * cz - x * sz) / K) * tall] }
    const flung = an ? paged(an.x, an.y) : [0, 0]
    const backX = -Math.cos(yawNow) * away + st.x / K * tall + flung[0]!, backY = -Math.sin(yawNow) * away - st.y / K * tall + flung[1]!
    m.body.position.x += backX
    m.body.position.y += backY
    const first = [0, 1, 2, 3].sort((a, b) => HIPS[b]![0] - HIPS[a]![0] || HIPS[b]![1] - HIPS[a]![1])
    const rho = turned === null ? null : turnedAt(f)
    p.legs.forEach((l, i) => {
      if (l.show <= 0) return
      const g = m.legs[i]!
      const h = HIPS[i]!
      const hip: [number, number, number] = [l.hip[0] + backX, l.hip[1] + backY, l.hip[2] - sink - h[0] * Math.sin(pitch0) + h[1] * Math.sin(roll0)]
      if (an) {
        hipAt.set(h[0], h[1], LEG.hipZ).applyQuaternion(hipNow).sub(hipOld.set(h[0], h[1], LEG.hipZ).applyQuaternion(hipWas))
        hip[0] += hipAt.x; hip[1] += hipAt.y; hip[2] += hipAt.z
      }
      const nth = first.indexOf(i)
      const gone = fa ? fa.legs[nth]! * FALLS.slide : 0
      const raised = nth === SLAMS.far ? sl.leg : 0
      const plant = rho === null ? null : plantOf(rho, pairOf(i))
      const ct = plant ? Math.cos(plant.turn) : 1, st = plant ? Math.sin(plant.turn) : 0
      const wide = gone + TALL.spread * tall
      const fx = l.foot[0] + (l.foot[0] - l.hip[0]) * wide + SLAMS.reach * raised, fy = l.foot[1] + (l.foot[1] - l.hip[1]) * wide
      const foot: [number, number, number] = [fx * ct - fy * st, fx * st + fy * ct, l.foot[2] + (plant ? plant.lift * STEP.lift : 0) + SLAMS.leg * raised]
      foot[0] += (rl.x / K) * tall; foot[1] -= (rl.y / K) * tall
      const limb = an ? an.feet[i]! : null
      if (limb) { const to = paged(limb.x, limb.y); foot[0] += to[0]; foot[1] += to[1]; foot[2] += (limb.z / K) * tall }
      const sw = film ? (an && !an.free ? lashOf(an, i) : legActAt(f, i)) : null
      const reach = sw ? (sw.out * STAB.stake) / K : 0
      if (sw) {
        const px = sw.at[0] - 960 - figure.position.x, py = 540 - sw.at[1] - figure.position.y, cz = Math.cos(figure.rotation.z), sz = Math.sin(figure.rotation.z)
        const to = [(px * cz + py * sz) / K, (py * cz - px * sz) / K, l.foot[2] + sw.at[2] / K - sw.out * LEG.ankle]
        for (let n = 0; n < 3; n++) foot[n] = foot[n]! + (to[n]! - foot[n]!) * sw.k
      }
      if (limb && limb.pull !== 0) { foot[0] += (hip[0] - foot[0]) * limb.pull; foot[1] += (hip[1] - foot[1]) * limb.pull }
      if (limb && limb.ride) { hipOld.set(fx - l.hip[0], fy - l.hip[1], l.foot[2] - l.hip[2]).applyQuaternion(hipRide).multiplyScalar(1 - (limb.curl ?? 0)); foot[0] += (hip[0] + hipOld.x - foot[0]) * limb.ride; foot[1] += (hip[1] + hipOld.y - foot[1]) * limb.ride; foot[2] += (hip[2] + hipOld.z - foot[2]) * limb.ride }
      if (plant || fa) g.foot.rotation.z = l.footYaw + (plant ? plant.turn : 0)
      const ik = legIk(hip, foot, (h[0] * h[1] > 0 ? 1 : -1) * (LEG.lean - (fa ? fa.legs[nth]! * FALLS.flop : 0)) + (sw ? sw.knee * sw.k : 0), LEG.a * legs, LEG.b * legs + reach)
      const lash = an ? lashOf(an, i) : null
      let stretch = 1
      if (lash && lash.tip && lash.way) {
        const wx = lash.way[0], wy = -lash.way[1], cz = Math.cos(figure.rotation.z), sz = Math.sin(figure.rotation.z), ux = wx * cz + wy * sz, uy = wy * cz - wx * sz, ankle = foot[2] + LEG.ankle
        const vx = ik.knee[0] - foot[0], vy = ik.knee[1] - foot[1], vz = ik.knee[2] - ankle, along = vx * ux + vy * uy, c = Math.cos(lash.tip * lash.k), sn = Math.sin(lash.tip * lash.k), tipped = along * c + vz * sn
        ik.knee[0] += (tipped - along) * ux
        ik.knee[1] += (tipped - along) * uy
        ik.knee[2] = ankle - along * sn + vz * c
        const hx = ik.knee[0] - hip[0], hy = ik.knee[1] - hip[1], lx = foot[0] - ik.knee[0], ly = foot[1] - ik.knee[1]
        ik.yaw = Math.atan2(hy, hx)
        ik.up = Math.atan2(ik.knee[2] - hip[2], Math.hypot(hx, hy))
        ik.yaw2 = Math.atan2(ly, lx)
        ik.down = Math.atan2(ankle - ik.knee[2], Math.hypot(lx, ly))
        stretch = Math.hypot(hx, hy, ik.knee[2] - hip[2]) / (LEG.a * legs)
      }
      g.foot.position.set(...(reach > 0 ? spearEnd(ik.knee, foot, LEG.b * legs, reach).foot : foot))
      if (i === STAB.leg) { armour.stake.visible = reach > 0; armour.stake.scale.set(1, Math.max(0.001, reach / legs / ARMOUR.stake.long), 1) }
      g.upper.position.set(...hip)
      g.upper.rotation.set(0, -ik.up, ik.yaw)
      g.upper.scale.set(legs * stretch, thick, thick)
      g.lower.position.set(...ik.knee)
      g.lower.rotation.set(0, -ik.down, ik.yaw2)
      g.lower.scale.set(legs, thick, thick)
    })
    const beat = 0.75 + 0.25 * Math.sin(view.time * FURNACE.beat)
    const hits = Math.ceil((1 - b.health) * SCAR.count - 1e-6)
    scars.forEach((s, i) => {
      s.g.visible = i < hits
      const heat = SCAR.keep + (1 - SCAR.keep) * Math.exp(-(hits - 1 - i) / SCAR.cool)
      const flick = 0.85 + 0.15 * Math.sin(view.time * 11 + i * 2.3)
      s.coreMat.color.setRGB(SCAR.hot[0] * heat * flick, SCAR.hot[1] * heat * heat * flick, SCAR.hot[2] * heat * heat * heat * flick)
    })
    const wake = ease((f - CUE.FORMED + EYE.open) / EYE.open)
    eye.scale.set(1, 1, 0.15 + 0.85 * wake)
    const alive = beat * tall * state.lit
    seamMat.color.setRGB(FURNACE.seam[0] * alive, FURNACE.seam[1] * alive, FURNACE.seam[2] * alive)
    glowMat.opacity = alive
    const flick = 0.78 + 0.14 * Math.sin(view.time * FURNACE.flick[0]) + 0.08 * Math.sin(view.time * FURNACE.flick[1])
    pool.position.set(FURNACE.drift[0] * Math.sin(view.time * 2.3), FURNACE.drift[1] * Math.sin(view.time * 3.1 + 1), 22)
    pool.scale.setScalar(flick)
    poolMat.opacity = tall * roomLightNow() * flick
    dress.position.set(p.body.x, p.body.y, 0)
    const c = Math.cos(p.body.yaw)
    const sn = Math.sin(p.body.yaw)
    const him = frame !== null ? fightPlaceAt(filmFrameNow() ?? frame) : null
    const to = Math.atan2(540 - (him ? him[1] : view.arrow.y) - p.y, (him ? him[0] : view.arrow.x) - 960 - p.x) - figure.rotation.z
    const off = Math.max(-1, Math.min(1, Math.sin(to - p.body.yaw) * 1.6)) * (EYE.wide - EYE.pupil) / 2
    cone.position.set(HULL.hx * c - off * sn, HULL.hx * sn + off * c, 24)
    cone.rotation.z = to
    coneMat.opacity = Math.min(1, 0.6 + 0.4 * tell) * wake * eyeCone(film)
    pupil.position.y = off
    flare.position.y = off
    const lit = (1 + Math.max(tell, vent)) * (act?.lit ?? 1) * state.eye
    fistFree = film ? Math.max(0, Math.min(1, handClear(f, EYE.blow[0], EYE.blow[1]) / EYE.blow[2])) : 1
    gaze = an && an.kind === 'strike' ? Math.max(0, Math.min(1, (an.landed - EYE.strike[0]) / EYE.strike[1])) : 1
    const small = film && f >= CUE.ROUND2 ? EYE.flare[2] : EYE.flare[0]
    flare.scale.setScalar((small + (EYE.flare[1] - small) * Math.max(tell, vent)) * state.eye * (EYE.fist + (1 - EYE.fist) * fistFree) * gaze)
    streak.visible = state.eye > 0
    pupilMat.color.setRGB(EYE.white[0] * lit, EYE.white[1] * lit, EYE.white[2] * lit)
    smoke.forEach((s, i) => {
      const t = (view.time * (0.22 + 0.1 * hash01(i, 1, 51)) + hash01(i, 2, 51)) % 1
      const side = i % 2 === 0 ? -1 : 1
      const lx = -HULL.hx - 20 - FURNACE.back * t
      const ly = side * (HULL.hy + 20 + 60 * t * hash01(i, 6, 51))
      s.position.set(lx * c - ly * sn, lx * sn + ly * c, HULL.top + FURNACE.rise * t)
      s.scale.setScalar(FURNACE.puff[0] + (FURNACE.puff[1] - FURNACE.puff[0]) * t)
      smokeMat[i]!.opacity = FURNACE.thin * tall * (1 - roar) * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.1)), 0.7)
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
  const capX = new THREE.Vector3(), capY = new THREE.Vector3(), capZ = new THREE.Vector3(), capAt = new THREE.Vector3(), capQ = new THREE.Quaternion(), capFrame = new THREE.Matrix4(), capS = new THREE.Vector3()
  const capTurn = (view: BossView, p: Pose): void => {
    const b = m.button, f = lookFrameNow(), film = filmFrameNow()
    b.rotation.x = 0
    b.rotation.y = 0
    if (f === null || film === null || !deathOn() || !p.shown || !b.parent) return
    const k = ease((f - CUE.FALL) / (CUE.DOWN - CUE.FALL)) * (1 - ease((f - CUE.FIRE) / DEATH.capOff))
    const lens = k > 0 ? fightShotIn(strikeOwn(), [view.boss.x - 960, 540 - view.boss.y, 0])?.pose : null
    if (!lens) return
    b.parent.updateWorldMatrix(true, false)
    rel.multiplyMatrices(inv.copy(object.matrixWorld).invert(), b.parent.matrixWorld)
    capAt.copy(b.position).applyMatrix4(rel)
    const hx = lens.eye[0] - capAt.x, hy = lens.eye[1] - capAt.y, n = Math.hypot(hx, hy) || 1, s = Math.sin(DEATH.capTilt), c = Math.cos(DEATH.capTilt)
    capZ.set((hx / n) * s, (hy / n) * s, c)
    capX.set(hy / n, -hx / n, 0)
    capY.crossVectors(capZ, capX)
    rel.decompose(p0, q0, capS)
    capQ.setFromRotationMatrix(capFrame.makeBasis(capX, capY, capZ)).premultiply(q0.invert())
    b.quaternion.slerp(capQ, k)
    b.position.add(p1.set(0, 0, (BTN.h / 2) * K * s * k).applyQuaternion(q0).divide(capS))
  }
  const pose = (view: BossView, p: Pose): void => { posed(view, p); tear(p); capTurn(view, p) }
  return { pose }
}
