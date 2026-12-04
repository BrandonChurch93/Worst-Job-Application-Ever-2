// SCRATCH (never committed): the old film's own state (lens, his place) on frames of the committed tree, every scene off. No picture kept.
import { openSession } from '../../tools/lib/capture.mjs'
const frames = process.argv.slice(2).map(Number)
const session = await openSession({ format: 'preview', assets: 'full' })
try {
  const film = await session.page.evaluate(() => { const f = window.showcase.film(); return { frameCount: f.frameCount, units: f.units, beats: f.beats.filter((b) => b.id.startsWith('pinball')) } })
  console.log(JSON.stringify(film))
  for (const f of frames) {
    const st = await session.page.evaluate((f) => { const s = window.showcase.filmState(f); return { unit: s.unit, beat: s.beat, camera: s.camera.map((v) => +v.toFixed(2)), ball: [s.cursor.ballX, s.cursor.ballY, s.cursor.ballScreenPx].map((v) => v && +v.toFixed(1)), inBall: s.cursor.inBall, x: +s.cursor.x.toFixed(1), y: +s.cursor.y.toFixed(1) } }, f)
    console.log(f, JSON.stringify(st))
  }
} finally { await session.close() }
