import * as THREE from 'three'
import { ARMOUR } from '../../../boss/look1/armour'
import { FURNACE } from '../../../boss/look1/dread'
import { BTN, HIPS, HULL, LEG } from '../../../boss/look1/numbers'
import { K, legIk } from '../../../boss/look1/pose'
import { lookKit, pillOutline, plateAt, ringPlate } from '../../../boss/look1/kit'
import type { Emitter } from '../../../real/types'
import { GRID, at } from '../clock'
import { PLAN, plan53, type Plan } from '../clock/now'

export const LAMP = { greaves: 0, knees: 1, hull: 2, blades: 3, helm: 4 } as const

export interface MachineStates {
  lamps: readonly number[]
  eye: number
  core: number
  white: number
  glass: number
  guard: boolean
  burst: number
  bores: readonly number[]
  sag: number
  roar: number
  bare?: number
  tip?: readonly [fore: number, left: number]
  press?: number
  chips?: boolean
  lidFlies?: boolean
  word?: readonly [number, number, number]
  floor?: number
  seam?: number
  struck?: number
  tell?: { legs: readonly number[]; level: number }
}

export const CALM: MachineStates = { lamps: [1, 1, 1, 1, 1], eye: 1, core: 0.3, white: 0, glass: 0, guard: false, burst: -1, bores: [0, 0, 0], sag: 0, roar: 0 }

