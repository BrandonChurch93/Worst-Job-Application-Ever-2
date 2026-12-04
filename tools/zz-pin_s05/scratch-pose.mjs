import { args } from './tools/lib/paths.mjs'
import { openSession } from './tools/lib/capture.mjs'
const a = args()
const session = await openSession({ format: 'preview', assets: 'full' })
try {
  for (const n of String(a.frames).split(',').map(Number)) {
    const st = await session.page.evaluate(async ([f]) => { await window.showcase.renderFilmFrame(f, 'draft'); return window.showcase.filmState(f) }, [n])
    console.log(n, JSON.stringify({ camera: st.camera, raw: st.raw }))
  }
} finally { await session.close() }
process.exit(0)
