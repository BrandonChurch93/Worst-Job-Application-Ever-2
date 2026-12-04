// scratch, never committed
import fs from 'node:fs'
import path from 'node:path'
import { args } from './tools/lib/paths.mjs'
import { openSession, readCanvas } from './tools/lib/capture.mjs'
const a = args()
const frames = String(a.frames).split(',').map(Number)
const out = String(a.out)
const sets = String(a.off ?? '').split(';')
fs.mkdirSync(out, { recursive: true })
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
try {
  for (const n of frames) {
    for (let k = 0; k < sets.length; k++) {
      const dump = await session.page.evaluate(async ([f, t, off, seed, wantDump]) => {
        window.__seedSource = seed
        const names = off ? off.split(',') : []
        const hidden = []
        let listing = null
        window.__sceneHook = (scene) => {
          if (wantDump) {
            listing = []
            const walk = (o, d) => { if (d > 7) return; if (d > 2 && !o.name && !o.children.some((c) => c.children.length || c.name)) return; let m = 0; o.traverse((x) => { if (x.isMesh || x.isPoints || x.isLine || x.isSprite) m++ }); listing.push('  '.repeat(d) + (o.name || '(' + o.type + ')') + ' vis=' + o.visible + ' drawables=' + m); for (const c of o.children) walk(c, d + 1) }
            walk(scene, 0)
          }
          scene.traverse((o) => { if (o.name && names.includes(o.name)) o.traverse((x) => { hidden.push([x, x.layers.mask]); x.layers.mask = 1 << 31 }) })
        }
        window.showcase.setDiagnostic('beauty')
        await window.showcase.renderFilmFrame(f, t)
        for (const [x, m] of hidden) x.layers.mask = m
        window.__sceneHook = undefined
        return { listing, hid: hidden.length }
      }, [n, String(a.tier ?? 'draft'), sets[k], a.seed === 'source', a.dump === 'yes'])
      fs.writeFileSync(path.join(out, `f${String(n).padStart(6, '0')}-${k}.png`), await readCanvas(session.page))
      if (dump.listing) fs.writeFileSync(path.join(out, `scene-${n}.txt`), dump.listing.join('\n'))
      console.log('drew', n, k, sets[k], 'hid', dump.hid)
    }
  }
} finally {
  await session.close()
}
process.exit(0)
