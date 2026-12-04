import * as THREE from 'three'
import { hash01 } from '../../core/random'
import { ANSWER, blowSparks, dentsAt, type BlowSpark } from '../film/blows-answer'
import { ANSWER_FX, answerSparks, type AnswerSpark } from '../film/answers'
import { BLOWS } from '../../cursor/film/blows'
import { BODY, eyeStruckAt } from '../film/top'
import { CUE } from '../film/cues'
import { STREAK, cracked, order, soft, spindle, star, streak } from './draw'
import { ARMOUR } from './armour'
import { K } from './pose'

export const BLOWN = {
  max: 64, sparks: 240, risen: BODY.risen, proud: 1, gouge: 2.6, far: 2000, seen: 40, behind: 30,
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
export interface Lens { eye: readonly number[]; right: readonly number[]; up: readonly number[]; px?: number }
export function makeBlows(object: THREE.Group, body: THREE.Object3D): { pose(frame: number | null, live: boolean, tall: number, lens?: Lens | null): void } {
  const dot = soft()
  const puffs = star()
  const flashMat = new THREE.MeshBasicMaterial({ map: dot, color: new THREE.Color(BLOWN.flash[0], BLOWN.flash[1], BLOWN.flash[2]), transparent: true, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
  const flashAt = new THREE.Vector3(), eyeAt = new THREE.Vector3()
  const struck = Array.from({ length: 4 }, () => ({ at: new THREE.Vector3(), back: 0 }))
  const flashes = Array.from({ length: 4 }, (_, slot) => {
    const mesh = order(new THREE.Mesh(puffs, flashMat), 49.2)
    mesh.visible = false
    mesh.frustumCulled = false
    mesh.onBeforeRender = (_renderer, _scene, camera) => {
      const cam = camera as THREE.PerspectiveCamera
      if (!cam.isPerspectiveCamera) return
      const hit = struck[slot]!
      if (hit.back > 0) {
        const span = eyeAt.setFromMatrixColumn(mesh.parent!.matrixWorld, 0).length()
        flashAt.copy(hit.at).applyMatrix4(mesh.parent!.matrixWorld)
        flashAt.addScaledVector(eyeAt.setFromMatrixPosition(cam.matrixWorld).sub(flashAt).normalize(), -hit.back * span)
        mesh.position.copy(mesh.parent!.worldToLocal(flashAt))
        mesh.updateMatrixWorld()
      }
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
  const dartOf = (): THREE.BufferGeometry => new THREE.ConeGeometry(1, 2, 6).rotateX(Math.PI / 2)
  const darts = order(new THREE.InstancedMesh(dartOf(), new THREE.MeshBasicMaterial({ toneMapped: false }), ANSWER_FX.fly.keep.length * ANSWER_FX.same * 4), 49.1)
  const beads = order(new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), ANSWER_FX.fly.keep.length * ANSWER_FX.same * 4), 49.15)
  for (const mesh of [darts, beads]) { mesh.frustumCulled = false; mesh.visible = false }
  const white = new THREE.Color()
  const chips = order(new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(ANSWER_FX.chip.dark[0], ANSWER_FX.chip.dark[1], ANSWER_FX.chip.dark[2]), toneMapped: false }), ANSWER_FX.chip.max), 49)
  const edges = order(new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(ANSWER_FX.chip.lit[0], ANSWER_FX.chip.lit[1], ANSWER_FX.chip.lit[2]), toneMapped: false }), ANSWER_FX.chip.max), 49.05)
  const scuffs = order(new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(ANSWER_FX.chip.scuff.pale[0], ANSWER_FX.chip.scuff.pale[1], ANSWER_FX.chip.scuff.pale[2]), toneMapped: false }), ANSWER_FX.chip.max), 48.9)
  for (const mesh of [chips, edges, scuffs]) { mesh.frustumCulled = false; mesh.visible = false; mesh.material.depthTest = true }
  const flat = new THREE.Quaternion(), spinAxis = new THREE.Vector3(), rim = new THREE.Vector3()
  object.add(...flashes, sparks, darts, beads, chips, edges, scuffs)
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
    const fought = on && f < CUE.FALL
    const live2: (BlowSpark | AnswerSpark)[] = frame !== null ? blowSparks(f) : []
    if (fought) for (const q of answerSparks(f)) live2.push(q)
    const lit = live2.filter((s) => s.flash > 0)
    flashMat.depthTest = lens !== null || lit.some((s) => s.index >= ANSWER_FX.own)
    flashes.forEach((mesh, i) => {
      const b = lit[i]
      mesh.visible = !!b
      if (!b) return
      struck[i]!.at.set(b.x - 960, 540 - b.y, b.z)
      struck[i]!.back = b.index >= ANSWER_FX.own ? BLOWN.behind : 0
      mesh.position.copy(struck[i]!.at)
      mesh.scale.setScalar(b.flash)
    })
    if ((globalThis as any).__sw?.noflash) flashes.forEach((mesh) => { mesh.visible = false })
    let n = 0, nd = 0, nb = 0
    for (const b of live2) {
      const back = Math.atan2(b.from[1], -b.from[0])
      const tx = b.from[0], ty = -b.from[1]
      const ax = lens ? tx * lens.right[0]! + ty * lens.right[1]! : 0
      const ay = lens ? tx * lens.up[0]! + ty * lens.up[1]! : 0
      const away = lens !== null && b.index < ANSWER.own && b.kind !== 'blast' && b.down < S.cone.down && Math.hypot(ax, ay) > S.cone.least
      const struck = away ? eyeStruckAt(BLOWS[b.index]!, f - b.age + S.late) : null
      const ox = struck ? struck[0] : b.x, oy = struck ? struck[1] : b.y, oz = struck ? struck[2] : b.z
      const own = b.index >= ANSWER_FX.own, chip = 'chip' in b && b.chip === true, life = own ? ANSWER_FX.life : S.life, thrown = own && lens !== null, Y = ANSWER_FX.fly, pull = own ? Y.pull : S.pull
      if (chip) continue
      for (let i = 0; i < b.count && n < BLOWN.sparks; i++) {
        const h = hash01(i, b.index, 151) * 2
        const out = (S.out[0] + (S.out[1] - S.out[0]) * hash01(i, b.index, 152)) * (0.6 + 0.4 * b.force) * (own ? Y.fast : 1)
        const up = S.up[0] + (S.up[1] - S.up[0]) * hash01(i, b.index, 153)
        let vx = 0, vy = 0, vz = up, lead = 0, nx = 0, ny = 0, nz = 0
        if (thrown && lens) {
          const cell = (i * Y.mix[0] + 3) % b.count, rank = (Y.keep as readonly number[]).indexOf(cell), hops = rank >= 0 && rank < Y.hops
          if (b.age > 0 && rank < 0) continue
          const kind = (((i * Y.mix[1] + 3) % b.count) + hash01(i, b.index, 157)) / b.count, long = kind >= Y.kinds[1], g = Y.drop
          const off = -Y.fan[1] + ((Y.fan[0] + Y.fan[1]) * (cell + hash01(i, b.index, 151))) / b.count, th = -Math.PI / 2 - (ax >= 0 ? 1 : -1) * off, c = Math.cos(th), sn = Math.sin(th)
          const ex = lens.eye[0]! - (ox - 960), ey = lens.eye[1]! - (540 - oy), ez = lens.eye[2]! - oz, far = Math.hypot(ex, ey, ez) || 1
          const near = Y.near[0] + (Y.near[1] - Y.near[0]) * hash01(i, b.index, 153), wide = Math.sqrt(1 - near * near)
          const ux = wide * (c * lens.right[0]! + sn * lens.up[0]!) + (near * ex) / far, uy = wide * (c * lens.right[1]! + sn * lens.up[1]!) + (near * ey) / far, uz = wide * (c * lens.right[2]! + sn * lens.up[2]!) + (near * ez) / far
          const due = Y.hopAt[0] + (Y.hopAt[1] - Y.hopAt[0]) * hash01(i, b.index, 158)
          const fast = hops && uz < -Y.steep ? (0.5 * g * due * due - oz) / (uz * due) : Y.speed[0] + (Y.speed[1] - Y.speed[0]) * hash01(i, b.index, 152)
          let wx = fast * ux, wy = fast * uy
          const v0 = fast * uz, lands = (v0 + Math.sqrt(v0 * v0 + 2 * g * oz)) / g, ember = hops && b.age > lands
          let px = ox - 960 + wx * Math.min(b.age, lands), py = 540 - oy + wy * Math.min(b.age, lands), pz = oz + v0 * b.age - 0.5 * g * b.age * b.age, wz = v0 - g * b.age
          if (ember) { const t2 = b.age - lands, up2 = -(v0 - g * lands) * Y.spring; wx *= Y.drag; wy *= Y.drag; px += wx * t2; py += wy * t2; pz = up2 * t2 - 0.5 * g * t2 * t2; wz = up2 - g * t2 }
          if (pz < 0 || b.age > (hops ? Y.last : Y.brief)) continue
          const per = (lens.px ?? Y.px) / (Math.hypot(lens.eye[0]! - px, lens.eye[1]! - py, lens.eye[2]! - pz) || 1), cap = Y.long[Math.min(b.age, Y.long.length - 1)]! / per / 2
          const k = Math.max(0, 1 - b.age / life), tail = Y.tail[kind < Y.kinds[0] ? 0 : long ? 2 : 1]! / STREAK.frames
          tint.setRGB(BLOWN.cool[0] + (BLOWN.spark[0] - BLOWN.cool[0]) * k, BLOWN.cool[1] + (BLOWN.spark[1] - BLOWN.cool[1]) * k, BLOWN.cool[2] + (BLOWN.spark[2] - BLOWN.cool[2]) * k)
          if (b.age === 0) {
            streak(turn, size, (S.size[0] + (S.size[1] - S.size[0]) * hash01(i, b.index, 154)) * (0.4 + 0.6 * k), wx * tail, wy * tail, wz * tail)
            size.x *= Y.thick; size.y *= Y.thick; size.z = Math.min(size.z, cap)
            sparks.setMatrixAt(n, at.compose(place.set(px, py, pz), turn, size))
            sparks.setColorAt(n, tint)
            n++
            continue
          }
          const v = Math.hypot(wx, wy, wz) || 1, half = Math.min(v * tail * STREAK.frames * 0.5, cap), wideAt = Y.body / per / 2
          streak(turn, size, 1, wx, wy, wz)
          if (!ember && nd < Y.keep.length * ANSWER_FX.same * 4) {
            darts.setMatrixAt(nd, at.compose(place.set(px - (wx / v) * half, py - (wy / v) * half, pz - (wz / v) * half), turn, size.set(wideAt, wideAt, half)))
            darts.setColorAt(nd, tint)
            nd++
          }
          if ((ember || hops || hash01(i, b.index, 156) < Y.heads) && nb < Y.keep.length * ANSWER_FX.same * 4) {
            const r = (ember ? Y.ember : Y.head[0] + (Y.head[1] - Y.head[0]) * hash01(i, b.index, 159)) / per / 2
            beads.setMatrixAt(nb, at.compose(place.set(px, py, pz), turn, size.set(r, r, r)))
            beads.setColorAt(nb, ember ? tint : white.setRGB(Y.white[0], Y.white[1], Y.white[2]))
            nb++
          }
          continue
        } else if (away && lens) {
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
        const z = oz + nz + vz * t - 0.5 * pull * flown * flown
        const k = Math.max(0, 1 - b.age / life)
        const s = z < 0 ? 0 : (S.size[0] + (S.size[1] - S.size[0]) * hash01(i, b.index, 154)) * (0.4 + 0.6 * k) * (away ? S.cone.thin : 1) * (own && hash01(i, b.index, 155) < b.age / (life + 1) ? 0 : 1), short = S.short
        streak(turn, size, s, vx * short, vy * short, (vz - pull * flown) * short)
        at.compose(place.set(ox - 960 + nx + vx * t, 540 - oy + ny + vy * t, z), turn, size)
        sparks.setMatrixAt(n, at)
        sparks.setColorAt(n, tint.setRGB(BLOWN.cool[0] + (BLOWN.spark[0] - BLOWN.cool[0]) * k, BLOWN.cool[1] + (BLOWN.spark[1] - BLOWN.cool[1]) * k, BLOWN.cool[2] + (BLOWN.spark[2] - BLOWN.cool[2]) * k))
        n++
      }
    }
    sparks.count = n
    sparks.visible = n > 0
    for (const [mesh, count] of [[darts, nd], [beads, nb]] as const) { mesh.count = count; mesh.visible = count > 0; if (count > 0) { mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true } }
    let m = 0
    const C = ANSWER_FX.chip
    for (const b of live2) {
      if (!('chip' in b) || b.chip !== true) continue
      const tx = b.from[0], ty = -b.from[1]
      let ex = lens ? lens.eye[0]! - (b.x - 960) : -ty, ey = lens ? lens.eye[1]! - (540 - b.y) : tx
      const far = Math.hypot(ex, ey) || 1
      ex /= far; ey /= far
      for (let i = 0; i < b.count && m < C.max; i++) {
        const long = C.long[0] + (C.long[1] - C.long[0]) * hash01(i, b.index, 161), rest = (long * C.thick) / 2
        const fast = C.side[0] + (C.side[1] - C.side[0]) * hash01(i, b.index, 162), lean = C.lean[0] + (C.lean[1] - C.lean[0]) * hash01(i, b.index, 163)
        const ux = -tx * Math.cos(lean) + ex * Math.sin(lean), uy = -ty * Math.cos(lean) + ey * Math.sin(lean), vz = C.up[0] + (C.up[1] - C.up[0]) * hash01(i, b.index, 164)
        const lands = (vz + Math.sqrt(vz * vz + 2 * C.pull * Math.max(0, b.z - rest))) / C.pull, t = Math.min(b.age, lands), lain = Math.max(0, Math.min(1, (t - (lands - 2)) / 2))
        const far2 = fast * t + (b.age > lands ? C.skid * (1 - Math.exp(-(b.age - lands) / C.slow)) : 0)
        const k = Math.max(0, Math.min(1, (C.life - b.age) / C.lie))
        spinAxis.set(hash01(i, b.index, 165) - 0.5, hash01(i, b.index, 166) - 0.5, hash01(i, b.index, 167) - 0.5).normalize()
        turn.setFromAxisAngle(spinAxis, (C.spin[0] + (C.spin[1] - C.spin[0]) * hash01(i, b.index, 168)) * t + hash01(i, b.index, 169) * 6.283)
        flat.setFromAxisAngle(spinAxis.set(0, 0, 1), hash01(i, b.index, 170) * 6.283)
        turn.slerp(flat, lain)
        const sx = b.x - 960 + ex * C.out, sy = 540 - b.y + ey * C.out
        place.set(sx + ux * far2, sy + uy * far2, Math.max(rest, b.z + vz * t - 0.5 * C.pull * t * t))
        chips.setMatrixAt(m, at.compose(place, turn, size.set(long * k, long * C.wide * k, long * C.thick * k)))
        rim.set(0, (long * C.wide * k) / 2, (long * C.thick * k) / 2).applyQuaternion(turn)
        edges.setMatrixAt(m, at.compose(place.add(rim), turn, size.set(long * k, C.edge * k * (1 - lain * (1 - C.dim)), C.edge * k * (1 - lain * (1 - C.dim)))))
        const run = b.age > lands ? far2 - fast * lands + C.scuff.lead : 0, mid = fast * lands - C.scuff.lead + run / 2
        scuffs.setMatrixAt(m, at.compose(place.set(sx + ux * mid, sy + uy * mid, C.scuff.z), flat.setFromAxisAngle(spinAxis.set(0, 0, 1), Math.atan2(uy, ux)), size.set(run * k, C.scuff.wide * k * (run > 0 ? 1 : 0), 1)))
        m++
      }
    }
    for (const mesh of [chips, edges, scuffs]) { mesh.count = m; mesh.visible = m > 0; if (m > 0) mesh.instanceMatrix.needsUpdate = true }
    if (n > 0) { sparks.instanceMatrix.needsUpdate = true; if (sparks.instanceColor) sparks.instanceColor.needsUpdate = true }
  }
  return { pose }
}
