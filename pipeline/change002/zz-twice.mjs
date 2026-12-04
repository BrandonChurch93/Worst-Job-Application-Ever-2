import fs from 'node:fs'
import path from 'node:path'
import { args } from '../../tools/lib/paths.mjs'
import { openSession, renderJob } from '../../tools/lib/capture.mjs'

const a = args()
const out = String(a.out)
fs.mkdirSync(out, { recursive: true })
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
try {
  const order = [Number(a.frame), Number(a.frame), Number(a.other), Number(a.frame)]
  for (let i = 0; i < order.length; i++) {
    const png = await renderJob(session, { kind: 'film', frame: order[i], tier: String(a.tier ?? 'final') })
    fs.writeFileSync(path.join(out, `${i}-f${order[i]}.png`), png)
    console.log(`frame ${order[i]}`)
  }
} finally {
  await session.close()
}
