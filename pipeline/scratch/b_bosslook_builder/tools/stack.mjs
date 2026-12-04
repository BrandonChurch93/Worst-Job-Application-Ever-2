import sharp from 'sharp'
const [out, ...items] = process.argv.slice(2)
const tiles = []
let y = 0
for (const it of items) {
  const [file, label] = it.split('=')
  tiles.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="24"><rect width="960" height="24" fill="#16181d"/><text x="8" y="17" font-family="sans-serif" font-size="14" fill="#e8e6e1">${label}</text></svg>`), left: 0, top: y })
  tiles.push({ input: await sharp(file).png().toBuffer(), left: 0, top: y + 24 })
  y += 564
}
await sharp({ create: { width: 960, height: y, channels: 3, background: '#16181d' } }).composite(tiles).png().toFile(out)
