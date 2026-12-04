// Trace of the seam: draws a list of film frames in one session, keeps the last picture and a dump of the scene's see-through objects in drawing order.
import fs from 'node:fs'
import { args, at } from './lib/paths.mjs'
import { openSession, readCanvas } from './lib/capture.mjs'
const a = args()
const list = String(a.frames).split(',').map(Number)
const name = String(a.name ?? 'seam')
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
const dir = at('out', 'work', 'seam'); fs.mkdirSync(dir, { recursive: true })
for (const f of list) {
  await session.page.evaluate(async ([n, t]) => { await window.showcase.renderFilmFrame(n, t) }, [f, 'draft'])
  if (a.all) fs.writeFileSync(`${dir}/${name}-${f}.png`, await readCanvas(session.page))
}
const last = list[list.length - 1]
fs.writeFileSync(`${dir}/${name}-${last}.png`, await readCanvas(session.page))
const dump = await session.page.evaluate(() => {
  const mine = globalThis.__pfx || []
  if (!mine.length) return { none: true }
  let root = mine[0]; while (root.parent) root = root.parent
  const out = []
  const chain = (o) => { const c = []; for (let p = o.parent; p; p = p.parent) c.push(p.name || p.type); return c.slice(0, 3).join('<') }
  const vis = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true }
  root.traverse((o) => {
    const m = o.material
    if (!m) return
    const mm = Array.isArray(m) ? m[0] : m
    if (!mm.transparent && !(o.renderOrder > 0)) return
    const w = o.matrixWorld.elements
    out.push({ id: o.id, name: o.name || o.type, order: o.renderOrder, visible: vis(o), transparent: !!mm.transparent, depthWrite: mm.depthWrite, depthTest: mm.depthTest, blending: mm.blending, at: [w[12], w[13], w[14]].map((v) => Math.round(v * 100) / 100), parent: chain(o), count: o.geometry && o.geometry.instanceCount !== undefined ? o.geometry.instanceCount : (o.count ?? null), uTime: mm.uniforms && mm.uniforms.uTime ? mm.uniforms.uTime.value : null })
  })
  return { out }
})
fs.writeFileSync(`${dir}/${name}-${last}.json`, JSON.stringify(dump, null, 0))
console.log(`drawn ${list.length} frames; last ${last}; objects ${dump.out ? dump.out.length : 0}; problems ${session.problems ? session.problems.length : '?'}`)
await session.close?.()
process.exit(0)
