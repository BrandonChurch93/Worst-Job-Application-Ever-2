import fs from 'node:fs'
import path from 'node:path'
import { args } from '../../tools/lib/paths.mjs'
import { openSession, renderJob } from '../../tools/lib/capture.mjs'

const a = args()
const out = String(a.out ?? '/tmp/off')
fs.mkdirSync(out, { recursive: true })
const session = await openSession({ format: 'hd', assets: 'full' })
const ls = () => session.page.evaluate(() => {
  const rows = []
  const walk = (o, d, tag) => {
    let n = 0
    o.traverse(() => n++)
    rows.push(`${tag} ${'  '.repeat(d)}${o.type} "${o.name}" vis ${o.visible} kids ${o.children.length} all ${n} ro ${o.renderOrder}`)
  }
  const sc = globalThis.__scene
  sc.children.forEach((c, i) => { walk(c, 0, `${i}`); c.children.forEach((k, j) => { walk(k, 1, `${i}.${j}`); k.children.forEach((m, l) => { if (k.children.length < 60) walk(m, 2, `${i}.${j}.${l}`) }) }) })
  return rows
})
const hide = (pathStr, on) => session.page.evaluate(([p, on]) => {
  let o = globalThis.__scene
  for (const i of p.split('.').map(Number)) o = o.children[i]
  o.traverse((c) => { if (on) { c.userData.zzL = c.layers.mask; c.layers.set(31) } else if (c.userData.zzL !== undefined) { c.layers.mask = c.userData.zzL; delete c.userData.zzL } })
  let n = 0
  o.traverse(() => n++)
  return o.type + ' all ' + n
}, [pathStr, on])
try {
  for (const frame of a.pre ? String(a.pre).split(',').map(Number) : []) await renderJob(session, { kind: 'film', frame, tier: 'draft' })
  const frame = Number(a.frames)
  fs.writeFileSync(path.join(out, `none-f${String(frame).padStart(6, '0')}.png`), await renderJob(session, { kind: 'film', frame, tier: 'draft' }))
  if (a.ls) console.log((await ls()).join('\n'))
  for (const p of a.off ? String(a.off).split(',') : []) {
    const what = await hide(p, true)
    fs.writeFileSync(path.join(out, `${p}-f${String(frame).padStart(6, '0')}.png`), await renderJob(session, { kind: 'film', frame, tier: 'draft' }))
    await hide(p, false)
    console.log(`off ${p} ${what}`)
  }
} finally {
  await session.close()
}
