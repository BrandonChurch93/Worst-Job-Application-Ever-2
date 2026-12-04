import fs from 'node:fs'
import { args } from '../../tools/lib/paths.mjs'
import { openSession, renderJob } from '../../tools/lib/capture.mjs'

const a = args()
const session = await openSession({ format: 'hd', assets: 'full' })
try {
  await session.page.evaluate(() => {
    window.__zzGeo = null
    window.__zz = (scene, camera, r) => {
      if (window.__zzGeo) return
      const out = { cam: { world: Array.from(camera.matrixWorld.elements), proj: Array.from(camera.projectionMatrix.elements), view: camera.view ? { ...camera.view } : null }, meshes: [] }
      const lists = r.renderLists.get(scene, 0)
      for (const it of lists.opaque) {
        const o = it.object, g = it.geometry
        if (!g.attributes.aSeat) continue
        const m = { name: (o.parent ? o.parent.children.indexOf(o) : -1) + ':' + o.type + ':' + (o.parent && o.parent.parent ? o.parent.parent.children.indexOf(o.parent) : -1), world: Array.from(o.matrixWorld.elements), n: g.attributes.position.count, instanced: !!o.isInstancedMesh, count: o.count ?? 0, mat: it.material.id, order: lists.opaque.indexOf(it) }
        if (o.isInstancedMesh) m.inst = Array.from(o.instanceMatrix.array.slice(0, o.count * 16))
        m.pos = Array.from(g.attributes.position.array)
        m.seat = Array.from(g.attributes.aSeat.array)
        m.nor = Array.from(g.attributes.normal.array)
        m.idx = g.index ? Array.from(g.index.array) : null
        m.index = g.index ? g.index.count : 0
        out.meshes.push(m)
      }
      window.__zzGeo = out
    }
  })
  const png = await renderJob(session, { kind: 'film', frame: Number(a.frame), tier: String(a.tier ?? 'final') })
  fs.writeFileSync(String(a.out) + '.png', png)
  const geo = await session.page.evaluate(() => window.__zzGeo)
  fs.writeFileSync(String(a.out) + '.json', JSON.stringify(geo))
  console.log('meshes', geo ? geo.meshes.length : 'none')
} finally {
  await session.close()
}
