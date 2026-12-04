// The Partner's limit (5:24 AM MT, December 2): "No piece may lie on his path, on the button or over any letter of the words Click to submit in ANY frame of the walk, in
// either state of the lengths." The Builder (5:46 AM MT): the three kept places of the walk, each with a stated margin; the px of any piece inside them on every second
// frame of the walk is 0.
// Measured here on the wounds as they are DRAWN: the film's own pose of every piece (stone, plate, rim slab, pane) on every second frame from WALK to PRESS, its box from above.
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'

const LENGTHS = import.meta.glob<{ filmLengthsOn: () => Promise<void> }>('./lib/film-lengths.ts')
const lengthsOn = Object.values(LENGTHS)[0]

async function measure(): Promise<{ drawn: number; lying: string[]; flying: string[]; least: { path: number; button: number; letters: number } }> {
  const { makeFilmWounds } = await import('../src/arena/wounds/index')
  const { setFilmFrame, CUE } = await import('../src/boss/film/cues')
  const { WALK_KEPT, walkOff } = await import('../src/arena/wounds/walk')
  const w = makeFilmWounds(7)
  const m4 = new THREE.Matrix4(), v = new THREE.Vector3()
  const lying = new Set<string>(), flying = new Set<string>(), least = { path: Infinity, button: Infinity, letters: Infinity }
  let drawn = 0
  try {
    for (let f = CUE.WALK; f <= CUE.PRESS; f += 2) {
      setFilmFrame(f)
      w.pose({} as never, 0)
      w.object.updateMatrixWorld(true)
      w.object.traverse((o) => {
        const im = o as THREE.InstancedMesh
        if (!im.isInstancedMesh) return
        for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return
        if (!im.geometry.boundingBox) im.geometry.computeBoundingBox()
        const bb = im.geometry.boundingBox!
        for (let i = 0; i < im.count; i++) {
          im.getMatrixAt(i, m4)
          if (Math.abs(m4.elements[0]!) + Math.abs(m4.elements[1]!) + Math.abs(m4.elements[2]!) < 1e-6) continue
          m4.premultiply(im.matrixWorld)
          let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity
          for (let c = 0; c < 8; c++) {
            v.set(c & 1 ? bb.max.x : bb.min.x, c & 2 ? bb.max.y : bb.min.y, c & 4 ? bb.max.z : bb.min.z).applyMatrix4(m4)
            x0 = Math.min(x0, v.x + 960); x1 = Math.max(x1, v.x + 960); y0 = Math.min(y0, 540 - v.y); y1 = Math.max(y1, 540 - v.y); z0 = Math.min(z0, v.z)
          }
          drawn++
          // the piece's box against each kept place: the nearest of the box's edge points (every 4 px along its rim, and its middle)
          const off = { path: Infinity, button: Infinity, letters: Infinity }
          const nx = Math.max(1, Math.ceil((x1 - x0) / 4)), ny = Math.max(1, Math.ceil((y1 - y0) / 4))
          for (let a = 0; a <= nx; a++) for (let b = 0; b <= ny; b++) {
            if (a > 0 && a < nx && b > 0 && b < ny && !(a === nx >> 1 && b === ny >> 1)) continue
            const q = walkOff(x0 + ((x1 - x0) * a) / nx, y0 + ((y1 - y0) * b) / ny)
            off.path = Math.min(off.path, q.path); off.button = Math.min(off.button, q.button); off.letters = Math.min(off.letters, q.letters)
          }
          const inside = off.path < WALK_KEPT.path || off.button < WALK_KEPT.button || off.letters < WALK_KEPT.letters
          const tag = `frame ${f}: a piece ${Math.max(x1 - x0, y1 - y0).toFixed(0)} px at (${((x0 + x1) / 2).toFixed(0)},${((y0 + y1) / 2).toFixed(0)}), ${z0.toFixed(0)} px over the floor: ${off.path.toFixed(0)} px from his path, ${off.button.toFixed(0)} from the button's box, ${off.letters.toFixed(0)} from the letters`
          if (z0 > WALK_KEPT.low) { if (inside) flying.add(tag); continue }
          least.path = Math.min(least.path, off.path); least.button = Math.min(least.button, off.button); least.letters = Math.min(least.letters, off.letters)
          if (inside) lying.add(tag)
        }
      })
    }
  } finally { setFilmFrame(null); w.dispose() }
  return { drawn, lying: [...lying], flying: [...flying], least }
}
const say = (tag: string, m: Awaited<ReturnType<typeof measure>>): void => console.log(`WALK KEPT, lengths ${tag}: ${m.drawn} poses of pieces on 151 frames; lying inside a kept place: ${m.lying.length}; nearest lying piece: ${m.least.path.toFixed(1)} px from his path, ${m.least.button.toFixed(1)} from the button's box, ${m.least.letters.toFixed(1)} from the letters; in the air over a kept place: ${m.flying.length} poses${m.flying.length ? ', first ' + m.flying[0] + ', last ' + m.flying[m.flying.length - 1] : ''}`)

describe('the three kept places of the walk', () => {
  it('have no piece lying in them on any second frame of the walk, with the fight\'s length off', async () => {
    const m = await measure()
    say('off', m)
    expect(m.drawn).toBeGreaterThan(100000)
    expect(m.lying).toEqual([])
  }, 120000)
  it.skipIf(!lengthsOn)('nor with the fight\'s length on', async () => {
    await (await lengthsOn!()).filmLengthsOn()
    const { played } = await import('../src/arena/wounds/pairs')
    expect(played()).not.toBeNull()
    const m = await measure()
    say('on', m)
    expect(m.drawn).toBeGreaterThan(100000)
    expect(m.lying).toEqual([])
  }, 120000)
  it('and the margins are his own width, and the ground he saw is not swept for them', async () => {
    const { WALK_KEPT, walkKeptOff, walkOff } = await import('../src/arena/wounds/walk')
    // (the kept ground of note 013's item 13, where the tree has it, is drawn by the same width)
    const kept = Object.values(import.meta.glob<{ KEPT: { walk: { r: number } } }>('../src/arena/wounds/kept.ts', { eager: true }))[0]
    if (kept) expect(WALK_KEPT.path).toBe(kept.KEPT.walk.r)
    // on his line, on the button and on a letter: inside; a body length off his line and well off both boxes: outside
    expect(walkKeptOff(700, 650)).toBeLessThan(0)
    expect(walkKeptOff(960, 650)).toBeLessThan(0)
    expect(walkKeptOff(960, 372)).toBeLessThan(0)
    expect(walkKeptOff(700, 500)).toBeGreaterThan(0)
    expect(walkOff(960, 372).letters).toBe(0)
  })
})
