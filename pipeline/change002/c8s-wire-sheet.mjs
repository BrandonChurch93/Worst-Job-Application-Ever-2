// One sheet of a join of the boss video from the pictures of c8s-wire-join.mjs: at each window size the first picture, the second, and their difference times 8.
//   node pipeline/change002/c8s-wire-sheet.mjs --way stand --join in|out --title "..." --left "..." --right "..." [--note "..."]
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { args, at } from '../../tools/lib/paths.mjs'

const a = args()
const way = a.way === 'live' ? 'live' : 'stand'
const join = a.join === 'out' ? 'out' : 'in'
const dir = at('out', 'work', 'c8s-wire', `join-${way}`)
const names = join === 'in' ? ['in-live.png', 'in-video.png', 'in-diff-x8.png'] : ['out-video.png', 'out-live.png', 'out-diff-x8.png']
const heads = [String(a.left), String(a.right), 'difference, times 8']
const rows = [{ id: '1920x1080', w: 480, h: 270, said: 'window 1920x1080, shown at a quarter of its size' }, { id: '390x844', w: 390, h: 219, said: 'window 390x844 (the stage is 390x219), shown at its own size' }]
const W = 1460
const PAD = 10
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const text = (s, x, y, size = 15, weight = 400) => `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${size}" font-weight="${weight}" fill="#111">${esc(s)}</text>`
const parts = []
const marks = [text(String(a.title), PAD, 26, 18, 700)]
let y = 40
for (const n of String(a.note || '').split('|').filter(Boolean)) {
  marks.push(text(n, PAD, y + 14, 13))
  y += 19
}
for (const r of rows) {
  y += 10
  marks.push(text(r.said, PAD, y + 14, 14, 700))
  y += 22
  for (let i = 0; i < 3; i++) {
    const x = PAD + i * (r.w + PAD)
    marks.push(text(heads[i], x, y + 13, 13))
    parts.push({ input: await sharp(path.join(dir, r.id, names[i])).resize(r.w, r.h, { fit: 'fill' }).png().toBuffer(), left: x, top: y + 20 })
  }
  y += 20 + r.h
}
const H = y + PAD
if (W * H > 1150000) throw new Error(`The sheet is ${W}x${H}, over 1.15 megapixels`)
const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${marks.join('')}</svg>`)
const file = path.join(dir, `sheet-${join}.png`)
await sharp({ create: { width: W, height: H, channels: 3, background: '#f4f2ee' } }).composite([...parts, { input: svg, left: 0, top: 0 }]).png().toFile(file)
console.log(`${file} ${W}x${H} ${(W * H / 1e6).toFixed(2)} megapixels ${(fs.statSync(file).size / 1e6).toFixed(2)} MB`)
