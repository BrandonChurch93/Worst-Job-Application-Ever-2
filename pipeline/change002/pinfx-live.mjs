// node pipeline/change002/pinfx-live.mjs --out DIR [--bot keen] [--seed N] [--from 0.5] [--to 40] [--every 2.5] [--against DIR]: the frames check of the effects. Pictures of the live site on step 3, played by a bot on the step clock exactly as pipeline/change002/pinball-live.mjs plays it, each written as a PNG into DIR. With --against, every picture is then compared pixel by pixel with the one of the same name in the other folder (drawn by this same script from another commit's tree): the last line says how many pictures differ and by how many pixels, and the exit code is 1 when any does.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { args, config } from '../../tools/lib/paths.mjs'
import { openSession } from '../../tools/lib/capture.mjs'

const a = args()
const cfg = config()
const bot = String(a.bot ?? 'keen')
const seed = Number(a.seed ?? cfg.seed)
const from = Number(a.from ?? 0.5)
const to = Number(a.to ?? 40)
const every = Number(a.every ?? 2.5)
const out = path.resolve(String(a.out ?? 'out/work/pinfx-live'))
fs.mkdirSync(out, { recursive: true })
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'web', mode: 'live', query: `&bot=${bot}&seed=${seed}&clock=steps&step=3` })
let now = (await session.page.evaluate(() => window.liveRun.state())).time
const start = now
const names = []
for (let t = from; t <= to + 1e-9; t += every) {
  const s = await session.page.evaluate((dt) => window.liveRun.advance(dt), Math.max(0, start + t - now))
  now = s.time
  const name = `live-${bot}-${t.toFixed(2)}.png`
  fs.writeFileSync(path.join(out, name), Buffer.from(s.png.split(',')[1], 'base64'))
  names.push(name)
}
const problems = [...new Set(session.problems)].join(' | ') || 'none'
await session.close()
if (!a.against) {
  console.log(`wrote ${names.length} pictures of the live site into ${out}; problems: ${problems}`)
  process.exit(0)
}
const other = path.resolve(String(a.against))
let differing = 0
let pixels = 0
let size = ''
for (const name of names) {
  const p = await sharp(path.join(out, name)).raw().toBuffer({ resolveWithObject: true })
  if (!fs.existsSync(path.join(other, name))) {
    differing++
    console.log(`${name}: missing in ${other}`)
    continue
  }
  const q = await sharp(path.join(other, name)).raw().toBuffer({ resolveWithObject: true })
  size = `${p.info.width} by ${p.info.height}`
  let n = 0
  if (p.info.width !== q.info.width || p.info.height !== q.info.height || p.info.channels !== q.info.channels) n = p.info.width * p.info.height
  else for (let i = 0; i < p.data.length; i += p.info.channels) for (let c = 0; c < p.info.channels; c++) if (p.data[i + c] !== q.data[i + c]) { n++; break }
  if (n > 0) {
    differing++
    pixels += n
    console.log(`${name}: ${n} differing pixels`)
  }
}
console.log(`frames check: ${names.length} pictures of the live site (${size}, bot ${bot}, ${from} s to ${to} s every ${every} s) against ${other}: ${differing} pictures differ, ${pixels} differing pixels; problems: ${problems}`)
process.exit(differing > 0 ? 1 : 0)
