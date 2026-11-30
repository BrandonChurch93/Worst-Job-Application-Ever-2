import * as THREE from 'three'
import { homePose } from '../../stage/camera'
import type { CameraPose } from '../../stage/types'
import { roomDimNow } from '../../arena/roomlight'
import { filmFrameNow } from './cues'

export const SCREEN = { on: true, bar: false, kept: 64, near: 1.1, clear: 8, order: 9000, own: 0.8, lit: 0.3, dusk: [0.3, 0.12], pale: 0.92 } as const

const kept = new Map<string, CameraPose | null>()
export function keepLens(run: number, step: number, pose: CameraPose | null): void {
  const key = `${run}:${step}`
  kept.delete(key)
  kept.set(key, run === 0 ? pose : null)
  if (kept.size > SCREEN.kept) kept.delete(kept.keys().next().value!)
}

const mix = (a: readonly number[], b: readonly number[], t: number): [number, number, number] => [a[0]! + (b[0]! - a[0]!) * t, a[1]! + (b[1]! - a[1]!) * t, a[2]! + (b[2]! - a[2]!) * t]

export function lensAt(v: readonly number[] | undefined): CameraPose | null {
  if (!SCREEN.on || !v || v.length !== 2 || v[0] !== 0) return null
  const step = Math.ceil(v[1]! - 5e-7)
  const b = kept.get(`0:${step}`) ?? null
  const short = step - v[1]!
  if (!b || short <= 5e-7) return b
  const a = kept.get(`0:${step - 1}`) ?? null
  if (!a) return b
  const t = 1 - short
  return { ...b, eye: mix(a.eye, b.eye, t), target: mix(a.target, b.target, t), fov: a.fov + (b.fov - a.fov) * t }
}

const cam = new THREE.PerspectiveCamera()
const now = new THREE.Matrix4()
const home = new THREE.Matrix4()
const scale = new THREE.Matrix4()
const local = new THREE.Matrix4()
const world = new THREE.Matrix4()
const back = new THREE.Matrix4()

const seat = (p: CameraPose, out: THREE.Matrix4): THREE.Matrix4 => {
  cam.position.set(...p.eye)
  cam.up.set(...(p.up ?? [0, 1, 0]))
  cam.lookAt(...p.target)
  cam.updateMatrix()
  return out.copy(cam.matrix)
}
const tanOf = (fov: number): number => Math.tan((fov * Math.PI) / 360)

const owned = new Map<THREE.Material, THREE.Material>()
// The fixed thing carries its own light, so that it reads the same from every side and in every room.
const own = (m: THREE.Material): THREE.Material => {
  let c = owned.get(m)
  if (c) return c
  c = m.clone()
  c.depthFunc = THREE.AlwaysDepth
  c.transparent = true
  const s = c as THREE.MeshStandardMaterial
  if (s.isMeshStandardMaterial) {
    s.emissive.add(s.color.clone().multiplyScalar(SCREEN.own))
    if (s.map && !s.emissiveMap) s.emissiveMap = s.map
    s.color.multiplyScalar(SCREEN.lit)
    s.envMapIntensity *= SCREEN.lit
    s.userData.ink = s.emissive.clone()
  }
  owned.set(m, c)
  return c
}

const spot = new THREE.Vector3()
const heightOf = (m: THREE.Mesh): number => {
  m.updateWorldMatrix(true, false)
  if (!m.geometry.boundingBox) m.geometry.computeBoundingBox()
  return m.geometry.boundingBox!.getCenter(spot).applyMatrix4(m.matrixWorld).z
}

export function fixToScreen(o: THREE.Object3D | undefined, lens: CameraPose | null, still?: THREE.Object3D): void {
  if (!o) return
  const off = !SCREEN.bar && filmFrameNow() !== null
  if (off) o.visible = false
  else if (o.userData.off === true) o.visible = true
  o.userData.off = off
  const fixed = lens !== null
  if (fixed !== (o.userData.fixed === true)) {
    o.userData.fixed = fixed
    const all: THREE.Mesh[] = []
    o.traverse((c) => { if ((c as THREE.Mesh).isMesh) all.push(c as THREE.Mesh) })
    const high = fixed ? all.map(heightOf) : []
    const rank = all.map((_, i) => i).sort((a, b) => high[a]! - high[b]!)
    all.forEach((m, i) => {
      if (fixed) {
        m.userData.cast = m.castShadow
        m.userData.takes = m.receiveShadow
        m.castShadow = false
        m.receiveShadow = false
        m.userData.order = SCREEN.order + rank.indexOf(i)
        m.renderOrder = SCREEN.order + rank.indexOf(i)
        if (!Array.isArray(m.material)) {
          m.userData.was = m.material
          m.material = own(m.material)
        }
      } else {
        m.castShadow = m.userData.cast === true
        m.receiveShadow = m.userData.takes === true
        delete m.userData.order
        if (m.userData.was) m.material = m.userData.was as THREE.Material
        delete m.userData.was
      }
    })
  }
  o.matrixAutoUpdate = !fixed
  if (!lens || !o.parent) return
  const from = homePose(0)
  const d = Math.hypot(lens.eye[0] - lens.target[0], lens.eye[1] - lens.target[1], lens.eye[2] - lens.target[2])
  const near = Math.max(4, d - 1500)
  const deep = Math.min(Math.max(lens.focus ?? d, near * SCREEN.near + SCREEN.clear), d + 2000)
  const m = deep / from.eye[2]
  const r = tanOf(lens.fov) / tanOf(from.fov)
  o.parent.updateWorldMatrix(true, false)
  local.compose(o.position, o.quaternion, o.scale)
  world.multiplyMatrices(o.parent.matrixWorld, local)
  if (still?.parent) {
    still.updateMatrix()
    world.premultiply(back.copy(still.parent.matrixWorld).invert()).premultiply(back.copy(still.matrix).invert()).premultiply(still.parent.matrixWorld)
  }
  seat(lens, now)
  seat(from, home).invert()
  scale.makeScale(r * m, r * m, m)
  world.premultiply(home).premultiply(scale).premultiply(now)
  back.copy(o.parent.matrixWorld).invert()
  o.matrix.multiplyMatrices(back, world)
  o.matrixWorldNeedsUpdate = true
}

// How far the word over the bar has turned from ink to pale: 0 by day, 1 in the dark room. `dim` is the room's light.
export const wordPale = (dim: number): number => {
  const k = Math.min(1, Math.max(0, (SCREEN.dusk[0] - dim) / (SCREEN.dusk[0] - SCREEN.dusk[1])))
  return k * k * (3 - 2 * k)
}

const pale = new THREE.Color(SCREEN.pale, SCREEN.pale, SCREEN.pale)
export function lightWord(o: THREE.Object3D | undefined, lens: CameraPose | null): void {
  if (!o || !lens) return
  const k = wordPale(roomDimNow())
  o.traverse((c) => {
    const m = (c as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined
    if (m?.isMeshStandardMaterial && m.userData.ink) m.emissive.copy(m.userData.ink as THREE.Color).lerp(pale, k)
  })
}
