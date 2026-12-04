import * as THREE from 'three'
import { describe, expect, it, vi } from 'vitest'
import { makeFilmWounds } from '../src/arena/wounds'
import { FURROW, type Flown } from '../src/arena/wounds/furrow'
vi.mock('../src/arena/wreck', async (real) => ({ ...(await real<typeof import('../src/arena/wreck')>()), setOldStands: vi.fn() }))
describe('zz', () => { it('cands', () => {
  const fake = new THREE.MeshPhysicalMaterial()
  makeFilmWounds(7, { standing: fake, fallen: fake, broken: fake } as never)
  const c = (globalThis as { CANDS?: Flown[][] }).CANDS!
  const L = FURROW.blown.lens
  c.forEach((list, i) => {
    const r = (f: (c: Flown) => number) => `${Math.min(...list.map(f)).toFixed(0)}..${Math.max(...list.map(f)).toFixed(0)}`
    console.log(`CANDS plate ${i} size ${list[0]?.to.size.toFixed(0)} flights ${list.length} px ${r((x) => x.px)} sx ${r((x) => x.sx)} sy ${r((x) => x.sy)} side ${r((x) => x.side)} births ${[...new Set(list.map((x) => x.to.born))].sort()} front>=${L.need}: ${list.filter((x) => x.front >= L.need).length}`)
    for (const want of L.sizes) {
      const fit = list.filter((x) => Math.abs(x.px - want) / want <= L.slack)
      console.log(`CANDS   near ${want}: ${fit.length}; left of him by ${L.sides}: ${fit.filter((x) => x.side < -L.sides).length} (by 120: ${fit.filter((x) => x.side < -120).length}); right: ${fit.filter((x) => x.side > L.sides).length}; front ${fit.filter((x) => x.front >= L.need).length}; front and left ${fit.filter((x) => x.front >= L.need && x.side < -120).length}; sy ${fit.length ? Math.min(...fit.map((x) => x.sy)).toFixed(0) + '..' + Math.max(...fit.map((x) => x.sy)).toFixed(0) : '-'}; births ${[...new Set(fit.map((x) => x.to.born))].sort()}`)
    }
  })
  expect(1).toBe(1)
}) })
