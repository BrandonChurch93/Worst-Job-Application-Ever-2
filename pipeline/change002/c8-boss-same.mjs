// node pipeline/change002/c8-boss-same.mjs --out /tmp/same/head [--against /tmp/same/base]
// The live site with a bot at eight seconds of the boss page and three stills by beat, one file each; with --against, the count of pixels that differ from the same files drawn elsewhere.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { args } from '../../tools/lib/paths.mjs'
import { openSession, renderJob } from '../../tools/lib/capture.mjs'

const a = args()
const out = String(a.out ?? '/tmp/same/head')
fs.mkdirSync(out, { recursive: true })
const STILLS = [['boss.slabs', 0.46], ['boss.finish', 0.35], ['boss.finish', 1]]
const LIVE = [4, 9, 14, 20, 26, 32, 38, 44]

if (!a.only || a.only === 'draw') {
  const film = await openSession({ format: 'hd', assets: 'full' })
  try {
    for (const [beat, at] of STILLS) {
      const png = await renderJob(film, { kind: 'still', spec: { page: 'boss', beat, at, camera: 'home', tier: 'draft' } })
      fs.writeFileSync(path.join(out, `still-${beat}-${at}.png`), png)
      console.log(`still ${beat} ${at}`)
    }
  } finally {
    await film.close()
  }
  const live = await openSession({ format: 'preview', assets: 'web', mode: 'live', query: `&bot=keen&seed=20261124&clock=steps&step=4` })
  try {
    let now = (await live.page.evaluate(() => window.liveRun.state())).time
    for (const t of LIVE) {
      const s = await live.page.evaluate((dt) => window.liveRun.advance(dt), Math.max(0, t - now))
      now = s.time
      fs.writeFileSync(path.join(out, `live-${String(t).padStart(2, '0')}.png`), Buffer.from(s.png.split(',')[1], 'base64'))
      console.log(`live ${s.time.toFixed(2)} s ${s.page}`)
      if (s.finished) break
    }
  } finally {
    await live.close()
  }
}

if (a.against) {
  let worst = 0
  let files = 0
  for (const f of fs.readdirSync(out).filter((n) => n.endsWith('.png')).sort()) {
    const other = path.join(String(a.against), f)
    if (!fs.existsSync(other)) { console.log(`${f}: no file to compare with`); worst = Math.max(worst, 1); continue }
    const x = await sharp(path.join(out, f)).raw().toBuffer({ resolveWithObject: true })
    const y = await sharp(other).raw().toBuffer({ resolveWithObject: true })
    let n = x.info.width === y.info.width && x.info.height === y.info.height ? 0 : x.info.width * x.info.height
    const c = x.info.channels
    if (n === 0) for (let i = 0; i < x.data.length; i += c) if (x.data[i] !== y.data[i] || x.data[i + 1] !== y.data[i + 1] || x.data[i + 2] !== y.data[i + 2]) n++
    console.log(`${f}: ${n} of ${x.info.width * x.info.height} px differ`)
    worst = Math.max(worst, n)
    files++
  }
  console.log(`SAME ${files} files, most that differ in one: ${worst} px`)
  process.exitCode = worst === 0 ? 0 : 1
}
