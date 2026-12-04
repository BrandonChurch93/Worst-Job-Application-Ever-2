import fs from 'node:fs'
import { createRequire } from 'node:module'
const sharp = createRequire('/home/user/workspace/fight/')('sharp')
const [from, to, out, title] = process.argv.slice(2)
const dir = '/home/user/workspace/out-scene/b33all'
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.png')).sort().filter((f) => { const n = Number(f.slice(1, 7)); return n >= Number(from) && n <= Number(to) })
const w = 690, h = 500, X = 250, Y = 20, C = 2, head = 30
const beat = (n) => n < 10204 ? '32.4' : n < 10233 ? '33.1' : n < 10262 ? '33.2' : n < 10290 ? '33.3' : '33.4'
const tiles = [{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${C * w + 2}" height="${head}"><rect width="100%" height="100%" fill="#16181d"/><text x="8" y="21" font-family="sans-serif" font-size="16" fill="#e8e6e0">${title}</text></svg>`), left: 0, top: 0 }]
for (const [i, f] of files.entries()) {
  const n = Number(f.slice(1, 7)), left = (i % C) * (w + 2), top = head + Math.floor(i / C) * (h + 24)
  tiles.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="24"><rect width="100%" height="100%" fill="#16181d"/><text x="6" y="17" font-family="sans-serif" font-size="14" fill="#e8e6e0">film ${n}, beat ${beat(n)}</text></svg>`), left, top })
  tiles.push({ input: await sharp(`${dir}/${f}`).extract({ left: X, top: Y, width: w, height: h }).toBuffer(), left, top: top + 24 })
}
await sharp({ create: { width: C * w + 2, height: head + Math.ceil(files.length / C) * (h + 24), channels: 3, background: '#16181d' } }).composite(tiles).png({ compressionLevel: 9 }).toFile(out)
console.log(out, files.length)
