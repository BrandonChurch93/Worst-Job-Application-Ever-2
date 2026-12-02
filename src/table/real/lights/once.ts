import * as THREE from 'three'
import type { RealContext } from '../../../real/types'
import { ONCE } from '../../once'
import { local, type Zone } from '../zone'

const eye = new THREE.Vector3()
const at = new THREE.Vector3()
const up = new THREE.Vector3()
const now = new THREE.Matrix4()
const first = new THREE.Matrix4()
const wide = new THREE.Matrix4()

const view = (out: THREE.Matrix4, z: Zone, v: number[], i: number): number => {
  const e = local(z, v[i]!, v[i + 1]!, v[i + 2]!)
  const t = local(z, v[i + 3]!, v[i + 4]!, v[i + 5]!)
  out.lookAt(eye.set(e[0], e[1], e[2]), at.set(t[0], t[1], t[2]), up.set(v[i + 6]!, v[i + 7]!, v[i + 8]!)).setPosition(eye)
  return Math.tan((v[i + 9]! * Math.PI) / 360)
}

// Sets `out` to the move that puts a thing of the zone `z`, as the view of now sees it, where the view of the frame's first sample saw it, and gives the seconds since that sample. Null where the page gives no such shape: on the live site and wherever the film draws nothing once a frame.
export function onceAt(ctx: RealContext, z: Zone, out: THREE.Matrix4): number | null {
  const v = ctx.byId.get(ONCE.id)?.v
  if (!v || v.length < ONCE.count) return null
  const here = view(now, z, v, 0)
  const then = view(first, z, v, 10)
  out.copy(now).multiply(wide.makeScale(here / then, here / then, 1)).multiply(first.invert())
  return v[20]!
}

// Sets `from` and `ball` to the eye and to the middle of the ball with the arrow as the frame's first sample had them, in the zone `z`. False where the page gives no such place.
export function firstAt(ctx: RealContext, z: Zone, from: THREE.Vector3, ball: THREE.Vector3): boolean {
  const s = ctx.byId.get(ONCE.id)
  if (!s || !s.v || s.v.length < ONCE.count || s.w < 1) return false
  const e = local(z, s.v[10]!, s.v[11]!, s.v[12]!)
  const c = local(z, s.x, s.y, s.z0)
  from.set(e[0], e[1], e[2])
  ball.set(c[0], c[1], c[2])
  return true
}

// How many film px one page px at the place `p` of the zone `z` took in the view of the frame's first sample. 0 where the page gives no such shape or the place lies behind that view.
export function pxAt(ctx: RealContext, z: Zone, p: THREE.Vector3): number {
  const v = ctx.byId.get(ONCE.id)?.v
  if (!v || v.length < ONCE.count) return 0
  const e = local(z, v[10]!, v[11]!, v[12]!)
  const t = local(z, v[13]!, v[14]!, v[15]!)
  const far = Math.hypot(t[0] - e[0], t[1] - e[1], t[2] - e[2])
  const deep = ((p.x - e[0]) * (t[0] - e[0]) + (p.y - e[1]) * (t[1] - e[1]) + (p.z - e[2]) * (t[2] - e[2])) / far
  return deep > 0 ? ONCE.frame[1]! / 2 / Math.tan((v[19]! * Math.PI) / 360) / deep : 0
}
