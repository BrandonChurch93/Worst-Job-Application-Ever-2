import * as THREE from 'three'
import { it, vi } from 'vitest'

vi.mock('../src/arena/wreck', async (real) => ({ ...(await real<typeof import('../src/arena/wreck')>()), setOldStands: vi.fn() }))
const LENGTHS = import.meta.glob<{ filmLengthsOn: () => Promise<void> }>('./lib/film-lengths.ts')
// SCRATCH: is a frame's wreck the same whatever frame the session began on? (the boss helper, 12:29 PM MT, December 2)
async function session(frames: number[], early: boolean): Promise<Map<string, Float32Array>> {
  await (await Object.values(LENGTHS)[0]!()).filmLengthsOn()
  const { makeFilmWounds } = await import('../src/arena/wounds')
  const { setFilmFrame } = await import('../src/boss/film/cues')
  const { setPlayedFrame } = await import('../src/film/fight')
  const { sourceFrame, ownFrame } = await import('../src/config')
  const fake = new THREE.MeshPhysicalMaterial()
  let w = early ? makeFilmWounds(7, { standing: fake, fallen: fake, broken: fake } as never) : null
  const out = new Map<string, Float32Array>()
  for (const p of frames) {
    const file = sourceFrame(p, true)
    setFilmFrame(file); setPlayedFrame(p, ownFrame(p))
    if (!w) { if (process.env.ZC) setPlayedFrame(null); w = makeFilmWounds(7, { standing: fake, fallen: fake, broken: fake } as never); setPlayedFrame(p, ownFrame(p)) }
    w.pose({} as never, 0)
    if (p === frames[frames.length - 1]) {
      console.log('SESSION', frames.join(','), 'early', early, 'played', p, 'file', file, 'own', ownFrame(p))
      w.object.traverse((o) => { const m = o as THREE.InstancedMesh; if (m.isInstancedMesh) { const path: string[] = []; for (let q: THREE.Object3D | null = m; q && q !== w!.object; q = q.parent) path.unshift(`${q.name || q.type}#${q.parent ? q.parent.children.indexOf(q) : 0}`); out.set(path.join(' > ') + ` (${m.count})`, new Float32Array(m.instanceMatrix.array)) } })
    }
    setFilmFrame(null); setPlayedFrame(null)
  }
  return out
}
it('prints', { timeout: 200000 }, async () => {
  const P = Number(process.env.ZP ?? 10000), B = (process.env.ZB ?? '9700').split(',').map(Number)
  for (const early of [true, false]) {
    const a = await session([P], early), b = await session([...B, P], early)
    let all = 0
    for (const [k, ma] of a) {
      const mb = b.get(k)
      if (!mb) { console.log('MISSING', k); continue }
      const bad: string[] = []
      for (let i = 0; i < ma.length / 16; i++) { let d = 0; for (let j = 0; j < 16; j++) d = Math.max(d, Math.abs(ma[i * 16 + j]! - mb[i * 16 + j]!)); if (d > 1e-6) bad.push(`#${i} alone at (${ma[i * 16 + 12]!.toFixed(1)},${ma[i * 16 + 13]!.toFixed(1)},${ma[i * 16 + 14]!.toFixed(1)}) sx ${Math.hypot(ma[i * 16]!, ma[i * 16 + 1]!, ma[i * 16 + 2]!).toFixed(1)} | run at (${mb[i * 16 + 12]!.toFixed(1)},${mb[i * 16 + 13]!.toFixed(1)},${mb[i * 16 + 14]!.toFixed(1)}) sx ${Math.hypot(mb[i * 16]!, mb[i * 16 + 1]!, mb[i * 16 + 2]!).toFixed(1)}`) }
      all += bad.length
      if (bad.length) console.log(`DIFFER early ${early} ${k}: ${bad.length} instances\n  ` + bad.slice(0, 12).join('\n  '))
    }
    if (early) console.log('MESHES ' + [...a.keys()].filter((k) => /slab-0 |slab-7 |slab-0#|slab-7#/.test(k)).join(' || '))
    console.log('TOTAL early', early, 'meshes', a.size, 'instances that differ', all)
  }
})
