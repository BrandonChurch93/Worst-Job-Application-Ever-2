import * as THREE from 'three'
import { hash01 } from '../../core/random'
import { ANSWER, CHIPS, blowSparks, dentsAt } from '../film/blows-answer'
import { BLOWS } from '../../cursor/film/blows'
import { BODY, eyeStruckAt } from '../film/top'
import { cracked, order, soft, spindle, star, streak } from './draw'
import { ARMOUR } from './armour'
import { K } from './pose'

export const BLOWN = {
  max: 64, sparks: 240, risen: BODY.risen, proud: 1, gouge: 2.6, far: 2000, seen: 40,
  boxes: [BODY.hull, BODY.helm],
  soot: [0.03, 0.028, 0.026], hot: [3.2, 1.5, 0.35], flash: [1, 0.97, 0.9], spark: [3, 1.9, 0.6], cool: [1.6, 0.5, 0.08]
} as const

const enter = (box: readonly number[], o: readonly number[], d: readonly number[]): { t: number; axis: number; sign: number } | null => {
  let t0 = -Infinity, t1 = Infinity, axis = 0, sign = 0
  for (let a = 0; a < 3; a++) {
    const lo = box[2 * a]!, hi = box[2 * a + 1]!
    if (Math.abs(d[a]!) < 1e-9) { if (o[a]! < lo || o[a]! > hi) return null; continue }
    const ta = (lo - o[a]!) / d[a]!, tb = (hi - o[a]!) / d[a]!
    const near = Math.min(ta, tb), far = Math.max(ta, tb)
    if (near > t0) { t0 = near; axis = a; sign = d[a]! > 0 ? -1 : 1 }
    t1 = Math.min(t1, far)
  }
  return t0 <= t1 && t1 > 0 ? { t: t0, axis, sign } : null
}

export const onFace = (y: number, z: number): boolean => {
  const F = ARMOUR.helm.outline, side = Math.abs(y)
  let inside = false
  for (let i = 0, j = F.length - 1; i < F.length; j = i++) {
    const a = F[j]!, b = F[i]!
    if (a[1] > z !== b[1] > z && side < a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1])) inside = !inside
  }
  return inside
}

