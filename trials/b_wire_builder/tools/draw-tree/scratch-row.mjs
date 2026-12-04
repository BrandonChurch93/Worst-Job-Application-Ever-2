// scratch, never committed
import fs from 'node:fs'
import { args } from './tools/lib/paths.mjs'
import { openSession } from './tools/lib/capture.mjs'
const a = args()
const session = await openSession({ format: 'preview', assets: 'full' })
const out = []
try {
  const n = await session.page.evaluate(() => window.showcase.film().frameCount)
  for (let f = 0; f < n; f += 200) {
    const part = await session.page.evaluate(([from, to]) => { const r = []; for (let k = from; k < to; k++) { const s = window.showcase.filmState(k); r.push([k, s.unit, s.row]) } return r }, [f, Math.min(n, f + 200)])
    out.push(...part)
    console.log('listed', f, new Date().toISOString())
  }
} finally {
  fs.writeFileSync(String(a.out), JSON.stringify(out))
  await session.close()
}
process.exit(0)
