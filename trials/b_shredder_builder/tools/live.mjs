// usage: node live.mjs <tree> <outdir> <seconds> <step>
import fs from 'node:fs'
import path from 'node:path'
const [tree, out, seconds, step] = process.argv.slice(2)
const { openSession } = await import(path.join(tree, 'tools/lib/capture.mjs'))
fs.mkdirSync(out, { recursive: true })
const session = await openSession({ format: 'hd', assets: 'web', mode: 'live', query: '&bot=keen&seed=20261124&clock=steps' })
const rows = []
try {
  let s = await session.page.evaluate(() => window.liveRun.state())
  let now = s.time
  for (let to = Number(step); to <= Number(seconds); to += Number(step)) {
    s = await session.page.evaluate((dt) => window.liveRun.advance(dt), Math.max(0, to - now))
    now = s.time
    const name = `live-${String(Math.round(s.time * 10)).padStart(5, '0')}.png`
    fs.writeFileSync(path.join(out, name), Buffer.from(s.png.split(',')[1], 'base64'))
    rows.push({ name, time: s.time, page: s.page, gag: s.gag || '' })
    if (s.finished) break
  }
} finally {
  await session.close()
}
fs.writeFileSync(path.join(out, 'rows.json'), JSON.stringify(rows, null, 1))
console.log(rows.map((r) => `${r.time.toFixed(1)} ${r.page} ${r.gag}`).join('\n'))
