// node /tmp/v/cutdump.mjs <was|one|none> <out.json>   from the root of a copy: the cut list of that build, with step 1 forced (was, one) or as the build takes it (none). Writes nothing into the tree.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
const imp = (f) => import(pathToFileURL(path.join(process.cwd(), f)).href)
const { logic } = await imp('tools/lib/logic.mjs')
const { cutOfBuild } = await imp('tools/lib/cut-build.mjs')
const [mode, out] = process.argv.slice(2)
const { load, close } = await logic()
const { soloForce, soloNow } = await load('/src/pages/step1/solo.ts')
soloForce(mode === 'none' ? null : mode)
const { list, problems, files } = await cutOfBuild(load)
soloForce(null)
fs.writeFileSync(out, JSON.stringify({ list, problems, cues: files[1][1], shots: files[2][1] }))
const u = list.units.find((q) => q.id === 'step1')
console.log(`cutdump ${mode}: film ${list.frameCount} frames; step1 ${u.first} to ${u.last} (${u.frames}); ${list.events.length} events; ${list.lines.length} lines; ${problems.length} problems; location ${typeof location === 'undefined' ? 'undefined' : JSON.stringify(location)}`)
await close()
process.exit(0)