export const LID_SHOWN = { on: true as boolean }
export const LID = { over: 16, thick: 10, gap: 5, open: 1.75, side: -1, rim: 7, rimTall: 12, clear: 0.03, tint: [0.5, 0.72, 0.66], streak: { wide: 20, lean: 0.5, at: -0.32, colour: [0.1, 0.11, 0.11], dark: 0.3 } } as const
export const LID_PARTS = {
  pane: true as boolean,
  rim: true as boolean,
  streak: true as boolean,
  glint: true as boolean
}
export const LID_PARTS_53 = {
  pane: true as boolean,
  rim: false as boolean,
  streak: true as boolean,
  glint: true as boolean
}
export const lidPartsOf = (plan: Plan): typeof LID_PARTS => (plan === 'plan53' ? LID_PARTS_53 : LID_PARTS)
export const BURST = { lid: { up: 1500, pull: 1700, fore: -260, spin: [7, 4.5] }, wing: { out: 1150, up: 560, pull: 1500, spin: 5 }, guard: { fore: 1300, up: 420, pull: 1500, spin: 3 }, gone: 1.3 } as const
export const BORE = { r: 27, ys: [-74, 0, 74], z: (HULL.top + HULL.belly) / 2, proud: 3, hot: [3.2, 2.2, 1.1], ring: 9 } as const
export const ROARS = { part: 0.5, drop: 0.3, wing: 0.42, bow: 0.16 } as const
export const BARE = { own: [0.692, 0.122, 0.0139], gloss: 0, whole: false as boolean, from: '5.1', rise: '55.1', lies: '55.3', not: [['8.1', '9.1'], ['13.1', '14.4'], ['32.1', '33.1']], blend: 4 } as const
export const bareAt = (n: number): number => {
  if (n >= at(BARE.lies)) return 1
  const up = Math.min(1, Math.max(0, (n - at(BARE.rise)) / (at(BARE.lies) - at(BARE.rise))))
  const rise = up * up * (3 - 2 * up)
  if (!BARE.whole || n < at(BARE.from)) return rise
  let k = 1
  for (const [a, b] of BARE.not) k = Math.min(k, Math.max(at(a) - n, n - at(b)) / BARE.blend)
  return Math.max(rise, Math.min(1, Math.max(0, k)))
}
export const PRESS = { deep: 7 } as const
export const GLINT = { wide: 16, colour: [2.6, 2.8, 2.9], reach: 0.92 } as const
export const LEAN = { on: false as boolean } as const
export const CAP_TRIAL: { on: boolean; readonly seq: 'n4'; readonly bare: number; readonly word: readonly [number, number, number] } = { on: false, seq: 'n4', bare: 0.75, word: [0.82, 0.75, 0.74] }
export const capTrialAt = (n: number): Pick<MachineStates, 'bare' | 'word'> => {
  if (!CAP_TRIAL.on) return {}
  const { from, until } = plan53.span(CAP_TRIAL.seq)
  return n >= from && n < until ? { bare: CAP_TRIAL.bare, word: CAP_TRIAL.word } : {}
}
export const DEATH = { on: true as boolean, strike: false as boolean, from: '35.1', at: '53.3', over: 6, late: { at: '53.4', lamps: [0, 6], eye: [6, 12], back: '54.1' } } as const
const part = (k: number, a: number, b: number): number => Math.min(1, Math.max(0, (k - a) / (b - a)))
const past = (burst: number, beat: string): number => burst * GRID.fps - (at(beat) - at(DEATH.from))
const late = (burst: number, struck?: number): number => struck ?? past(burst, DEATH.late.at)
export const darkOf = (burst: number, struck?: number): number => !DEATH.on ? 0 : DEATH.strike ? part(late(burst, struck), DEATH.late.lamps[0], DEATH.late.lamps[1]) : part(past(burst, DEATH.at), 0, DEATH.over)
export const eyeDarkOf = (burst: number, struck?: number): number => DEATH.on && DEATH.strike ? part(late(burst, struck), DEATH.late.eye[0], DEATH.late.eye[1]) : 0
export const cardsOf = (burst: number, struck?: number): number => {
  if (!DEATH.on || !DEATH.strike) return 1
  const k = late(burst, struck)
  return k >= at(DEATH.late.back) - at(DEATH.late.at) ? 1 : 1 - part(k, DEATH.late.lamps[0], DEATH.late.lamps[1])
}
export const CARDS = [50, 52] as const
export const FOLD = { on: false as boolean, blade: 0, up: 25, from: '53.3', over: 6, until: '54.1' } as const
export const foldOf = (burst: number): number => {
  if (!FOLD.on || past(burst, FOLD.until) >= 0) return 0
  const k = part(past(burst, FOLD.from) + FOLD.over, 0, FOLD.over)
  return FOLD.up * k * k * (3 - 2 * k)
}
export const TELL = { on: false as boolean, lamps: 2.6, eye: 1.8, notch: 4 } as const
export const FORELEGS = [0, 1] as const
export const LEFT_FORELEG = [0] as const
export const told = <S extends Partial<MachineStates>>(s: S, legs: readonly number[], n: number, from: number, contact: number): S => {
  if (!TELL.on || n < from || n >= contact) return s
  const k = Math.min(1, (n - from) / Math.max(1, contact - 1 - from)), e = k * k * (3 - 2 * k)
  return { ...s, eye: (s.eye ?? CALM.eye) * (1 + (TELL.eye - 1) * e), tell: { legs, level: 1 + (TELL.lamps - 1) * e } }
}
export const notched = <S extends Partial<MachineStates>>(s: S, legs: readonly number[], n: number, notches: readonly number[], contact: number): S => {
  if (!TELL.on || notches.length === 0 || n < notches[0]! || n >= contact) return s
  let e = 0
  for (const from of notches) { const k = Math.min(1, Math.max(0, (n - from + 1) / TELL.notch)); e += (k * k * (3 - 2 * k)) / notches.length }
  return { ...s, eye: (s.eye ?? CALM.eye) * (1 + (TELL.eye - 1) * e), tell: { legs, level: 1 + (TELL.lamps - 1) * e } }
}
export const LIFT = { reach: 0.8 } as const
export const EYE_OUT = { on: true as boolean, line: false as boolean, from: '35.1', by: '51.3', over: 8 } as const
export const shutOf = (burst: number): number => EYE_OUT.on && !(DEATH.on && DEATH.strike) ? Math.min(1, Math.max(0, (burst * GRID.fps - (at(EYE_OUT.by) - at(EYE_OUT.from)) + EYE_OUT.over) / EYE_OUT.over)) : 0
export const lineOf = (lids: number, eye: number, out: number): number => out > 0 ? lids : EYE_OUT.line ? Math.min(1, lids * Math.max(1, eye)) : 1
export const WHITE = { ring: false as boolean, lamp: false as boolean, colour: [3.4, 3, 2.4], reach: 26, glow: { colour: [1, 0.48, 0.15] as [number, number, number], own: 1, power: 0.25, reach: 260, high: 6, sheen: 0 }, deck: 0.5 } as const

