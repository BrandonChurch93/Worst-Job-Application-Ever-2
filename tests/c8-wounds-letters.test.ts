// (The Builder, 3:30 AM MT: no piece on a letter or within 10 px of a letter of Click to submit or of Submit on any frame from the return of the day to the end of the scene, counted on every frame.)
// Counted here on what is drawn, not on the lists: the wounds are built and posed at every one of those frames, and every piece that is drawn (plate, wedge, stone, thrown plate, glass, splinter,
// stump and fallen pillar) is laid on the floor as the film's eye sees it from above and as the picture's own lean shows it, and measured against the two boxes the letters stand in.
// The boxes are the stricter side of the rule: the whole box of the words (the layout's, with the tails of its letters) and the whole outline of the button the word Submit lies in.
import * as THREE from 'three'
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

describe('the wreck and the letters after the blast', () => {
  it('keeps every piece that is drawn 10 px or more from the words Click to submit and from the Submit button, on every frame from the return of the day to the end of the scene', () => {
    const NEAR = 10
    const said = makeLayout().defeated
    const words = rect(said.x, said.y, said.x + said.w, said.y + said.h * 1.33)
    const button = rect(KEEP.button.x - SIZE.button.w / 2, KEEP.button.y - SIZE.button.h / 2, KEEP.button.x + SIZE.button.w / 2, KEEP.button.y + SIZE.button.h / 2)
    // The return of the day: the first frame after the fire the sky helper's day is over nothing.
    let first = CUE.FIRE
    while (first < SCENE.last && roomDay(first) <= 0) first++
    expect(first).toBeGreaterThan(CUE.GONE)
    expect(first).toBeLessThanOrEqual(CUE.WALK)
    const fake = new THREE.MeshPhysicalMaterial()
    const w = makeFilmWounds(7, { standing: fake, fallen: fake, broken: fake } as never)
    const m = new THREE.Matrix4(), mi = new THREE.Matrix4(), up = new THREE.Matrix4(), v = new THREE.Vector3()
    // An object's place on its slab's ground: its own matrices up to the wounds' root (the root's is the picture's lean, laid on below).
    const chain = (o: THREE.Object3D): THREE.Matrix4 => { up.identity(); for (let p: THREE.Object3D | null = o; p && p !== w.object; p = p.parent) { if (p.matrixAutoUpdate) p.updateMatrix(); up.premultiply(p.matrix) } return up }
    const shown = (o: THREE.Object3D): boolean => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false; return true }
    let frames = 0, least = Infinity, most = 0, fewest = Infinity, onWords = 0, onButton = 0
    const kinds = new Set<string>()
    try {
      for (let f = first; f <= SCENE.last; f++) {
        setFilmFrame(f)
        w.pose({} as never, 1)
        const eye = eyeAt(f)
        let drawn = 0
        const one = (pos: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, box: boolean): void => {
          // (quickly past what lies far off: its middle against both boxes, with twice its largest side to spare)
          const e = m.elements, reach = 2 * Math.max(Math.hypot(e[0]!, e[1]!, e[2]!), Math.hypot(e[4]!, e[5]!, e[6]!), Math.hypot(e[8]!, e[9]!, e[10]!)) * (pos.count > 60 ? 200 : 1) + 2 * Math.abs(e[14]!) + 60
          const cx = e[12]! + PAGE.w / 2, cy = PAGE.h / 2 - e[13]!
          drawn++
          if (pos.count <= 60 && offRect(words, cx, cy) > reach && offRect(button, cx, cy) > reach) return
          const a: P[] = [], b: P[] = []
          for (let k = 0; k < pos.count; k++) {
            // (a plate's own skew in its shader, at its widest)
            v.set(pos.getX(k) * (box ? 1.56 : 1), pos.getY(k) * (box ? 1.28 : 1), pos.getZ(k)).applyMatrix4(m)
            const z = Math.max(0, v.z), px = v.x + PAGE.w / 2, py = PAGE.h / 2 - v.y, s = eye.z / Math.max(1, eye.z - z)
            // as the film's eye sees it on the floor, and with the picture's own lean
            a.push([eye.x + (px - eye.x) * s, eye.y + (py - eye.y) * s])
            b.push([px + ARENA.leanX * z, py - ARENA.lean * z])
          }
          const ha = hull(a), hb = hull([...a, ...b])
          const dW = Math.min(apart(ha, words), apart(hb, words)), dB = Math.min(apart(ha, button), apart(hb, button))
          least = Math.min(least, dW, dB)
          if (dW < NEAR) onWords++
          if (dB < NEAR) onButton++
        }
        w.object.traverse((o) => {
          const mesh = o as THREE.Mesh
          // (the marks, glows, holes, smoke and dust carry a drawing order of their own and are no pieces)
          const im = o as THREE.InstancedMesh
          if (!mesh.isMesh || (!im.isInstancedMesh && mesh.userData.order !== undefined) || !shown(mesh)) return
          const pos = mesh.geometry.getAttribute('position')
          if (!im.isInstancedMesh) { kinds.add('whole'); m.copy(chain(mesh)); one(pos, false); return }
          const box = mesh.geometry.getAttribute('aShape') !== undefined
          kinds.add(box ? 'plate' : `thrown ${pos.count}`)
          const base = chain(mesh).clone()
          for (let i = 0; i < im.count; i++) {
            im.getMatrixAt(i, mi)
            if (Math.abs(mi.elements[0]!) + Math.abs(mi.elements[1]!) + Math.abs(mi.elements[2]!) < 1e-6) continue
            m.multiplyMatrices(base, mi)
            one(pos, box)
          }
        })
        frames++
        most = Math.max(most, drawn); fewest = Math.min(fewest, drawn)
      }
    } finally { setFilmFrame(null); w.dispose() }
    expect(frames).toBe(SCENE.last - first + 1)
    expect(frames).toBeGreaterThan(380)
    // Something is counted on every frame: over a thousand pieces lie there, of every kind.
    expect(fewest).toBeGreaterThan(1000)
    expect(kinds.has('plate') && kinds.has('whole') && kinds.size >= 4, [...kinds].join(', ')).toBe(true)
    // The count the Builder asked for: none, on every frame.
    expect(onWords, `pieces within ${NEAR} px of the words, summed over ${frames} frames (nearest ${least.toFixed(1)} px, ${fewest} to ${most} pieces a frame)`).toBe(0)
    expect(onButton, `pieces within ${NEAR} px of the button, summed over ${frames} frames`).toBe(0)
    expect(least).toBeGreaterThanOrEqual(NEAR)
    console.log(`LETTERS frames ${first} to ${SCENE.last} (${frames}); pieces drawn a frame ${fewest} to ${most}; kinds ${[...kinds].join(', ')}; within ${NEAR} px of the words ${onWords}, of the button ${onButton}; nearest ${least.toFixed(1)} px`)
  }, 180000)

  it('keeps every piece that is drawn off the orange face of the Submit button and 10 px or more from its outline, from the word Submit and from the words Click to submit, through the lens of the finish on every frame from the fire to the end of the scene', () => {
    const NEAR = 10
    const said = makeLayout().defeated
    const words = rect(said.x, said.y, said.x + said.w, said.y + said.h * 1.33)
    const button = rect(KEEP.button.x - SIZE.button.w / 2, KEEP.button.y - SIZE.button.h / 2, KEEP.button.x + SIZE.button.w / 2, KEEP.button.y + SIZE.button.h / 2)
    // (The sheet critic on sheets 52 and 53: nothing on the orange face or within 10 px of a letter. Counted from the frame the beam fires, through the film's own lens while it has one.)
    const first = CUE.FIRE
    const fake = new THREE.MeshPhysicalMaterial()
    const w = makeFilmWounds(7, { standing: fake, fallen: fake, broken: fake } as never)
    const m = new THREE.Matrix4(), mi = new THREE.Matrix4(), up = new THREE.Matrix4(), v = new THREE.Vector3()
    // An object's place on its slab's ground: its own matrices up to the wounds' root (the root's is the picture's lean, laid on below).
    const chain = (o: THREE.Object3D): THREE.Matrix4 => { up.identity(); for (let p: THREE.Object3D | null = o; p && p !== w.object; p = p.parent) { if (p.matrixAutoUpdate) p.updateMatrix(); up.premultiply(p.matrix) } return up }
    const shown = (o: THREE.Object3D): boolean => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false; return true }
    let frames = 0, most = 0, fewest = Infinity
    const onFace = [0, 0, 0, 0], onWord = [0, 0, 0, 0], nearOutline = [0, 0, 0, 0], onWords = [0, 0, 0, 0]
    // The word Submit on the face: MEASURED on the picture at 10250, about 80 by 22 px about the button's middle.
    const word = rect(KEEP.button.x - 40, KEEP.button.y - 11, KEEP.button.x + 40, KEEP.button.y + 11)
    const kinds = new Set<string>(), hits: string[] = []
    try {
      for (let f = first; f <= SCENE.last; f++) {
        setFilmFrame(f)
        w.pose({} as never, 1)
        const eye = eyeAt(f), lens = eye.lens
        let drawn = 0
        const one = (pos: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, box: boolean): void => {
          // (quickly past what lies far off: its middle against both boxes, with twice its largest side to spare)
          const e = m.elements, reach = 2 * Math.max(Math.hypot(e[0]!, e[1]!, e[2]!), Math.hypot(e[4]!, e[5]!, e[6]!), Math.hypot(e[8]!, e[9]!, e[10]!)) * (pos.count > 60 ? 200 : 1) + 2 * Math.abs(e[14]!) + 60
          const cx = e[12]! + PAGE.w / 2, cy = PAGE.h / 2 - e[13]!
          drawn++
          if (pos.count <= 60 && offRect(words, cx, cy) > reach && offRect(button, cx, cy) > reach) return
          const a: P[] = [], b: P[] = []
          for (let k = 0; k < pos.count; k++) {
            // (a plate's own skew in its shader, at its widest)
            v.set(pos.getX(k) * (box ? 1.56 : 1), pos.getY(k) * (box ? 1.28 : 1), pos.getZ(k)).applyMatrix4(m)
            const z = Math.max(0, v.z), px = v.x + PAGE.w / 2, py = PAGE.h / 2 - v.y, s = eye.z / Math.max(1, eye.z - z)
            // as the film's eye sees it on the floor, and with the picture's own lean
            a.push([eye.x + (px - eye.x) * s, eye.y + (py - eye.y) * s])
            b.push([px + ARENA.leanX * z, py - ARENA.lean * z])
          }
          // (Through the finish's own lens the piece is where that lens sees it; from above, where no such lens is given, also where the picture's lean shows it.)
          const ha = hull(a), hb = lens ? ha : hull([...a, ...b])
          const dO = Math.min(apart(ha, button), apart(hb, button)), dS = Math.min(apart(ha, word), apart(hb, word)), dW = Math.min(apart(ha, words), apart(hb, words))
          const tell = (what: string, d: number): void => { if (hits.length < 12) hits.push(`${f} ${what} ${d.toFixed(1)} at ${cx.toFixed(0)},${cy.toFixed(0)}`) }
          const band = f < 9900 ? 0 : f < 9966 ? 1 : f < 10047 ? 2 : 3
          if (dO <= 0) { onFace[band]!++; tell('FACE', dO) }
          if (dS < NEAR) { onWord[band]!++; tell('SUBMIT', dS) }
          if (dO < NEAR) { nearOutline[band]!++; tell('OUTLINE', dO) }
          if (dW < NEAR) { onWords[band]!++; tell('CLICK', dW) }
        }
        w.object.traverse((o) => {
          const mesh = o as THREE.Mesh
          // (the marks, glows, holes, smoke and dust carry a drawing order of their own and are no pieces)
          const im = o as THREE.InstancedMesh
          if (!mesh.isMesh || (!im.isInstancedMesh && mesh.userData.order !== undefined) || !shown(mesh)) return
          const pos = mesh.geometry.getAttribute('position')
          if (!im.isInstancedMesh) { kinds.add('whole'); m.copy(chain(mesh)); one(pos, false); return }
          const box = mesh.geometry.getAttribute('aShape') !== undefined
          kinds.add(box ? 'plate' : `thrown ${pos.count}`)
          const base = chain(mesh).clone()
          for (let i = 0; i < im.count; i++) {
            im.getMatrixAt(i, mi)
            if (Math.abs(mi.elements[0]!) + Math.abs(mi.elements[1]!) + Math.abs(mi.elements[2]!) < 1e-6) continue
            m.multiplyMatrices(base, mi)
            one(pos, box)
          }
        })
        frames++
        most = Math.max(most, drawn); fewest = Math.min(fewest, drawn)
      }
    } finally { setFilmFrame(null); w.dispose() }
    // Something is counted on every frame: over a thousand pieces lie there, of every kind.
    expect(kinds.has('plate') && kinds.has('whole') && kinds.size >= 4, [...kinds].join(', ')).toBe(true)
    expect(frames).toBe(SCENE.last - first + 1)
    expect(fewest).toBeGreaterThan(1000)
    const sum = (n: number[]): number => n.reduce((a, b) => a + b, 0)
    // Piece-frames, by stretch: fire to 9899 | 9900 to 9965 | 9966 to 10046 | 10047 to the end. None anywhere.
    expect(sum(onFace), `pieces on the orange face: ${onFace.join(' | ')}; ${hits.join('; ')}`).toBe(0)
    expect(sum(onWord), `pieces within ${NEAR} px of the word Submit: ${onWord.join(' | ')}; ${hits.join('; ')}`).toBe(0)
    expect(sum(nearOutline), `pieces within ${NEAR} px of the button's outline: ${nearOutline.join(' | ')}; ${hits.join('; ')}`).toBe(0)
    expect(sum(onWords), `pieces within ${NEAR} px of Click to submit: ${onWords.join(' | ')}; ${hits.join('; ')}`).toBe(0)
    console.log(`FACE frames ${first} to ${SCENE.last} (${frames}); pieces drawn a frame ${fewest} to ${most}; on the orange face ${onFace.join(' | ')}; within ${NEAR} px of the word Submit ${onWord.join(' | ')}; of the outline ${nearOutline.join(' | ')}; of Click to submit ${onWords.join(' | ')}`)
  }, 300000)

  // (The Builder, 2:41 AM MT: dust only as a low dark streak, never a pale haze. 3:30 AM MT: a broad pale blur west of the button at 10076 was the beam's lip dust, still hanging as the day came back.)
  it('lets the dust the finishing beam throws be gone on the frame after the beam, before the day returns', () => {
    const end = beamEnd()
    let first = CUE.FIRE
    while (first < SCENE.last && roomDay(first) <= 0) first++
    expect(end).toBeLessThan(first)
    // All the dust of the finishing beam is born from the fire on, so the rule takes all of it; and there is such dust to the beam's last second.
    const dust = furrowPuffs().map((p) => p.puff).filter((p) => !p.smoke)
    expect(dust.length).toBeGreaterThan(20)
    for (const p of dust) expect(p.born).toBeGreaterThanOrEqual(CUE.FIRE)
    expect(dust.some((p) => p.born > end - 60)).toBe(true)
    // The drawing reads the two frames from the film, and thins the dust out over the beam's last frames to nothing.
    const w = makeFilmWounds(7)
    try {
      setFilmFrame(end + 30)
      w.pose({} as never, 1)
      expect(now.dust.value.x).toBe(CUE.FIRE)
      expect(now.dust.value.y).toBe(end)
    } finally { setFilmFrame(null); w.dispose() }
    const stuff = puffStuff()
    expect(stuff.uniforms.uDust).toBe(now.dust)
    expect(DUST_OUT).toBeGreaterThanOrEqual(8)
    expect(stuff.vertexShader).toContain(`if ( aLife.x >= uDust.x ) a *= clamp( ( uDust.y + 1.0 - uFrame ) / ${DUST_OUT.toFixed(1)}, 0.0, 1.0 );`)
    stuff.dispose()
  })
})
