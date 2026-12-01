// (The sheet critic on sheets 53, 55 and 56.) An older stone or plate that a lens of the finish would see on or by the words Click to submit or the Submit button is not switched off where it
// lies: it leaves with the boss's fall, thrown outward from it, and lands where no lens of the finish sees it on or by them; one the fall itself would raise there is not raised.
import * as THREE from 'three'
import { describe, expect, it, vi } from 'vitest'
import { offButton } from '../src/arena/clear'
import { PAGE } from '../src/arena/layout'
import { makeFilmWounds } from '../src/arena/wounds'
import { offWords } from '../src/arena/wounds/arrow'
import { FURROW, onCut, stoneCoversFrom, stoneFlight } from '../src/arena/wounds/furrow'
import { HOLES, lumpAt, type Lump } from '../src/arena/wounds/plan'
import { CUE, setFilmFrame } from '../src/boss/film/cues'

vi.mock('../src/arena/wreck', async (real) => ({ ...(await real<typeof import('../src/arena/wreck')>()), setOldStands: vi.fn() }))

describe('the older wreck by the words and the button, before the finish', () => {
  const fall = HOLES[HOLES.length - 1]!

  it('throws such a piece outward from the fall to a place that keeps the rules, and it comes down', () => {
    expect(fall.born).toBeGreaterThanOrEqual(CUE.FALL)
    expect(fall.born).toBeLessThan(CUE.ARMS)
    const B = FURROW.blown
    let thrown = 0
    // Stones and plates of every size the older wreck has, on a grid over the ground between the fall and the words.
    for (let px = 700; px <= 1100; px += 50) for (let py = 380; py <= 520; py += 35) for (const size of [6, 20, 60]) {
      const x = px - PAGE.w / 2, y = PAGE.h / 2 - py
      const l: Lump = { hole: 3, born: 8238, x0: x, y0: y, x, y, size, flat: 0.5, air: 0.3, high: 10, spin: 4, turn: 1, pale: 0.6, slab: 0 }
      const to = stoneFlight(l, fall.born + 2, px + 7 * py + size, fall.x, fall.y)
      if (!to) continue
      thrown++
      // It starts where it lay, on the frame it is taken, and is no longer the old piece.
      expect([to.x0, to.y0, to.born, to.size]).toEqual([x, y, fall.born + 2, size])
      // Outward: farther from the fall than it lay, by `far` px or more of its way.
      expect(Math.hypot(to.x - x, to.y - y)).toBeGreaterThanOrEqual(B.far[0] - 1e-6)
      expect(Math.hypot(to.x - fall.x, to.y - fall.y)).toBeGreaterThan(Math.hypot(x - fall.x, y - fall.y))
      // It rises and comes down within three quarters of a second: none hanging, none taken in the air.
      expect(to.air).toBeLessThanOrEqual(0.75)
      expect(to.gone).toBeUndefined()
      expect(lumpAt(to, to.air / 2).z).toBeGreaterThan(lumpAt(to, to.air).z + B.high[0] * 0.9)
      // Where it lands: clear of the words and of the button, off the cut, and seen on or by them through no lens of the finish.
      const qx = to.x + PAGE.w / 2, qy = PAGE.h / 2 - to.y
      expect(offWords(qx, qy)).toBeGreaterThanOrEqual(B.words + size / 2)
      expect(offButton(qx, qy)).toBeGreaterThanOrEqual(B.button + size / 2)
      expect(onCut(to.x, to.y, size / 2)).toBe(false)
      expect(stoneCoversFrom(to.x, to.y, size, CUE.ARMS)).toBe(Infinity)
    }
    expect(thrown).toBeGreaterThan(100)
    expect(B.words).toBeGreaterThanOrEqual(40)
    expect(B.button).toBeGreaterThanOrEqual(91)
  })

  it('switches no stone and no plate off where it lies, on any frame from the dust of the fall to the firing', () => {
    const fake = new THREE.MeshPhysicalMaterial()
    const w = makeFilmWounds(7, { standing: fake, fallen: fake, broken: fake } as never)
    const mi = new THREE.Matrix4()
    const from = fall.born + 60
    let out = 0, frames = 0, pieces = 0
    const where: string[] = []
    // Each piece's place on the two frames before: one that lay still and whole and is gone on the next frame was switched off in place.
    const was = new Map<THREE.InstancedMesh, { a: Float32Array; b: Float32Array }>()
    try {
      for (let f = from - 2; f < CUE.FIRE; f++) {
        setFilmFrame(f)
        w.pose({} as never, 1)
        w.object.traverse((o) => {
          const im = o as THREE.InstancedMesh
          if (!im.isInstancedMesh) return
          const now = new Float32Array(im.count * 16)
          for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, mi); now.set(mi.elements, i * 16) }
          const old = was.get(im)
          if (old && old.a.length === now.length && f >= from) for (let i = 0; i < im.count; i++) {
            const k = i * 16
            const hidden = Math.abs(now[k]!) + Math.abs(now[k + 1]!) + Math.abs(now[k + 2]!) < 1e-6, lay = Math.abs(old.b[k]!) + Math.abs(old.b[k + 1]!) + Math.abs(old.b[k + 2]!) > 1e-6
            if (lay) pieces++
            if (!hidden || !lay) continue
            let still = true
            for (let j = 0; j < 16; j++) if (Math.abs(old.a[k + j]! - old.b[k + j]!) > 1e-4) still = false
            if (still) { out++; if (where.length < 8) where.push(`${f} (${Math.round(old.b[k + 12]! + PAGE.w / 2)}, ${Math.round(PAGE.h / 2 - old.b[k + 13]!)})`) }
          }
          was.set(im, { a: old ? old.b : now, b: now })
        })
        frames++
      }
    } finally { setFilmFrame(null); w.dispose() }
    expect(frames).toBe(CUE.FIRE - from + 2)
    expect(pieces / (CUE.FIRE - from)).toBeGreaterThan(800)
    console.log(`BLOWN frames ${from} to ${CUE.FIRE - 1} (${CUE.FIRE - from}); pieces that lie a frame ${Math.round(pieces / (CUE.FIRE - from))}; switched off where they lay ${out}${where.length ? `: ${where.join(', ')}` : ''}`)
    expect(out, where.join(', ')).toBe(0)
  }, 180000)
})
