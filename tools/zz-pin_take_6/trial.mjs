// A trial of the high striker in the take's own tool, with no file of the tool's owner changed: the tool's text is read, the lines the unit needs of it
// are set into a copy that lies beside it for the length of the run and is taken away again, and the take is written where TAKE_OUT says.
// node tools/zz-pin_take_6/trial.mjs <lay> <win> <out file>     (TAKE_STRIKER=1 turns the unit's word on for the run)
import { readFileSync, writeFileSync, rmSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const dir = root + '/pipeline/change002/'
let s = readFileSync(dir + 'pinball-take.mjs', 'utf8')
const swap = (a, b) => { if (s.split(a).length !== 2) throw new Error('The tool no longer holds, once, the line: ' + a.slice(0, 80)); s = s.replace(a, () => b) }
swap("import { span5 } from './pinball-take-span5.mjs'\n", "import { span5 } from './pinball-take-span5.mjs'\nimport { striker } from './pinball-take-striker.mjs'\n")
swap("const tClick2 = tOn2 + tRoll2\nconst pClick2 = add(drop.p, l0.e, way2)\n", "const pClick2 = add(drop.p, l0.e, way2)\nconst hs = striker({ L, S, P, g, fps, R, legs, causes, notes, name, roll, frame, add, sub, len, unit, angle, root1, f3, stop: hitStop, timeAt }, { t: tOn2 + tRoll2, p: pClick2, th: S.thing(2, flipS.id), n: l0.n, steel })\nconst tClick2 = hs ? hs.t : tOn2 + tRoll2\nif (hs) for (const [k, tr] of Object.entries(hs.tracks)) tracks[k].push(...tr)\n")
swap(": t < tClick2 ? add(drop.p, l0.e, along2 * (t - tOn2) + 0.5 * g * l0.e[1] * (t - tOn2) * (t - tOn2)) :", ": hs && t >= tOn2 + tRoll2 && t < tClick2 ? hs.at(t) : t < tClick2 ? add(drop.p, l0.e, along2 * (t - tOn2) + 0.5 * g * l0.e[1] * (t - tOn2) * (t - tOn2)) :")
swap("writeFileSync(root + '/src/scenes/pinball/take' + lay + win + '.json',", "writeFileSync(process.env.TAKE_OUT,")
const copy = dir + 'pinball-take.striker-trial.mjs'
writeFileSync(copy, s)
const r = spawnSync('node', [copy, process.argv[2] ?? 'round', process.argv[3] ?? 'pipe'], { env: { ...process.env, TAKE_OUT: path.resolve(process.argv[4] ?? '/tmp/take-striker-trial.json') }, encoding: 'utf8' })
rmSync(copy)
process.stdout.write(r.stdout)
process.stderr.write(r.stderr)
process.exit(r.status ?? 1)
