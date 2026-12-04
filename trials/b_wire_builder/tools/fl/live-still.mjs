// scratch, never committed
import fs from 'node:fs'
import path from 'node:path'
const root = process.cwd()
const { args } = await import(path.join(root, 'tools/lib/paths.mjs'))
const { openSession, drawStill } = await import(path.join(root, 'tools/lib/capture.mjs'))
const a = args()
const times = String(a.at).split(',').map(Number)
const out = String(a.out)
fs.mkdirSync(out, { recursive: true })
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
try {
  for (const t of times) {
    const spec = { page: String(a.page ?? 'boss'), camera: 'home', tier: 'draft', at: t }
    if (a.live) spec.live = String(a.live)
    const { png } = await drawStill(session, spec, 'beauty')
    fs.writeFileSync(path.join(out, `t${String(t).replace('.', 'p')}.png`), png)
    console.log('drew', t)
  }
} finally {
  await session.close()
}
process.exit(0)