export const SPARKS = 'blow-sparks'
export const CHIPPED = 'blow-chips'
export interface Lens { eye: readonly number[]; right: readonly number[]; up: readonly number[] }
export function makeBlows(object: THREE.Group, body: THREE.Object3D): { pose(frame: number | null, live: boolean, tall: number, lens?: Lens | null): void } {
  const dot = soft()
  const puffs = star()
  const flashMat = new THREE.MeshBasicMaterial({ map: dot, color: new THREE.Color(BLOWN.flash[0], BLOWN.flash[1], BLOWN.flash[2]), transparent: true, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
  const flashAt = new THREE.Vector3(), eyeAt = new THREE.Vector3()
  const flashes = Array.from({ length: 4 }, () => {
    const mesh = order(new THREE.Mesh(puffs, flashMat), 49.2)
    mesh.visible = false
    mesh.frustumCulled = false
    mesh.onBeforeRender = (_renderer, _scene, camera) => {
      const cam = camera as THREE.PerspectiveCamera
      if (!cam.isPerspectiveCamera) return
      const far = flashAt.setFromMatrixPosition(mesh.matrixWorld).distanceTo(eyeAt.setFromMatrixPosition(cam.matrixWorld))
      const unit = eyeAt.setFromMatrixColumn(mesh.parent!.matrixWorld, 0).length()
      mesh.scale.setScalar(Math.min(mesh.scale.x, (BLOWN.seen * 2 * far * Math.tan((cam.fov * Math.PI) / 360) * cam.aspect) / 1920 / unit))
      mesh.updateMatrixWorld()
    }
    return mesh
  })
  const sparks = order(new THREE.InstancedMesh(spindle(), new THREE.MeshBasicMaterial({ toneMapped: false }), BLOWN.sparks), 49.1)
  sparks.name = SPARKS
  sparks.frustumCulled = false
  sparks.visible = false
  const chips = order(new THREE.InstancedMesh(spindle(), new THREE.MeshBasicMaterial({ toneMapped: false }), CHIPS.pool), 49.1)
  chips.name = CHIPPED
  chips.frustumCulled = false
  chips.visible = false
  const tumble = new THREE.Euler()
  object.add(...flashes, sparks, chips)
  const dents = Array.from({ length: BLOWN.max }, (_, i) => {
    const soot = new THREE.Mesh(cracked(i + 140, BLOWN.gouge, false), new THREE.MeshBasicMaterial({ color: new THREE.Color(BLOWN.soot[0], BLOWN.soot[1], BLOWN.soot[2]), side: THREE.DoubleSide, toneMapped: false }))
    const coreMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false, vertexColors: true })
    const core = new THREE.Mesh(cracked(i + 140, 1, true), coreMat)
    core.position.z = BLOWN.proud / 2
    const g = new THREE.Group()
    soot.userData.wound = core.userData.wound = true
    g.add(soot, core)
    g.visible = false
    body.add(g)
    return { g, coreMat, parts: [soot.geometry, core.geometry], whole: Array.from(soot.geometry.index!.array), cut: -1 }
  })
  const corner = new THREE.Vector3()
  const trim = (d: (typeof dents)[number], face: boolean): void => {
    d.g.updateMatrix()
    const xyz = d.parts[0]!.getAttribute('position')
    const kept: number[] = []
    for (let i = 0; i < d.whole.length; i += 3) {
      let y = 0, z = 0
      for (let n = 0; n < 3; n++) { corner.fromBufferAttribute(xyz, d.whole[i + n]!).applyMatrix4(d.g.matrix); y += corner.y / 3; z += corner.z / 3 }
      if (!face || onFace(y, z)) kept.push(d.whole[i]!, d.whole[i + 1]!, d.whole[i + 2]!)
    }
    for (const g of d.parts) g.setIndex(kept)
  }
  const at = new THREE.Matrix4()
  const turn = new THREE.Quaternion()
  const place = new THREE.Vector3()
  const size = new THREE.Vector3()
  const tint = new THREE.Color()

  const pose = (frame: number | null, live: boolean, tall: number, lens: Lens | null = null): void => {
    const on = frame !== null && live
    const f = Math.floor(frame ?? 0)
    const list = on ? dentsAt(f) : []
    dents.forEach((d, i) => {
      const w = list[i]
      d.g.visible = false
      if (!w) return
      const n = Math.hypot(w.dir[0], w.dir[1]) || 1
      const dir = [w.dir[0] / n, w.dir[1] / n, 0]
      let best: { t: number; axis: number; sign: number } | null = null
      let helm = false
      let from: number[] = []
      for (const lift of [0, 1]) {
        for (const box of BLOWN.boxes) {
          const z = lift === 0 ? w.z / K - BLOWN.risen * tall : Math.max(box[4]! + 12, Math.min(box[5]! - 12, w.z / K - BLOWN.risen * tall))
          const o = [w.fwd / K - dir[0]! * BLOWN.far, w.left / K - dir[1]! * BLOWN.far, z]
          const hit = enter(box, o, dir)
          if (hit && (!best || hit.t < best.t)) { best = hit; from = o; helm = box === BODY.helm }
        }
        if (best) break
      }
      if (!best) return
      const p = [from[0]! + dir[0]! * best.t, from[1]! + dir[1]! * best.t, from[2]!]
      p[best.axis] = p[best.axis]! + best.sign * BLOWN.proud
      d.g.position.set(p[0]!, p[1]!, p[2]!)
      d.g.rotation.set(best.axis === 1 ? -best.sign * Math.PI / 2 : 0, best.axis === 0 ? best.sign * Math.PI / 2 : 0, hash01(w.index, 2, 141) * 6.283)
      d.g.scale.setScalar(w.r / K)
      if (d.cut !== w.index) { d.cut = w.index; trim(d, helm && best.axis === 0 && best.sign > 0) }
      const flick = 0.85 + 0.15 * Math.sin(f * 0.9 + w.index * 2.3)
      d.coreMat.color.setRGB(BLOWN.hot[0] * w.heat * flick, BLOWN.hot[1] * w.heat * w.heat * flick, BLOWN.hot[2] * w.heat * w.heat * w.heat * flick)
      d.g.visible = true
    })

    const S = ANSWER.sparks
    const live2 = frame !== null ? blowSparks(f) : []
    flashes.forEach((mesh, i) => {
      const b = live2.filter((s) => s.flash > 0)[i]
      mesh.visible = !!b
      if (b) { mesh.position.set(b.x - 960, 540 - b.y, b.z); mesh.scale.setScalar(b.flash) }
    })
    let n = 0, c = 0
    for (const b of live2) {
      const back = Math.atan2(b.from[1], -b.from[0])
      const tx = b.from[0], ty = -b.from[1]
      const ax = lens ? tx * lens.right[0]! + ty * lens.right[1]! : 0
      const ay = lens ? tx * lens.up[0]! + ty * lens.up[1]! : 0
      const away = lens !== null && b.index < ANSWER.own && b.kind !== 'blast' && b.down < S.cone.down && Math.hypot(ax, ay) > S.cone.least
      const struck = away ? eyeStruckAt(BLOWS[b.index]!, f - b.age + S.late) : null
      const ox = struck ? struck[0] : b.x, oy = struck ? struck[1] : b.y, oz = struck ? struck[2] : b.z
      for (let i = 0; i < b.count && n < BLOWN.sparks; i++) {
        const h = hash01(i, b.index, 151) * 2
        const out = (S.out[0] + (S.out[1] - S.out[0]) * hash01(i, b.index, 152)) * (0.6 + 0.4 * b.force)
        const up = S.up[0] + (S.up[1] - S.up[0]) * hash01(i, b.index, 153)
        let vx = 0, vy = 0, vz = up, lead = 0, nx = 0, ny = 0, nz = 0
        if (away && lens) {
          const th = Math.atan2(ay, ax) + (h - 1) * S.cone.wide
          const c = Math.cos(th), sn = Math.sin(th)
          vx = c * lens.right[0]! + sn * lens.up[0]!
          vy = c * lens.right[1]! + sn * lens.up[1]!
          vz = c * lens.right[2]! + sn * lens.up[2]!
          vx *= out
          vy *= out
          vz = vz * out + up * S.cone.lift
          lead = S.cone.start / out
          const ex = lens.eye[0]! - (ox - 960), ey = lens.eye[1]! - (540 - oy), ez = lens.eye[2]! - oz
          const far = S.cone.near / (Math.hypot(ex, ey, ez) || 1)
          nx = ex * far
          ny = ey * far
          nz = ez * far
        } else {
          const a = back + (h < 1 ? -1 : 1) * (S.aside[0] + (S.aside[1] - S.aside[0]) * (h < 1 ? h : h - 1))
          vx = -Math.cos(a) * out
          vy = -Math.sin(a) * out
        }
        const flown = away ? Math.max(0, b.age - S.late) : b.age
        const t = flown + lead
        const z = oz + nz + vz * t - 0.5 * S.pull * flown * flown
        const k = 1 - b.age / S.life
        const s = z < 0 ? 0 : (S.size[0] + (S.size[1] - S.size[0]) * hash01(i, b.index, 154)) * (0.4 + 0.6 * k) * (away ? S.cone.thin : 1)
        streak(turn, size, s, vx * S.short, vy * S.short, (vz - S.pull * flown) * S.short)
        if (away) { const root = 1 + CHIPS.root[0] * Math.exp(-flown / CHIPS.root[1]); size.x *= root; size.y *= root }
        at.compose(place.set(ox - 960 + nx + vx * t, 540 - oy + ny + vy * t, z), turn, size)
        sparks.setMatrixAt(n, at)
        sparks.setColorAt(n, tint.setRGB(BLOWN.cool[0] + (BLOWN.spark[0] - BLOWN.cool[0]) * k, BLOWN.cool[1] + (BLOWN.spark[1] - BLOWN.cool[1]) * k, BLOWN.cool[2] + (BLOWN.spark[2] - BLOWN.cool[2]) * k))
        n++
      }
      if (!away || !lens || b.count === 0) continue
      const C = CHIPS
      const many = Math.round(C.count[0] + (C.count[1] - C.count[0]) * b.force)
      const ex = lens.eye[0]! - (ox - 960), ey = lens.eye[1]! - (540 - oy), ez = lens.eye[2]! - oz
      const far = S.cone.near / (Math.hypot(ex, ey, ez) || 1)
      const flown = Math.max(0, b.age - S.late)
      for (let i = 0; i < many && c < C.pool; i++) {
        const out = (C.out[0] + (C.out[1] - C.out[0]) * hash01(i, b.index, 182)) * (0.6 + 0.4 * b.force)
        const th = Math.atan2(ay, ax) + (hash01(i, b.index, 181) * 2 - 1) * S.cone.wide
        const co = Math.cos(th), sn = Math.sin(th)
        const vx = (co * lens.right[0]! + sn * lens.up[0]!) * out, vy = (co * lens.right[1]! + sn * lens.up[1]!) * out
        const vz = (co * lens.right[2]! + sn * lens.up[2]!) * out + (C.up[0] + (C.up[1] - C.up[0]) * hash01(i, b.index, 183)) * S.cone.lift
        const t = flown + S.cone.start / out
        const z = oz + ez * far + vz * t - 0.5 * C.pull * flown * flown
        const k = 1 - b.age / S.life
        const s = z < 0 ? 0 : (C.size[0] + (C.size[1] - C.size[0]) * hash01(i, b.index, 184)) * (0.5 + 0.5 * k)
        const spin = C.spin[0] + (C.spin[1] - C.spin[0]) * hash01(i, b.index, 185)
        turn.setFromEuler(tumble.set(flown * spin + 6.283 * hash01(i, b.index, 186), flown * spin * 0.7, 0))
        at.compose(place.set(ox - 960 + ex * far + vx * t, 540 - oy + ey * far + vy * t, z), turn, size.set(s, s * 0.7, s * 1.1))
        chips.setMatrixAt(c, at)
        chips.setColorAt(c, tint.setRGB(C.cool[0] + (C.white[0] - C.cool[0]) * k, C.cool[1] + (C.white[1] - C.cool[1]) * k, C.cool[2] + (C.white[2] - C.cool[2]) * k))
        c++
      }
    }
    chips.count = c
    chips.visible = c > 0
    if (c > 0) { chips.instanceMatrix.needsUpdate = true; if (chips.instanceColor) chips.instanceColor.needsUpdate = true }
    sparks.count = n
    sparks.visible = n > 0
    if (n > 0) { sparks.instanceMatrix.needsUpdate = true; if (sparks.instanceColor) sparks.instanceColor.needsUpdate = true }
  }
  return { pose }
}
