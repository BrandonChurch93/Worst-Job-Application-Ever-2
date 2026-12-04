// The frames check of the arena helper: the same eight pictures of the boss page (six as the live site draws them, two stills by beat) drawn in this tree and in a tree of the base, compared pixel by pixel. 0 differing pixels wanted.
// node pipeline/change002/c8s-arena-frames.mjs --base /path/to/a/worktree/of/the/base
// The base's worktree needs node_modules (a link will do). Nothing here draws a film frame.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const arg = (name) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? null : process.argv[i + 1] }
const here = process.cwd()
const base = arg('base')
if (!base || !fs.existsSync(path.join(base, 'tools', 'still.mjs'))) {
  console.error('frames: give --base, a worktree of the base commit')
  process.exit(2)
}
const SHOTS = [
  ['live-rest', ['--page', 'boss', '--live', 'high']],
  ['live-slabs-046', ['--page', 'boss', '--beat', 'boss.slabs', '--at', '0.46', '--live', 'high']],
  ['live-slabs-09', ['--page', 'boss', '--beat', 'boss.slabs', '--at', '0.9', '--live', 'high']],
  ['live-laststand-05', ['--page', 'boss', '--beat', 'boss.lastStand', '--at', '0.5', '--live', 'high']],
  ['live-finish-035', ['--page', 'boss', '--beat', 'boss.finish', '--at', '0.35', '--live', 'high']],
  ['live-finish-1', ['--page', 'boss', '--beat', 'boss.finish', '--at', '1', '--live', 'high']],
  ['still-slabs-046', ['--page', 'boss', '--beat', 'boss.slabs', '--at', '0.46', '--tier', 'draft']],
  ['still-finish-035', ['--page', 'boss', '--beat', 'boss.finish', '--at', '0.35', '--tier', 'draft']]
]
const draw = (tree, name, rest) => {
  execFileSync('node', ['tools/still.mjs', ...rest, '--format', 'preview', '--out', `c8s-arena-${name}`, '--force'], { cwd: tree, stdio: ['ignore', 'ignore', 'inherit'] })
  const dir = path.join(tree, 'out', 'work', 'stills')
  const file = fs.readdirSync(dir).filter((f) => f.startsWith(`c8s-arena-${name}-`) && f.endsWith('.png')).map((f) => path.join(dir, f))[0]
  if (!file) throw new Error(`no picture of ${name} in ${dir}`)
  return file
}
const pixels = async (file) => sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
let bad = 0
let total = 0
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null
const RUN = SHOTS.filter(([n]) => !ONLY || ONLY.includes(n))
for (const [name, rest] of RUN) {
  const a = await pixels(draw(here, name, rest))
  const b = await pixels(draw(base, name, rest))
  let differ = 0
  if (a.info.width !== b.info.width || a.info.height !== b.info.height) differ = a.info.width * a.info.height
  else for (let i = 0; i < a.data.length; i += 4) if (a.data[i] !== b.data[i] || a.data[i + 1] !== b.data[i + 1] || a.data[i + 2] !== b.data[i + 2]) differ++
  // A picture that is all one colour proves nothing.
  let flat = true
  for (let i = 4; i < a.data.length && flat; i += 4) if (a.data[i] !== a.data[0] || a.data[i + 1] !== a.data[1]) flat = false
  console.log(`frames: ${name}: ${differ} of ${a.info.width * a.info.height} px differ${flat ? ' (the picture is one flat colour: NOT A PROOF)' : ''}`)
  total += differ
  if (differ || flat) bad++
}
console.log(`frames: ${RUN.length} pictures, ${RUN.length - bad} the same to the pixel, ${total} px differ in all`)
process.exit(bad ? 1 : 0)
