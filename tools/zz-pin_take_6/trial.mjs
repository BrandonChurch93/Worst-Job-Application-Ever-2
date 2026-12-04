// A trial in the take's own tool, with no file of the tool's owner changed: the tool's text and its fifth span's are read, the lines a unit needs of
// them are set into copies that lie beside them for the length of the run and are taken away again, and the take is written where the third word says.
// node tools/zz-pin_take_6/trial.mjs <lay> <win> <out file>
//   TAKE_STRIKER=1 turns the high striker's word on for the run (its lines lie in the tool itself); TAKE_END=1 the end's (its lines are set here).
// With neither word the copy's take is the tool's own, bit for bit.
import { readFileSync, writeFileSync, rmSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const dir = root + '/pipeline/change002/'
const tag = '.trial-' + process.pid + '.mjs'
const swaps = (file, list) => {
  let s = readFileSync(dir + file, 'utf8')
  for (const [a, b] of list) { if (s.split(a).length !== 2) throw new Error(file + ' no longer holds, once, the line: ' + a.slice(0, 90)); s = s.replace(a, () => b) }
  const copy = dir + file.replace('.mjs', tag)
  writeFileSync(copy, s)
  return copy
}
const span = 'pinball-take-span5' + tag
const made = []
let r
try {
  // THE END's lines in the fifth span: the throw's place, pace and way are the end's where its word is on, and its two blows are laid before the drain
  made.push(swaps('pinball-take-span5.mjs', [
    ["import { bout, save } from './pinball-take-bout.mjs'\n", "import { bout, save } from './pinball-take-bout.mjs'\nimport { ending } from './pinball-take-end.mjs'\n"],
    ["    const vOut = Q.slingOut * P.full\n", "    let vOut = Q.slingOut * P.full\n"],
    ["    const W = shot(dOut)\n", "    let W = shot(dOut)\n    const fin = saved ? ending(H, { c: door, r, sense, th0, head, z: zTop }, Q) : null\n    if (fin) { dOut = fin.d; W = fin.W; vOut = fin.vOut }\n"],
    ["    uGate = W.u\n    tGate = tSling + W.u\n    const vEnd = [W.v[0], W.v[1] + g * W.u]\n", "    const laid = fin ? fin.lay(tSling) : null\n    uGate = laid ? laid.u : W.u\n    tGate = tSling + uGate\n    const vEnd = laid ? laid.v : [W.v[0], W.v[1] + g * W.u]\n"],
  ]))
  made.push(swaps('pinball-take.mjs', [
    ["import { span5 } from './pinball-take-span5.mjs'\n", "import { span5 } from './" + span + "'\n"],
    ["writeFileSync(root + '/src/scenes/pinball/take' + lay + win + '.json',", "writeFileSync(process.env.TAKE_OUT,"],
  ]))
  r = spawnSync('node', [made[1], process.argv[2] ?? 'ninth', process.argv[3] ?? 'pipe'], { env: { ...process.env, TAKE_OUT: path.resolve(process.argv[4] ?? '/tmp/take-trial.json') }, encoding: 'utf8' })
} finally { for (const f of made) rmSync(f, { force: true }) }
process.stdout.write(r.stdout)
process.stderr.write(r.stderr)
process.exit(r.status ?? 1)
