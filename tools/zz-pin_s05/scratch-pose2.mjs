import { args } from './tools/lib/paths.mjs'
import { openSession } from './tools/lib/capture.mjs'
const a = args()
const session = await openSession({ format: 'preview', assets: 'full' })
try {
  for (const n of String(a.frames).split(',').map(Number)) {
    const st = await session.page.evaluate(async ([f]) => { await window.showcase.renderFilmFrame(f, 'draft'); const s = window.showcase.filmState(f); const c = s.cursor ?? s.pose ?? null; return { keys: Object.keys(s), cursor: c ? { x: c.x, y: c.y, z: c.z, lean: c.lean, spin: c.spin, acting: c.acting, squash: c.squash, face: c.face } : null } }, [n])
    console.log('POSE', n, JSON.stringify(st))
  }
} finally { await session.close() }
process.exit(0)
