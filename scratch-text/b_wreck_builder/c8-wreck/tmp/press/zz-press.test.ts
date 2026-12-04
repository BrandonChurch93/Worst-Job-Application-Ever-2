import * as THREE from 'three'
import { writeFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { KEEP } from '../src/arena/clear'
import { ARENA, PAGE } from '../src/arena/layout'
import { roomDay } from '../src/arena/roomlight'
import { makeFilmWounds } from '../src/arena/wounds'
import { beamEnd, furrowPuffs } from '../src/arena/wounds/furrow'
import { DUST_OUT, now, puffStuff } from '../src/arena/wounds/stuff'
import { CUE, SCENE, setFilmFrame } from '../src/boss/film/cues'
import { finishShot, marksOf } from '../src/boss/finish/camera'
import { SIZE } from '../src/boss/look1/pose'
import { makeLayout } from '../src/pages/step4/layout'

vi.mock('../src/arena/wreck', async (real) => ({ ...(await real<typeof import('../src/arena/wreck')>()), setOldStands: vi.fn() }))

// Where the finish's lens stands at a film frame (page px, and px over the floor), as the finish's own camera gives it for the film; from above where it gives none.
function eyeAt(f: number): { x: number; y: number; z: number; lens: boolean } {
  const shot = f >= CUE.ARMS && f <= CUE.PRESS ? finishShot((f - CUE.ARMS) / SCENE.fps, marksOf(true, 0, -1, (CUE.FIRE - CUE.ARMS) / SCENE.fps)) : null
  return shot ? { x: shot.pose.eye[0] + PAGE.w / 2, y: PAGE.h / 2 - shot.pose.eye[1], z: shot.pose.eye[2], lens: true } : { x: PAGE.w / 2, y: PAGE.h / 2, z: 1440, lens: false }
}

type P = [number, number]
const cross = (o: P, a: P, b: P): number => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
// The outline of a set of points, counter-clockwise.
function hull(pts: P[]): P[] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), lo: P[] = [], up: P[] = []
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2]!, lo[lo.length - 1]!, q) <= 0) lo.pop(); lo.push(q) }
  for (const q of [...p].reverse()) { while (up.length >= 2 && cross(up[up.length - 2]!, up[up.length - 1]!, q) <= 0) up.pop(); up.push(q) }
  return [...lo.slice(0, -1), ...up.slice(0, -1)]
}
const inside = (h: P[], q: P): boolean => { if (h.length < 3) return false; let plus = 0, minus = 0; h.forEach((a, i) => { const c = cross(a, h[(i + 1) % h.length]!, q); if (c > 0) plus++; else if (c < 0) minus++ }); return plus === 0 || minus === 0 }
const ptSeg = (q: P, a: P, b: P): number => { const vx = b[0] - a[0], vy = b[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * vx + (q[1] - a[1]) * vy) / Math.max(1e-9, vx * vx + vy * vy))); return Math.hypot(q[0] - a[0] - vx * t, q[1] - a[1] - vy * t) }
const segSeg = (a: P, b: P, c: P, d: P): number => (cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0 ? 0 : Math.min(ptSeg(a, c, d), ptSeg(b, c, d), ptSeg(c, a, b), ptSeg(d, a, b)))
// How far two outlines lie apart, px; 0 where they touch or one lies in the other.
function apart(h: P[], r: P[]): number {
  if (r.some((q) => inside(h, q)) || h.some((q) => inside(r, q))) return 0
  let least = Infinity
  for (let i = 0; i < h.length; i++) for (let j = 0; j < r.length; j++) least = Math.min(least, segSeg(h[i]!, h[(i + 1) % h.length]!, r[j]!, r[(j + 1) % r.length]!))
  return least
}
const rect = (x0: number, y0: number, x1: number, y1: number): P[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
const offRect = (r: P[], x: number, y: number): number => Math.hypot(Math.max(r[0]![0] - x, 0, x - r[2]![0]), Math.max(r[0]![1] - y, 0, y - r[2]![1]))

const LENGTHS = import.meta.glob<{ filmLengthsOn: () => Promise<void> }>('./lib/film-lengths.ts')
const ON = process.env.WRECK_LENGTHS === 'on'
// SCRATCH, not for a commit: what the press throws of the wreck, counted on what is drawn (as tests/c8-wounds-letters.test.ts counts), frames 10378 to the scene's end.
describe('what the press throws of the wreck', () => {
  it('counts it', async () => {
    let press = CUE.PRESS
    let mk = makeFilmWounds, setF = setFilmFrame, cue = CUE, scene = SCENE, said = makeLayout().defeated, keep = KEEP, size = SIZE
    if (ON) {
      await (await Object.values(LENGTHS)[0]!()).filmLengthsOn()
      mk = (await import('../src/arena/wounds')).makeFilmWounds; const c = await import('../src/boss/film/cues'); setF = c.setFilmFrame; cue = c.CUE; scene = c.SCENE
      said = (await import('../src/pages/step4/layout')).makeLayout().defeated; keep = (await import('../src/arena/clear')).KEEP; size = (await import('../src/boss/look1/pose')).SIZE
    }
    const words = rect(said.x, said.y, said.x + said.w, said.y + said.h * 1.33)
    const button = rect(keep.button.x - size.button.w / 2, keep.button.y - size.button.h / 2, keep.button.x + size.button.w / 2, keep.button.y + size.button.h / 2)
    const fake = new THREE.MeshPhysicalMaterial()
    const w = mk(7, { standing: fake, fallen: fake, broken: fake } as never)
    const m = new THREE.Matrix4(), mi = new THREE.Matrix4(), up = new THREE.Matrix4(), v = new THREE.Vector3()
    const chain = (o: THREE.Object3D): THREE.Matrix4 => { up.identity(); for (let p: THREE.Object3D | null = o; p && p !== w.object; p = p.parent) { if (p.matrixAutoUpdate) p.updateMatrix(); up.premultiply(p.matrix) } return up }
    const shown = (o: THREE.Object3D): boolean => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false; return true }
    const eye = { x: PAGE.w / 2, y: PAGE.h / 2, z: 1440 }
    interface One { key: string; x: number; y: number; z: number; long: number; dW: number; dB: number }
    const frame = (f: number, boxes: boolean): One[] => {
      setF(f); w.pose({} as never, 1)
      const out: One[] = []
      const one = (key: string, pos: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, box: boolean): void => {
        const e = m.elements, a: P[] = []
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
        for (let k = 0; k < pos.count; k++) {
          v.set(pos.getX(k) * (box ? 1.56 : 1), pos.getY(k) * (box ? 1.28 : 1), pos.getZ(k)).applyMatrix4(m)
          const z = Math.max(0, v.z), px = v.x + PAGE.w / 2, py = PAGE.h / 2 - v.y, s = eye.z / Math.max(1, eye.z - z)
          const qx = eye.x + (px - eye.x) * s, qy = eye.y + (py - eye.y) * s
          if (boxes) a.push([qx, qy])
          x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy)
        }
        let dW = Infinity, dB = Infinity
        if (boxes) { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.hypot(x1 - x0, y1 - y0); if (offRect(words, cx, cy) < r + 40 || offRect(button, cx, cy) < r + 40) { const h = hull(a); dW = apart(h, words); dB = apart(h, button) } }
        out.push({ key, x: e[12]!, y: e[13]!, z: e[14]!, long: Math.hypot(x1 - x0, y1 - y0), dW, dB })
      }
      let n = 0
      w.object.traverse((o) => {
        const mesh = o as THREE.Mesh, im = o as THREE.InstancedMesh
        n++
        if (!mesh.isMesh || (!im.isInstancedMesh && mesh.userData.order !== undefined) || !shown(mesh)) return
        const pos = mesh.geometry.getAttribute('position')
        if (!im.isInstancedMesh) { m.copy(chain(mesh)); one(`w${n}`, pos, false); return }
        const box = mesh.geometry.getAttribute('aShape') !== undefined
        const base = chain(mesh).clone()
        for (let i = 0; i < im.count; i++) {
          im.getMatrixAt(i, mi)
          if (Math.abs(mi.elements[0]!) + Math.abs(mi.elements[1]!) + Math.abs(mi.elements[2]!) < 1e-6) continue
          m.multiplyMatrices(base, mi)
          one(`i${n}.${i}`, pos, box)
        }
      })
      return out
    }
    try {
      const rest = new Map(frame(press, false).map((o) => [o.key, o]))
      const end = press + 66
      let mostN = 0, mostLong = 0, onW = 0, onB = 0, nearW = 0, nearB = 0, firstMove = -1
      const dump: Record<string, number[][]> = {}
      for (let f = press + 1; f <= end; f++) {
        const now = frame(f, true)
        const flying = now.filter((o) => { const r = rest.get(o.key); return !r || Math.hypot(o.x - r.x, o.y - r.y, o.z - r.z) > 2 })
        if (flying.length && firstMove < 0) firstMove = f
        const long = flying.reduce((q, o) => Math.max(q, o.long), 0)
        mostN = Math.max(mostN, flying.length); mostLong = Math.max(mostLong, long)
        onW += now.filter((o) => o.dW <= 0).length; onB += now.filter((o) => o.dB <= 0).length; nearW += now.filter((o) => o.dW < 10).length; nearB += now.filter((o) => o.dB < 10).length
        if (flying.length && (f - press) % 4 === 2) console.log(`  moved on ${f}: ${flying.length}, longest ${long.toFixed(0)} px, highest ${flying.reduce((q, o) => Math.max(q, o.z), 0).toFixed(0)} px over the floor`)
        if (f === press + 41 || f === end) dump[String(f - press)] = now.map((o) => [o.x, o.y, o.z, o.long].map((q) => Math.round(q * 10) / 10))
      }
      dump['0'] = [...rest.values()].map((o) => [o.x, o.y, o.z, o.long].map((q) => Math.round(q * 10) / 10))
      writeFileSync(process.env.WRECK_OUT!, JSON.stringify(dump))
      console.log(`PRESS ${ON ? 'lengths ON' : 'lengths OFF'}: press on file frame ${press}, counted to ${end} (scene last ${scene.last}); pieces drawn on the press ${rest.size}; first frame a piece is moved ${firstMove}; most moved on a frame ${mostN}; longest moved ${mostLong.toFixed(0)} px; any piece, summed over the frames: touching the words' box ${onW} (within 10 px ${nearW}), the button's box ${onB} (within 10 px ${nearB})`)
      expect(rest.size).toBeGreaterThan(100)
    } finally { setF(null); w.dispose() }
  }, 600000)
})
