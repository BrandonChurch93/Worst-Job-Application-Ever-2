// node sheet.mjs out.png "heading" cols tileW file:label file:label ...   (a crop may follow as file:label:x,y,w,h in source px)
import { createRequire } from 'node:module'
const require = createRequire('/home/user/workspace/wjae/package.json')
const sharp = require('sharp')
const [out, heading, colsS, tileWS, ...items] = process.argv.slice(2)
const cols = Number(colsS), tileW = Number(tileWS)
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const text = (words, w, h, size, fill = '#ece7dd') => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#1b1b1d"/><text x="6" y="${Math.round(h * 0.72)}" font-family="DejaVu Sans, Arial, sans-serif" font-size="${size}" fill="${fill}">${esc(words)}</text></svg>`)
const tiles = []
for (const it of items) {
  const [file, label, crop] = it.split('::')
  let img = sharp(file)
  if (crop) { const [x, y, w, h] = crop.split(',').map(Number); img = img.extract({ left: x, top: y, width: w, height: h }) }
  const buf = await img.resize({ width: tileW }).png().toBuffer()
  const m = await sharp(buf).metadata()
  tiles.push({ buf, h: m.height, label })
}
const gap = 6, lab = 20, head = heading ? 44 : 0
const tileH = Math.max(...tiles.map((t) => t.h))
const rows = Math.ceil(tiles.length / cols)
const W = cols * tileW + (cols + 1) * gap
const H = head + rows * (tileH + lab + gap) + gap
const parts = []
if (heading) {
  const lines = heading.split('|')
  lines.forEach((l, i) => parts.push({ input: text(l, W, 22, 13), left: 0, top: i * 22 }))
}
tiles.forEach((t, i) => {
  const c = i % cols, r = Math.floor(i / cols)
  const left = gap + c * (tileW + gap), top = head + gap + r * (tileH + lab + gap)
  parts.push({ input: t.buf, left, top })
  parts.push({ input: text(t.label, tileW, lab, 12), left, top: top + tileH })
})
await sharp({ create: { width: W, height: H, channels: 3, background: '#1b1b1d' } }).composite(parts).png({ compressionLevel: 9 }).toFile(out)
console.log(out, W, H, (W * H / 1e6).toFixed(3) + ' MP')
