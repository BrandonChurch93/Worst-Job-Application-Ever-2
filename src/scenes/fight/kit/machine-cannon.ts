import * as THREE from 'three'
import { setGlow } from '../../../boss/look1/kit'
import { CANNON } from '../../../boss/look1/numbers'
import type { Machine } from './machine-stand'

export const CANNON_LOOSE = {
  on: false as boolean,
  grip: (CANNON.breech[0] + CANNON.brake[1]) / 2,
  window: [0.2, 1.35] as const,
  bore: [0.05, 0.55] as const,
  slits: [0.2, 1.5] as const
}

export interface CannonWhere { x: number; y: number; z: number; turn: number; tip?: number; roll?: number; lit?: number }

type Glow = THREE.MeshBasicMaterial
interface Parts { body: THREE.Object3D; carriage: THREE.Object3D; root: THREE.Object3D; slides: THREE.Object3D[]; window: Glow; slits: Glow; bore: Glow; heat: Glow }

const glows = (o: THREE.Object3D): Glow[] => o.children.map((c) => (c as THREE.Mesh).material as Glow | undefined).filter((g): g is Glow => !!g && (g as Glow).isMeshBasicMaterial === true && g.userData.base !== undefined)
const found = new WeakMap<Machine, Parts>()
const partsOf = (m: Machine): Parts => {
  const had = found.get(m)
  if (had) return had
  const body = m.look.object.getObjectByName('boss-button')?.parent
  const carriage = body?.children.find((c) => c.type === 'Group' && c.children.length === 1 && c.children[0]!.type === 'Group' && c.children[0]!.rotation.order === 'ZYX')
  const root = carriage?.children[0]
  const slides = root?.children.filter((c) => c.type === 'Group') ?? []
  const [window, slits] = root ? glows(root) : []
  const [bore, heat] = slides[2] ? glows(slides[2]) : []
  if (!body || !carriage || !root || slides.length !== 3 || !window || !slits || !bore || !heat || !window.vertexColors || !heat.transparent) throw new Error('loose cannon: the carriage has changed')
  const parts = { body, carriage, root, slides, window, slits, bore, heat }
  found.set(m, parts)
  return parts
}

const inRoom = (m: Machine, o: THREE.Object3D): THREE.Matrix4 => {
  o.updateWorldMatrix(true, false)
  const room = m.group.parent
  if (!room) return o.matrixWorld.clone()
  room.updateWorldMatrix(true, false)
  return new THREE.Matrix4().copy(room.matrixWorld).invert().multiply(o.matrixWorld)
}

const AT = new THREE.Vector3(), SIZE = new THREE.Vector3(), SPARE = new THREE.Vector3(), TURN = new THREE.Quaternion()
const lamp = (span: readonly [number, number], u: number): number => span[0] + (span[1] - span[0]) * Math.min(1, Math.max(0, u))

const LIE = new THREE.Euler(0, 0, 0, 'ZYX')
export const cannonSeat = (m: Machine): CannonWhere | null => {
  const p = partsOf(m)
  let seen = true
  for (let o: THREE.Object3D | null = p.root; o && o !== m.group.parent; o = o.parent) if (!o.visible) seen = false
  if (!seen) return null
  const here = inRoom(m, p.root)
  here.decompose(AT, TURN, SIZE)
  AT.set(CANNON_LOOSE.grip, 0, 0).applyMatrix4(here)
  LIE.setFromQuaternion(TURN, 'ZYX')
  return { x: AT.x + 960, y: 540 - AT.y, z: AT.z, turn: LIE.z, tip: -LIE.y, roll: LIE.x }
}

export const cannonLoose = (m: Machine, where: CannonWhere | null): boolean => {
  if (!CANNON_LOOSE.on || !where) return false
  const p = partsOf(m)
  m.states.turret.shut()
  p.carriage.visible = true
  const hull = inRoom(m, p.carriage.parent!)
  hull.decompose(AT, TURN, SIZE)
  const to = new THREE.Matrix4()
    .compose(AT.set(where.x - 960, 540 - where.y, where.z), TURN.setFromEuler(new THREE.Euler(where.roll ?? 0, -(where.tip ?? 0), where.turn, 'ZYX')), SIZE)
    .multiply(new THREE.Matrix4().makeTranslation(-CANNON_LOOSE.grip, 0, 0))
    .premultiply(hull.invert())
  to.decompose(p.carriage.position, p.root.quaternion, SPARE)
  for (const s of p.slides) s.position.x = 0
  const lit = where.lit ?? 0
  setGlow(p.window, lamp(CANNON_LOOSE.window, lit))
  setGlow(p.bore, lamp(CANNON_LOOSE.bore, lit))
  setGlow(p.slits, lamp(CANNON_LOOSE.slits, lit))
  p.heat.opacity = 0
  setGlow(p.heat, 1)
  return true
}