type Basic = THREE.MeshBasicMaterial
const isBasic = (m: unknown): m is Basic => !!m && (m as Basic).isMeshBasicMaterial === true
const boxed = (o: THREE.Object3D, w: number, h: number): o is THREE.Mesh => {
  const me = o as THREE.Mesh
  const g = me.isMesh ? (me.geometry as THREE.BoxGeometry) : null
  return !!g && g.type === 'BoxGeometry' && Math.abs(g.parameters.width - w) < 1e-6 && Math.abs(g.parameters.height - h) < 1e-6
}
const under = (o: THREE.Object3D, name: RegExp): boolean => { for (let q: THREE.Object3D | null = o; q; q = q.parent) if (name.test(q.name)) return true; return false }

export interface StatesOf { set(s: MachineStates, light?: (e: Emitter) => void): void; turret: { keep(): void; put(): void; shut(): void }; found: Record<string, number> }

export function machineStates(object: THREE.Object3D): StatesOf {
  const kit = lookKit()
  const button = object.getObjectByName('boss-button')
  if (!button || !button.parent || !button.parent.parent) throw new Error('machine states: no boss-button under a body in this object')
  const body = button.parent
  const figure: THREE.Object3D = body.parent!
  const all: THREE.Mesh[] = []
  figure.traverse((o) => { if ((o as THREE.Mesh).isMesh) all.push(o as THREE.Mesh) })
  const one = (what: string, m: THREE.Mesh | undefined): Basic => { if (!m || !isBasic(m.material)) throw new Error(`machine states: ${what} not found`); return m.material }

  const kneeRing = all.find((m) => m.geometry.type === 'TorusGeometry' && (m.geometry as THREE.TorusGeometry).parameters.radius === ARMOUR.kneeSeam.r)
  const knees = one('knee lamps', kneeRing)
  const greaves = one('greave lamps', all.find((m) => m.geometry.type === 'BoxGeometry' && isBasic(m.material) && under(m, /^(thigh|shin)\./)))
  const own = (m: Basic): Basic => { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; return c }
  const legLamps = TELL.on ? all.filter((m) => m.material === greaves || m.material === knees).map((mesh) => { let leg = -1; for (let q: THREE.Object3D | null = mesh; q; q = q.parent) { const hit = /^(thigh|shin)\.(\d+)$/.exec(q.name); if (hit) { leg = Number(hit[2]); break } } return { mesh, leg, knee: mesh.material === knees } }) : []
  const legGreave = TELL.on ? own(greaves) : null, legKnee = TELL.on ? own(knees) : null
  const hullSeams = all.filter((m) => boxed(m, ARMOUR.seam.long, ARMOUR.seam.wide))
  const hullLine = one('hull seam lamps', hullSeams[0])
  const helmEdges = all.filter((m) => boxed(m, ARMOUR.helm.edge.wide, ARMOUR.helm.edge.wide))
  const helmLine = one('helm lamps', helmEdges[0])
  const hotEdge = (c: THREE.Object3D): c is THREE.Mesh => isBasic((c as THREE.Mesh).material) && ((c as THREE.Mesh).material as Basic).vertexColors && !((c as THREE.Mesh).material as Basic).transparent
  const tipMesh = all.find((m) => isBasic(m.material) && m.material.blending === THREE.AdditiveBlending && !m.material.vertexColors && !m.material.map && m.parent !== null && m.parent.children.some(hotEdge))
  const tips = one('blade tips', tipMesh)
  const edges = one('blade lamps', tipMesh!.parent!.children.find(hotEdge))
  const emberOf = (c: THREE.Object3D): boolean => isBasic((c as THREE.Mesh).material) && !((c as THREE.Mesh).material as Basic).vertexColors && !((c as THREE.Mesh).material as Basic).transparent && Math.abs(((c as THREE.Mesh).material as Basic).color.g / Math.max(1e-6, ((c as THREE.Mesh).material as Basic).color.r) - ARMOUR.ember[1] / ARMOUR.ember[0]) < 1e-4
  const emberMesh = all.find((m) => emberOf(m) && m.geometry.type === 'ExtrudeGeometry')
  const ember = emberMesh ? (emberMesh.material as Basic) : null
  const slit = one('eye lamp', all.find((m) => isBasic(m.material) && String(m.material.customProgramCacheKey()).startsWith('eye-lamp')))
  const coreMat = one('core', all.find((m) => m.geometry.type === 'IcosahedronGeometry' && (m.geometry as THREE.IcosahedronGeometry).parameters.radius === ARMOUR.core.r))
  const deckSeams = body.children.filter((c) => boxed(c, 2 * HULL.hx - 150, FURNACE.vent))
  const deckSeam = one('deck seams', deckSeams[0] as THREE.Mesh | undefined)
  const fire = body.children.find((c) => c.type === 'Group' && c.children.length > 0 && c.children.every((f) => f.type === 'Group' && Math.abs(f.position.z - (HULL.top + 2)) < 1e-6))
  if (!fire) throw new Error('machine states: deck fire not found')
  const halves = helmEdges.map((m) => m.parent!).filter((g, i, a) => a.indexOf(g) === i)
  if (halves.length !== 2) throw new Error('machine states: helm halves not found')
  const helm = halves[0]!.parent!
  const crown = ARMOUR.helm.crown[FOLD.blade]!
  const folded = halves.flatMap((h) => h.children).flatMap((h) => h.children).find((g) => Math.abs(g.position.x - crown.at[0]) < 1e-6 && Math.abs(g.position.y - crown.at[1]) < 1e-6 && Math.abs(g.position.z - crown.at[2]) < 1e-6)
  if (!folded) throw new Error('machine states: the crown blade not found')
  const hinge = new THREE.Vector3(0, 0, 1).cross(new THREE.Vector3(crown.aim[0], crown.aim[1], crown.aim[2])).normalize()
  const fold = new THREE.Quaternion()
  const eyeGroup = helm.children.find((c) => c.children.some((s) => (s as THREE.Sprite).isSprite))
  if (!eyeGroup) throw new Error('machine states: eye not found')
  const pupil = one('pupil', eyeGroup.children[0] as THREE.Mesh)
  const flare = eyeGroup.children[1] as THREE.Mesh
  const streak = eyeGroup.children.find((s) => (s as THREE.Sprite).isSprite)! as THREE.Sprite
  const streakRed = streak.material.color.clone()
  const dress = figure.children.find((c) => c !== body && c.type === 'Group' && c.children.some((s) => (s as THREE.Sprite).isSprite) && c.children.some((s) => (s as THREE.Mesh).isMesh))
  if (!dress) throw new Error('machine states: ground dress not found')
  const flats = dress.children.filter((c) => (c as THREE.Mesh).isMesh) as THREE.Mesh[]
  if (flats.length < 4) throw new Error('machine states: ground dress has changed')
  const cone = flats[0]!.material as Basic
  const floorGlow = flats[2]!.material as Basic
  const pool = flats[3]!.material as Basic
  const wings = body.children.filter((c) => c.type === 'Group' && c.children.some((w) => (w as THREE.Mesh).material === kit.wing))
  if (wings.length !== 2) throw new Error('machine states: wings not found')
  const guard = body.children.find((c) => c.type === 'Group' && c.children.some((w) => (w as THREE.Mesh).material === kit.glass))
  if (!guard) throw new Error('machine states: guard not found')
  const hatch = body.children.find((c) => c.type === 'Group' && c.children.some((w) => (w as THREE.Mesh).material === kit.hatch))
  const hatchSeam = one('hatch seam', hatch?.children.find((c) => isBasic((c as THREE.Mesh).material) && ((c as THREE.Mesh).material as Basic).userData.base !== undefined) as THREE.Mesh | undefined)
  const sparks = dress.children.filter((c) => (c as THREE.Sprite).isSprite && (c as THREE.Sprite).material.color.r > 2 * (c as THREE.Sprite).material.color.g).map((c) => (c as THREE.Sprite).material)
  if (sparks.length !== FURNACE.embers) throw new Error('machine states: the furnace sparks have changed')
  const carriage = body.children.find((c) => c.type === 'Group' && c.children.length === 1 && c.children[0]!.children.some((w) => (w as THREE.Mesh).material === kit.joint))
  if (!hatch || !carriage) throw new Error('machine states: the turret not found')
  const turretParts: THREE.Object3D[] = []
  hatch.traverse((c) => { turretParts.push(c) })
  const hatchParts = turretParts.length
  carriage.traverse((c) => { turretParts.push(c) })
  const rest = turretParts.slice(0, hatchParts).map((c) => ({ c, p: c.position.clone(), q: c.quaternion.clone(), s: c.scale.clone() }))
  const kept = turretParts.map((c) => ({ c, p: c.position.clone(), q: c.quaternion.clone(), s: c.scale.clone(), v: c.visible }))
  const turret = {
    keep: (): void => { for (const k of kept) { k.p.copy(k.c.position); k.q.copy(k.c.quaternion); k.s.copy(k.c.scale); k.v = k.c.visible } },
    put: (): void => { for (const k of kept) { k.c.position.copy(k.p); k.c.quaternion.copy(k.q); k.c.scale.copy(k.s); k.c.visible = k.v } },
    shut: (): void => { for (const k of rest) { k.c.position.copy(k.p); k.c.quaternion.copy(k.q); k.c.scale.copy(k.s) } hatch.visible = body.visible; carriage.visible = false }
  }
  const chips = object.getObjectByName('boss-look1-fx')?.children[1] as THREE.InstancedMesh | undefined
  if (!chips || !chips.isInstancedMesh) throw new Error('machine states: the old chips not found')
  const cards = CARDS.map((order) => object.getObjectByName('boss-look1-fx')?.children.find((c) => (c as THREE.InstancedMesh).isInstancedMesh && c.renderOrder === order) as THREE.InstancedMesh | undefined)
  if (cards.some((c) => !c)) throw new Error('machine states: the old glow and bar cards not found')
  const legs = [0, 1, 2, 3].map((i) => ({ upper: figure.getObjectByName(`thigh.${i}`), lower: figure.getObjectByName(`shin.${i}`), foot: figure.getObjectByName(`foot.${i}`) }))
  if (legs.some((l) => !l.upper || !l.lower || !l.foot)) throw new Error('machine states: legs not found')

  const outer = pillOutline(BTN.w + 2 * LID.over, BTN.h + 2 * LID.over, BTN.r + LID.over, 8)
  const lid = new THREE.Group()
  lid.name = 'fight-machine-lid'
  const leaf = new THREE.Group()
  const clear = new THREE.MeshBasicMaterial({ color: new THREE.Color(...LID.tint), transparent: true, opacity: LID.clear, depthWrite: false })
  const pane = new THREE.Mesh(plateAt(outer, 0, LID.thick, 3), clear)
  const streakMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
  const shine = new THREE.Mesh(new THREE.PlaneGeometry(LID.streak.wide, (BTN.h + 2 * LID.over - 2 * LID.rim) / Math.cos(LID.streak.lean) - LID.streak.wide), streakMat)
  shine.position.set(LID.streak.at * BTN.w, 0, LID.thick + 0.4)
  shine.rotation.z = LID.streak.lean
  shine.renderOrder = 61
  shine.userData.order = 61
  shine.castShadow = false
  pane.renderOrder = 60
  pane.userData.order = 60
  pane.castShadow = false
  const frame = new THREE.Mesh(ringPlate(pillOutline(BTN.w + 2 * LID.over + 2, BTN.h + 2 * LID.over + 2, BTN.r + LID.over + 1, 8), pillOutline(BTN.w + 2 * (LID.over - LID.rim), BTN.h + 2 * (LID.over - LID.rim), BTN.r + LID.over - LID.rim, 8).reverse(), LID.rimTall, 1), kit.glassEdge)
  frame.position.z = -1
  frame.castShadow = false
  const glintMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
  const glint = new THREE.Mesh(new THREE.PlaneGeometry(GLINT.wide, BTN.h + 2 * LID.over - 2 * LID.rim), glintMat)
  glint.position.z = LID.thick + 0.6
  glint.renderOrder = 61
  glint.userData.order = 61
  glint.castShadow = false
  leaf.add(pane, frame, shine, glint)
  leaf.position.set(0, -LID.side * (BTN.h / 2 + LID.over), 0)
  lid.add(leaf)
  body.add(lid)
  const capAt = new THREE.Vector3()
  const whiteMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), toneMapped: false })
  const white = new THREE.Mesh(ringPlate(pillOutline(BTN.w + 2 * WHITE.reach, BTN.h + 2 * WHITE.reach, BTN.r + WHITE.reach, 8), pillOutline(BTN.w + 2, BTN.h + 2, BTN.r + 1, 8).reverse(), 2, 0), whiteMat)
  white.castShadow = false
  body.add(white)
  const boreMats = BORE.ys.map(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), toneMapped: false }))
  const bores = new THREE.Group()
  BORE.ys.forEach((y, i) => {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(BORE.r + BORE.ring, BORE.r + BORE.ring, BORE.proud, 20), kit.bore)
    const lamp = new THREE.Mesh(new THREE.CircleGeometry(BORE.r, 20), boreMats[i]!)
    ring.rotation.z = Math.PI / 2
    ring.position.set(HULL.hx + BORE.proud / 2, y, BORE.z)
    lamp.rotation.y = Math.PI / 2
    lamp.position.set(HULL.hx + BORE.proud + 0.5, y, BORE.z)
    ring.castShadow = false
    bores.add(ring, lamp)
  })
  body.add(bores)

  const spin = new THREE.Vector3()
  const pitchAxis = new THREE.Vector3(0, 1, 0)
  const tipAxis = new THREE.Vector3()
  const arm = new THREE.Vector3()
  const stood = new THREE.Vector3()
  const faced = new THREE.Quaternion()
  const set = (s: MachineStates, light?: (e: Emitter) => void): void => {
    const live = kneeRing!.visible && figure.visible
    const lives = 1 - darkOf(s.burst, s.struck)
    const lampOf = (i: number): number => Math.max(0, s.lamps[i] ?? 1) * lives
    const out = eyeDarkOf(s.burst, s.struck), lids = (1 - shutOf(s.burst)) * (1 - out)
    const eye = Math.max(0, s.eye) * lids
    streak.material.color.copy(streakRed).multiplyScalar(lineOf(lids, s.eye, out))
    for (const m of hullSeams) m.scale.set(1, s.seam ?? 1, s.seam ?? 1)
    if (live) {
      greaves.color.multiplyScalar(lampOf(LAMP.greaves))
      knees.color.multiplyScalar(lampOf(LAMP.knees))
      hullLine.color.multiplyScalar(lampOf(LAMP.hull))
      edges.color.multiplyScalar(lampOf(LAMP.blades))
      tips.color.multiplyScalar(lampOf(LAMP.blades))
      if (ember) ember.color.multiplyScalar(lampOf(LAMP.blades))
      helmLine.color.multiplyScalar(lampOf(LAMP.helm))
      deckSeam.color.multiplyScalar(lampOf(LAMP.hull))
      hatchSeam.color.multiplyScalar(lampOf(LAMP.hull))
      for (const m of sparks) m.opacity *= Math.min(1, lampOf(LAMP.hull))
      const floor = Math.min(1, Math.max(0, s.floor ?? lampOf(LAMP.hull))) * lives
      floorGlow.opacity *= floor
      pool.opacity *= floor
      fire.scale.z *= Math.min(1, lampOf(LAMP.hull))
      fire.visible = lampOf(LAMP.hull) > 0.02
      slit.color.multiplyScalar(eye)
      pupil.color.multiplyScalar(eye)
      flare.scale.multiplyScalar(eye)
      cone.opacity *= Math.min(1, eye)
      streak.visible = streak.visible && eye > 0.02
      const C = ARMOUR.core
      const c = Math.max(0, s.core) * lives, base = Math.min(1, c / CALM.core)
      coreMat.color.setRGB(C.dim[0] * base + (C.white[0] - C.dim[0]) * c, C.dim[1] * base + (C.white[1] - C.dim[1]) * c, C.dim[2] * base + (C.white[2] - C.dim[2]) * c)
    }
    if (legGreave && legKnee) {
      const legs = s.tell ? s.tell.legs : [], level = s.tell ? Math.max(0, s.tell.level) : 1
      legGreave.color.copy(greaves.color).multiplyScalar(level)
      legKnee.color.copy(knees.color).multiplyScalar(level)
      for (const l of legLamps) l.mesh.material = legs.includes(l.leg) ? (l.knee ? legKnee : legGreave) : l.knee ? knees : greaves
    }
    if (s.chips !== true) chips.visible = false
    const up = foldOf(s.burst)
    if (up > 0) folded.quaternion.premultiply(fold.setFromAxisAngle(hinge, (-up * Math.PI) / 180))
    const burn = cardsOf(s.burst, s.struck)
    if (burn < 1) for (const c of cards) {
      const a = c!.instanceColor
      if (!a) continue
      const v = a.array as Float32Array
      for (let i = 0; i < c!.count * 3; i++) v[i] = v[i]! * burn
      a.needsUpdate = true
    }
    const t = s.burst
    const thrown = t >= 0
    const shown = figure.visible && body.visible && button.visible
    lid.visible = LID_SHOWN.on && shown && live && (!thrown || (s.lidFlies !== false && t < BURST.gone))
    lid.position.set(button.position.x, button.position.y + LID.side * (BTN.h / 2 + LID.over), button.position.z + BTN.tall + LID.gap)
    const shut = Math.min(1, Math.max(0, s.glass))
    lid.rotation.set(-LID.side * LID.open * (1 - shut), 0, 0)
    const flash = thrown ? 0 : Math.sin(Math.PI * shut)
    const lit = LID.streak.dark + (1 - LID.streak.dark) * Math.min(1, lampOf(LAMP.hull))
    streakMat.color.setRGB(LID.streak.colour[0] * lit, LID.streak.colour[1] * lit, LID.streak.colour[2] * lit)
    const parts = lidPartsOf(PLAN)
    pane.visible = parts.pane
    frame.visible = parts.rim
    shine.visible = parts.streak
    glint.visible = parts.glint && flash > 0.01
    glint.position.x = (shut - 0.5) * (BTN.w + 2 * LID.over) * GLINT.reach
    glintMat.color.setRGB(GLINT.colour[0] * flash, GLINT.colour[1] * flash, GLINT.colour[2] * flash)
    const word = button.children.find((c) => { const k = (c as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined; return !!k && k.type === 'MeshBasicMaterial' && k.vertexColors === true }) as THREE.Mesh | undefined
    if (word) (word.material as THREE.MeshBasicMaterial).color.setRGB(s.word?.[0] ?? 1, s.word?.[1] ?? 1, s.word?.[2] ?? 1)
    const lampShare = WHITE.lamp ? WHITE.glow.own * Math.min(1, s.white) : 0
    const bare = Math.min(1, Math.max(0, s.bare ?? 0, lampShare))
    if (bare > 0) {
      const b = kit.button, e = b.emissive, rest = 1 - bare, dull = 1 - bare * (1 - (lampShare > (s.bare ?? 0) ? WHITE.glow.sheen : BARE.gloss))
      e.setRGB(e.r * rest + BARE.own[0] * bare, e.g * rest + BARE.own[1] * bare, e.b * rest + BARE.own[2] * bare)
      b.color.multiplyScalar(rest)
      b.clearcoat *= dull
      b.specularIntensity *= dull
      b.envMapIntensity *= dull
    }
    button.position.z -= PRESS.deep * Math.min(1, Math.max(0, s.press ?? 0))
    if (thrown) {
      const L = BURST.lid
      lid.position.x += L.fore * t
      lid.position.z += L.up * t - 0.5 * L.pull * t * t
      lid.rotation.x += L.spin[0] * t
      lid.rotation.y += L.spin[1] * t
    }
    white.visible = WHITE.ring && shown && s.white > 0
    white.position.set(button.position.x, button.position.y, button.position.z + 1)
    whiteMat.color.setRGB(WHITE.colour[0] * s.white, WHITE.colour[1] * s.white, WHITE.colour[2] * s.white)
    if (WHITE.lamp && light && shown && s.white > 0) {
      const L = WHITE.glow
      object.worldToLocal(button.getWorldPosition(capAt))
      light({ x: capAt.x + 960, y: 540 - capAt.y, z: capAt.z + (BTN.tall + L.high) * K, colour: L.colour, power: L.power * s.white, reach: L.reach })
    }
    bores.visible = shown && live && s.bores.some((b) => b > 0)
    boreMats.forEach((m, i) => { const b = Math.max(0, s.bores[i] ?? 0) * lives; m.color.setRGB(BORE.hot[0] * b, BORE.hot[1] * b, BORE.hot[2] * b) })

    guard.visible = guard.visible && s.guard && (!thrown || t < BURST.gone)
    if (thrown && guard.visible) {
      const G = BURST.guard
      guard.position.x += G.fore * t
      guard.position.z += G.up * t - 0.5 * G.pull * t * t
      guard.rotation.y += G.spin * t
    }
    wings.forEach((w) => {
      const side = w.position.y >= 0 ? 1 : -1
      if (thrown) {
        const W = BURST.wing
        w.visible = w.visible && t < BURST.gone
        w.position.y += side * W.out * t
        w.position.z += W.up * t - 0.5 * W.pull * t * t
        w.rotation.x += side * W.spin * t
        return
      }
      const a = ROARS.wing * s.roar
      w.rotation.x += side * a
      w.position.y += side * HULL.hy * (1 - Math.cos(a))
      w.position.z -= HULL.hy * Math.sin(a)
    })
    if (live) {
      halves.forEach((h) => { h.rotation.x += -(h.position.y >= 0 ? 1 : -1) * ROARS.part * s.roar })
      const a = ROARS.drop * s.roar
      const px = ARMOUR.helm.x, pz = ARMOUR.helm.hinge[1]
      helm.rotation.set(0, a, 0)
      spin.set(px, 0, pz).applyAxisAngle(pitchAxis, a)
      const tall = helm.scale.x
      helm.position.set((px - spin.x) * tall, 0, (pz - spin.z) * tall)
    }
    const sag = live ? s.sag / K : 0, fore = (live ? ROARS.bow * s.roar : 0) + (s.tip?.[0] ?? 0), left = s.tip?.[1] ?? 0, tip = Math.hypot(fore, left)
    if (figure.visible && (sag !== 0 || tip > 0)) {
      stood.copy(body.position)
      faced.copy(body.quaternion).invert()
      body.position.z -= sag
      if (tip > 0) body.rotateOnAxis(tipAxis.set(-left / tip, fore / tip, 0), tip)
      legs.forEach((l, i) => {
        const up = l.upper!, low = l.lower!, foot = l.foot!
        if (!up.visible) return
        const long = low.scale.x
        const h = HIPS[i]!
        arm.copy(up.position).sub(stood).applyQuaternion(faced).applyQuaternion(body.quaternion).add(body.position)
        const hip: [number, number, number] = [arm.x, arm.y, arm.z]
        if (sag < 0) { const wide = Math.hypot(hip[0] - foot.position.x, hip[1] - foot.position.y), reach = (LEG.a + LEG.b) * long * LIFT.reach; foot.position.z = Math.max(foot.position.z, hip[2] - Math.sqrt(Math.max(0, reach * reach - wide * wide))) }
        const ik = legIk(hip, [foot.position.x, foot.position.y, foot.position.z], (h[0] * h[1] > 0 ? 1 : -1) * LEG.lean, LEG.a * long, LEG.b * long)
        up.position.set(...hip)
        up.rotation.set(0, -ik.up, ik.yaw)
        low.position.set(...ik.knee)
        low.rotation.set(0, -ik.down, ik.yaw2)
      })
    }
  }
  return { set, turret, found: { lamps: 5, helmHalves: halves.length, wings: wings.length, deckSeams: deckSeams.length, legs: legs.length, ember: ember ? 1 : 0, sparks: sparks.length } }
}
