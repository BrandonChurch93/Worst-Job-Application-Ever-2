// node /tmp/v/cutkey.mjs <was|one|none> <out.json>   from the root of a copy: writes the whole text of cut/CUTLIST.json as cutOfBuild gives it (files[0][1]) and prints its md5. Writes nothing into the tree.
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
const imp = (f) => import(pathToFileURL(path.join(process.cwd(), f)).href)
const { logic } = await imp('tools/lib/logic.mjs')
const { cutOfBuild } = await imp('tools/lib/cut-build.mjs')
const [mode, out] = process.argv.slice(2)
const { load, close } = await logic()
const { soloForce } = await load('/src/pages/step1/solo.ts')
soloForce(mode === 'none' ? null : mode)
const { list, problems, files } = await cutOfBuild(load)
soloForce(null)
fs.writeFileSync(out, files[0][1])
const u = list.units.find((q) => q.id === 'step1')
const order = JSON.parse(fs.readFileSync('src/film-order.json', 'utf8'))
console.log(`cutkey ${mode}: key ${JSON.stringify(order.step1Email)}; film ${list.frameCount} frames; step1 ${u.first} to ${u.last}; ${list.events.length} events; ${list.lines.length} lines; ${problems.length} problems; md5 ${crypto.createHash('md5').update(files[0][1]).digest('hex')}`)
await close()
process.exit(0)
