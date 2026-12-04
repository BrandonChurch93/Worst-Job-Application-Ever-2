import * as THREE from 'three'
import { hash01 } from '../../core/random'
import { PRESS_FILM, pressContact } from '../film/press'
import { soft } from './draw'
import { pillOutline } from './kit'
import { BTN } from './numbers'

export const GRIT = 'press-grit'
const mix = (r: readonly number[], k: number): number => r[0]! + (r[1]! - r[0]!) * k

export function makeGrit(button: THREE.Object3D, rim: THREE.Object3D): { pose(frame: number | null, held: number, wide: number): void } {
  const G = PRESS_FILM.grit, R = PRESS_FILM.ring
  const line = pillOutline(BTN.w + 38, BTN.h + 38, BTN.r + 17, 12)
  const n = line.length
  const out = line.map((_, i) => { const a = line[(i + n - 1) % n]!, b = line[(i + 1) % n]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] as const })
  const root = new THREE.Group()
  root.name = GRIT
  root.visible = false
  const grains = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1), new THREE.MeshBasicMaterial({ toneMapped: false }), G.count)
  grains.frustumCulled = false
  const tone = new THREE.Color()
  for (let i = 0; i < G.count; i++) { const k = hash01(i, 3, 910); grains.setColorAt(i, tone.setRGB(mix([G.dark[0], G.pale[0]], k), mix([G.dark[1], G.pale[1]], k), mix([G.dark[2], G.pale[2]], k))) }
  const band = new THREE.BufferGeometry()
  const xyz = new Float32Array(R.puffs * 4 * 3), rgba = new Float32Array(R.puffs * 4 * 4), uv = new Float32Array(R.puffs * 4 * 2), index: number[] = []
  for (let i = 0; i < R.puffs; i++) {
    for (let c = 0; c < 4; c++) { const o = (i * 4 + c) * 4; rgba[o] = R.tone[0]; rgba[o + 1] = R.tone[1]; rgba[o + 2] = R.tone[2]; rgba[o + 3] = 0; uv[(i * 4 + c) * 2] = c % 2; uv[(i * 4 + c) * 2 + 1] = c < 2 ? 0 : 1 }
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2)
  }
  band.setAttribute('position', new THREE.BufferAttribute(xyz, 3))
  band.setAttribute('color', new THREE.BufferAttribute(rgba, 4))
  band.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  band.setIndex(index)
  const ring = new THREE.Mesh(band, new THREE.MeshBasicMaterial({ map: soft(), vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }))
  ring.frustumCulled = false
  root.add(ring, grains)
  button.add(root)
  const floor = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pillOutline(BTN.w + 8, BTN.h + 8, BTN.r + 4).map(([x, y]) => new THREE.Vector2(x, y)))), new THREE.MeshBasicMaterial({ color: PRESS_FILM.socket.tone, toneMapped: false }))
  floor.name = 'press-socket'
  floor.position.z = PRESS_FILM.socket.high
  floor.visible = false
  rim.add(floor)
  const at = new THREE.Matrix4(), turn = new THREE.Quaternion(), spin = new THREE.Euler(), place = new THREE.Vector3(), size = new THREE.Vector3()

  const pose = (frame: number | null, held: number, wide: number): void => {
    floor.visible = frame !== null && PRESS_FILM.on && !(globalThis as any).__sw?.noSocket
    floor.position.z = (globalThis as any).__sw?.socketHigh ?? PRESS_FILM.socket.high
    const age = frame === null || !PRESS_FILM.on || (globalThis as any).__sw?.noGrit ? -1 : frame - pressContact()
    root.visible = age > 0 && age < Math.max(R.life, G.life[1] + G.late)
    if (!root.visible) return
    root.position.z = held
    root.scale.set(wide, wide, 1)
    for (let i = 0; i < R.puffs; i++) {
      const k = Math.floor(((i + hash01(i, 1, 911) * 0.8) / R.puffs) * n) % n, p = line[k]!, d = out[k]!
      const u = Math.max(0, Math.min(1, (age - hash01(i, 2, 911) * R.late) / (R.life * (0.75 + 0.25 * hash01(i, 3, 911))))), e = 1 - (1 - u) * (1 - u)
      const r = mix(R.size, hash01(i, 4, 911)) * (1 + R.grow * e), far = r * R.clear + mix(R.out, hash01(i, 5, 911)) * e, cx = p[0] + d[0] * far, cy = p[1] + d[1] * far
      const alpha = u <= 0 || u >= 1 ? 0 : R.alpha * (0.6 + 0.4 * hash01(i, 6, 911)) * Math.min(1, u * 5) * Math.pow(1 - u, 1.3)
      for (let c = 0; c < 4; c++) {
        const o = (i * 4 + c) * 3
        xyz[o] = cx + (c % 2 ? r : -r); xyz[o + 1] = cy + (c < 2 ? -r : r); xyz[o + 2] = R.high + R.rise * e - held
        rgba[(i * 4 + c) * 4 + 3] = alpha
      }
    }
    band.getAttribute('position').needsUpdate = true
    band.getAttribute('color').needsUpdate = true
    for (let i = 0; i < G.count; i++) {
      const k = Math.floor(hash01(i, 1, 912) * n) % n, p = line[k]!, d = out[k]!, lean = (hash01(i, 2, 913) - 0.5) * 1.1
      const dx = d[0] * Math.cos(lean) - d[1] * Math.sin(lean), dy = d[0] * Math.sin(lean) + d[1] * Math.cos(lean)
      const t = (age - hash01(i, 4, 914) * G.late) / mix(G.life, hash01(i, 6, 915))
      if (t <= 0 || t >= 1) { at.makeScale(0, 0, 0); grains.setMatrixAt(i, at); continue }
      const go = mix(G.out, hash01(i, 7, 916)) * (1 - (1 - t) * (1 - t)), s = mix(G.size, hash01(i, 8, 917)) * (t < 0.7 ? 1 : (1 - t) / 0.3)
      place.set(p[0] + dx * go, p[1] + dy * go, 1 + mix(G.up, hash01(i, 9, 918)) * 4 * t * (1 - t))
      at.compose(place, turn.setFromEuler(spin.set(t * 5 + i, t * 3 + i * 2, i)), size.setScalar(s))
      grains.setMatrixAt(i, at)
    }
    grains.instanceMatrix.needsUpdate = true
  }
  return { pose }
}
