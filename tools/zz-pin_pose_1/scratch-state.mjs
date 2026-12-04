// scratch, never committed
import { args } from './tools/lib/paths.mjs'
import { openSession } from './tools/lib/capture.mjs'
const a = args()
const frames = String(a.frames).split(',').map(Number)
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
try {
  for (const n of frames) {
    const s = await session.page.evaluate((f) => { const s = window.showcase.filmState(f); return { unit: s.unit, beat: s.beat, camera: s.camera, cursor: s.cursor } }, n)
    console.log(JSON.stringify({ n, ...s }))
  }
} finally { await session.close() }
process.exit(0)
