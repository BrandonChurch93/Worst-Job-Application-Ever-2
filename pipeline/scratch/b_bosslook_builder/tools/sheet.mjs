import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
const [dir, out, cols = '5', first = '7004'] = process.argv.slice(2)
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.png')).sort()
const C = Number(cols), w = 280, h = 158
const tiles = []
for (const [i, f] of files.entries()) {
  const n = Number(f.slice(1, 7)) - Number(first)
  tiles.push({ input: await sharp(path.join(dir, f)).resize(w, h).png().toBuffer(), left: (i % C) * w, top: Math.floor(i / C) * (h + 22) + 22 })
  tiles.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="22"><rect width="${w}" height="22" fill="#16181d"/><text x="6" y="16" font-family="sans-serif" font-size="13" fill="#e8e6e0">scene frame ${n}</text></svg>`), left: (i % C) * w, top: Math.floor(i / C) * (h + 22) })
}
await sharp({ create: { width: C * w, height: Math.ceil(files.length / C) * (h + 22), channels: 3, background: '#16181d' } }).composite(tiles).png().toFile(out)
