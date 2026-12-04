import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
const imp = (f) => import(pathToFileURL(path.join(process.cwd(), f)).href)
const { logic } = await imp('tools/lib/logic.mjs')
const { cutOfBuild } = await imp('tools/lib/cut-build.mjs')
const { load, close } = await logic()
const { list, problems } = await cutOfBuild(load)
fs.writeFileSync(process.argv[2], JSON.stringify({ list, problems }))
console.log(`film ${list.frameCount} frames; ${list.events.length} events; ${list.lines.length} lines; ${problems.length} problems`)
for (const u of list.units) console.log(`${u.id} ${u.first} to ${u.last} (${u.frames})`)
await close(); process.exit(0)
