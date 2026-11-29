// node pipeline/change002/pinball-cover.mjs --bare DIR --with DIR --name N --at T:X:Y,T:X:Y [--r R] [--far D]: how much of the ball's disc coins cover in pictures of the same film frames. `bare` holds the frames drawn without coins, `with` the frames with them, both named N-T.png; X and Y are the ball's middle in the picture and R the disc's radius, in pixels. A pixel counts as a coin's where the two pictures differ by more than D on a channel and the picture with coins is gold there.
import path from 'node:path'
import sharp from 'sharp'
import { args } from '../../tools/lib/paths.mjs'

const a = args()
const r = Number(a.r ?? 110)
const far = Number(a.far ?? 24)
const read = async (file) => sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true })
const rows = []
for (const item of String(a.at).split(',')) {
  const [t, x, y] = item.split(':')
  const bare = await read(path.join(String(a.bare), `${a.name}-${t}.png`))
  const full = await read(path.join(String(a.with), `${a.name}-${t}.png`))
  const w = full.info.width
  let disc = 0
  let coin = 0
  for (let j = Math.max(0, Number(y) - r); j <= Math.min(full.info.height - 1, Number(y) + r); j++) {
    for (let i = Math.max(0, Number(x) - r); i <= Math.min(w - 1, Number(x) + r); i++) {
      if ((i - Number(x)) ** 2 + (j - Number(y)) ** 2 > r * r) continue
      disc++
      const k = (j * w + i) * 3
      const d = Math.max(Math.abs(full.data[k] - bare.data[k]), Math.abs(full.data[k + 1] - bare.data[k + 1]), Math.abs(full.data[k + 2] - bare.data[k + 2]))
      if (d > far && full.data[k] - full.data[k + 2] > 50 && full.data[k] > 110) coin++
    }
  }
  rows.push(`${t}:${((100 * coin) / disc).toFixed(1)}`)
}
console.log(`percent of the ball's disc (radius ${r} px) under a coin: ${rows.join(' ')}`)
