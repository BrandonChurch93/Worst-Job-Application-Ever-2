import fs from 'node:fs'
import path from 'node:path'
import { args } from '../../tools/lib/paths.mjs'
import { openSession, renderJob } from '../../tools/lib/capture.mjs'

const a = args()
const out = String(a.out ?? '/tmp/off')
fs.mkdirSync(out, { recursive: true })
const session = await openSession({ format: String(a.format ?? 'hd'), assets: 'full' })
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
  console.log(`scenes ${await session.page.evaluate(() => (globalThis.__scenes ?? []).length)}`)
  if (a.names) console.log(JSON.stringify(await session.page.evaluate(() => {
    const out = []
    for (const sc of globalThis.__scenes ?? []) sc.traverse((o) => { if (o.name && o.visible) { let n = 0; o.traverse(() => n++); out.push(`${o.name}:${n}`) } })
    return out
  })))
  if (!a.off) process.exitCode = 0
  for (const name of a.off ? String(a.off).split(',') : []) {
    const n = await hide(name, true)
    fs.writeFileSync(path.join(out, `${name}-f${tag}.png`), await renderJob(session, { kind: 'film', frame, tier: 'draft' }))
    await hide(name, false)
    console.log(`off ${name} objects ${n}`)
  }
} finally {
  await session.close()
}
