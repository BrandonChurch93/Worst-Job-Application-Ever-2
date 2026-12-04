import fs from 'node:fs'
import path from 'node:path'
import { args } from '../../tools/lib/paths.mjs'
import { openSession, renderJob } from '../../tools/lib/capture.mjs'
const a = args()
const out = String(a.out ?? '/tmp/who')
fs.mkdirSync(out, { recursive: true })
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
const hide = (name, on) => session.page.evaluate(([name, on]) => {
  let n = 0
  for (const sc of globalThis.__scenes ?? []) sc.traverse((o) => {
    if (o.name !== name) return
    o.traverse((c) => { n++; if (on) { c.userData.zzL = c.layers.mask; c.layers.set(31) } else if (c.userData.zzL !== undefined) { c.layers.mask = c.userData.zzL; delete c.userData.zzL } })
  })
  return n
}, [name, on])
try {
  const frame = Number(a.frames)
  const tag = String(frame).padStart(6, '0')
  fs.writeFileSync(path.join(out, `none-f${tag}.png`), await renderJob(session, { kind: 'film', frame, tier: 'draft' }))
  if (a.names) {
    const rows = await session.page.evaluate(() => {
      const rows = []
      const path = (o) => { const p = []; for (let q = o; q; q = q.parent) p.unshift(q.name || q.type); return p.join('/') }
      for (const sc of globalThis.__scenes ?? []) sc.traverse((o) => {
        if (!o.name) return
        let vis = true; for (let q = o; q; q = q.parent) if (!q.visible) vis = false
        if (!vis) return
        let n = 0; o.traverse(() => n++)
        rows.push(`${path(o)} | ${n}`)
      })
      return rows
    })
    fs.writeFileSync(path.join(out, `names-f${tag}.txt`), rows.join('\n'))
    console.log(`names ${rows.length}`)
  }
  for (const name of a.off ? String(a.off).split(',') : []) {
    const n = await hide(name, true)
    fs.writeFileSync(path.join(out, `${name.replace(/[^a-z0-9.-]/gi, '_')}-f${tag}.png`), await renderJob(session, { kind: 'film', frame, tier: 'draft' }))
    await hide(name, false)
    console.log(`off ${name} objects ${n}`)
  }
} finally {
  await session.close()
}
