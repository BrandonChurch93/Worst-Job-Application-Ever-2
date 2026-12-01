// node pipeline/change002/pinfx-same.mjs A.png B.png [A.png B.png ...]: two drawings of one film frame compared by pixel. Exit 0 when no pixel differs in any pair.
// For the proof that the effects of the pinball scene change no frame outside their beats: draw the frame with pinfx-frames.mjs --keep on this tree and on a tree without the effects, then compare the two files of out/work/pinfx/NAME/.
import sharp from 'sharp'

const files = process.argv.slice(2)
if (files.length < 2 || files.length % 2) {
  console.error('give pairs of pictures')
  process.exit(2)
}
let differing = 0
const said = []
for (let i = 0; i < files.length; i += 2) {
  const [a, b] = await Promise.all([files[i], files[i + 1]].map((f) => sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true })))
  let n = 0
  if (a.info.width !== b.info.width || a.info.height !== b.info.height) n = a.info.width * a.info.height
  else for (let p = 0; p < a.data.length; p += 4) if (a.data[p] !== b.data[p] || a.data[p + 1] !== b.data[p + 1] || a.data[p + 2] !== b.data[p + 2] || a.data[p + 3] !== b.data[p + 3]) n++
  differing += n
  said.push(`${files[i].split('/').slice(-2).join('/')}: ${a.info.width} by ${a.info.height}, ${n} differing pixels`)
}
console.log(`${said.join('; ')}; ${files.length / 2} pairs, ${differing} differing pixels in all`)
process.exit(differing === 0 ? 0 : 1)
