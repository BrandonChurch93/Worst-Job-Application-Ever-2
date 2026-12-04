import fs from 'node:fs'
import path from 'node:path'
import { args } from '../../tools/lib/paths.mjs'
import { openSession, renderJob } from '../../tools/lib/capture.mjs'

const a = args()
const out = String(a.out ?? '/tmp/shadow')
fs.mkdirSync(out, { recursive: true })
const session = await openSession({ format: String(a.format ?? 'hd'), assets: 'full' })
const cast = (rule, off) => session.page.evaluate(([rule, off]) => {
  let n = 0
  for (const sc of globalThis.__scenes ?? []) sc.traverse((o) => {
    const part = String(o.userData?.part ?? '')
    let top = o; let names = []
    while (top) { if (top.name) names.push(top.name); top = top.parent }
    const hit = rule === 'effects' ? part === 'cursor-effects' : rule === 'cursor' ? part.startsWith('cursor') : rule === 'rest' ? !part.startsWith('cursor') : names.includes(rule)
    if (!hit || !o.isMesh) return
    if (off) { if (o.userData.zzC === undefined) { o.userData.zzC = o.castShadow; Object.defineProperty(o, 'castShadow', { get: () => false, set: (v) => { o.userData.zzC = v }, configurable: true }); n++ } }
    else if (o.userData.zzC !== undefined) { const v = o.userData.zzC; delete o.castShadow; o.castShadow = v; delete o.userData.zzC; n++ }
  })
  return n
}, [rule, off])
try {
  const frame = Number(a.frames)
  const tag = String(frame).padStart(6, '0')
  fs.writeFileSync(path.join(out, `none-f${tag}.png`), await renderJob(session, { kind: 'film', frame, tier: 'draft' }))
  console.log(JSON.stringify(await session.page.evaluate(() => {
    const out = {}
    for (const sc of globalThis.__scenes ?? []) sc.traverse((o) => {
      if (!o.isMesh || !o.castShadow) return
      let v = true; let top = o; const names = []
      while (top) { if (!top.visible) v = false; if (top.name) names.push(top.name); top = top.parent }
      if (!v) return
      const k = `${o.userData?.part ?? ''}|${names.join('<')}|${o.count ?? ''}`
      out[k] = (out[k] ?? 0) + 1
    })
    return out
  })))
  for (const rule of String(a.rules).split(',')) {
    const n = await cast(rule, true)
    fs.writeFileSync(path.join(out, `${rule}-f${tag}.png`), await renderJob(session, { kind: 'film', frame, tier: 'draft' }))
    await cast(rule, false)
    console.log(`cast off ${rule} meshes ${n}`)
  }
} finally {
  await session.close()
}
