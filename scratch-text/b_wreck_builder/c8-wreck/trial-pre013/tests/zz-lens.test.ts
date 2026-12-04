import * as THREE from 'three'
import { describe, expect, it, vi } from 'vitest'
import { makeFilmWounds } from '../src/arena/wounds'
import { inFilm, seenAt } from '../src/arena/wounds/furrow'
import { lumpAt, type Lump } from '../src/arena/wounds/plan'
import { carriedAt } from '../src/arena/wounds/carry'
vi.mock('../src/arena/wreck', async (real) => ({ ...(await real<typeof import('../src/arena/wreck')>()), setOldStands: vi.fn() }))
describe('zz', () => { it('lens', () => {
  const fake = new THREE.MeshPhysicalMaterial()
  const t0 = Date.now()
  makeFilmWounds(7, { standing: fake, fallen: fake, broken: fake } as never)
  const d = (globalThis as { DIAG?: { steered: Lump[]; blown: Lump[] } }).DIAG!
  console.log('LENS ms', Date.now() - t0, 'steered', d.steered.length, 'blown', d.blown.length, 'chips', d.blown.filter((l) => l.lava && !l.plate && l.size >= 5).length, 'grit', d.blown.filter((l) => l.lava && !l.plate && l.size < 5).length)
  for (const f of [9609, 9611, 9613, 9615, 9616, 9620, 9626]) { const s = seenAt(f)!; console.log(`LENS ${f} eye (${s.eye.map((n) => n.toFixed(0))}) horizon y ${s.horizon.toFixed(0)} mast x ${s.mast.sx.toFixed(0)} y ${s.mast.sy.toFixed(0)} d ${s.mast.d.toFixed(0)} button (${s.button.sx.toFixed(0)},${s.button.sy.toFixed(0)}) d ${s.button.d.toFixed(0)} arrow (${s.him?.sx.toFixed(0)},${s.him?.sy.toFixed(0)}) d ${s.him?.d.toFixed(0)}`) }
  for (const l of d.steered) {
    console.log(`LENS plate size ${l.size.toFixed(0)} born ${l.born} from page (${(l.x0 + 960).toFixed(0)},${(540 - l.y0).toFixed(0)}) to (${(l.x + 960).toFixed(0)},${(540 - l.y).toFixed(0)}) air ${l.air.toFixed(2)} high ${l.high.toFixed(0)} lands ${l.born + Math.ceil(l.air * 60)}`)
    for (let f = 9607; f <= 9628; f++) {
      const p0 = lumpAt(l, (f - l.born) / 60), fly = f < l.born + l.air * 60
      if (!p0.shown) continue
      const p = carriedAt(l, f)!
      const v = inFilm(p.x, p.y, p.z, fly ? l.size * 1.1 + 0.35 * Math.hypot(l.x - l.x0, l.y - l.y0) / (l.air * 60) : Math.min(20, l.size), f)
      console.log(`LENS   ${f} ${fly ? 'air ' : 'down'} z ${p.z.toFixed(0)} film px ${v ? v.px.toFixed(0) : '-'} at (${v ? v.sx.toFixed(0) : '-'},${v ? v.sy.toFixed(0) : '-'}) seen ${v?.seen} whole ${v?.whole} arrow ${v ? v.arrow.toFixed(0) : '-'} before ${v?.before} button ${v ? v.button.toFixed(0) : '-'}`)
    }
  }
  expect(1).toBe(1)
}) })
