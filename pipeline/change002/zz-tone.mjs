import fs from 'node:fs'
import path from 'node:path'
import { args } from '../../tools/lib/paths.mjs'
import { openSession, renderJob } from '../../tools/lib/capture.mjs'

const a = args()
const out = String(a.out)
const sets = JSON.parse(fs.readFileSync(String(a.sets), 'utf8'))
const frames = String(a.frames).split(',').map(Number)
const tier = String(a.tier ?? 'draft')
const session = await openSession({ format: 'hd', assets: 'full' })
try {
  for (const f of frames) await renderJob(session, { kind: 'film', frame: f, tier: 'draft' })
  for (const [name, set] of Object.entries(sets)) {
    const n = await session.page.evaluate((v) => {
      const list = window.__zzRub ?? []
      window.__zzSet = (m) => {
        for (const [k, x] of Object.entries({ color: 0x080808, roughness: 0.56, specularIntensity: 0.32, normalScale: 0.07, envMapIntensity: 1, clearcoat: 0, clearcoatRoughness: 0, sheen: 0, ...v })) {
          if (k === 'color' || k === 'sheenColor' || k === 'specularColor') m[k].setHex(x, 'srgb')
          else if (k === 'normalScale') m.normalScale.set(x, x)
          else m[k] = x
        }
        m.needsUpdate = true
      }
      for (const m of list) window.__zzSet(m)
      return list.length
    }, set)
    fs.mkdirSync(path.join(out, name), { recursive: true })
    for (const f of frames) {
      const png = await renderJob(session, { kind: 'film', frame: f, tier })
      fs.writeFileSync(path.join(out, name, `f${String(f).padStart(6, '0')}.png`), png)
    }
    console.log(`set ${name} on ${n} rubbers`)
  }
} finally {
  await session.close()
}
