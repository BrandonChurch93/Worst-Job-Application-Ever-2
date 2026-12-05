// A trial in the take's own tool, with no file of the tool's owner changed: the tool's text and its fifth span's are read, the lines a unit needs of
// them are set into copies that lie beside them for the length of the run and are taken away again, and the take is written where the third word says.
// node tools/zz-pin_take_6/trial.mjs <lay> <win> <out file>
//   TAKE_STRIKER=1 turns the high striker's word on for the run, TAKE_END=1 the end's (their lines lie in the tool itself);
//   TAKE_JAR=1 turns the jar's word on (its lines are set here: one lap among the bout's);
//   TAKE_PLATES=1 turns the plates' word on (its lines are set here: one lap among the bout's);
//   TAKE_PAY_STEPS='[0,2,4,4,6,6]' sets the pay-out's steps on those frames behind the first (its lines are set here).
// With no word the copy's take is the tool's own, bit for bit.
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
  // THE PAY-OUT's steps in the fifth span: where the word TAKE_PAY_STEPS gives a list of frames (one for each step, counted from the first), the steps
  // lie on those frames and the roof's burst follows the last of them; without the word the lines give what the tool's own give, bit for bit.
  // (THE END's lines, which were set here, lie in the fifth span itself since the eleventh lay.)
  made.push(swaps('pinball-take-span5.mjs', [
    // THE JAR's and THE PLATES' lines: the bout is called through their own callers, each of which lays one lap among the bout's; the bout itself where
    // both words are off
    ["import { ending } from './pinball-take-end.mjs'\n", "import { ending } from './pinball-take-end.mjs'\nimport { jarBout } from './pinball-take-jar.mjs'\nimport { platesBout } from './pinball-take-plates.mjs'\n"],
    ["        const o = bout(H, {", "        const o = jarBout((h, a, q) => platesBout(bout, h, a, q), H, {"],
    ["    for (let k = 1; k <= steps; k++) name('window.' + k, t1 + ((k - 1) * Q.payEvery) / fps, 'cue', hqId)\n", "    const paySteps = process.env.TAKE_PAY_STEPS ? JSON.parse(process.env.TAKE_PAY_STEPS) : null\n    if (paySteps && (paySteps.length !== steps || paySteps.some((x, i) => !Number.isInteger(x) || x < (i ? paySteps[i - 1] : 0)))) throw new Error('The pay-out\\'s steps are ' + steps + ' whole frames, none before the one below it')\n    const stepAt = (k) => (paySteps ? paySteps[k - 1] : (k - 1) * Q.payEvery)\n    for (let k = 1; k <= steps; k++) name('window.' + k, t1 + stepAt(k) / fps, 'cue', hqId)\n"],
    ["    const tPay = t1 + ((steps - 1) * Q.payEvery + Q.payRoofAfter) / fps\n", "    const tPay = t1 + (stepAt(steps) + Q.payRoofAfter) / fps\n"],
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
