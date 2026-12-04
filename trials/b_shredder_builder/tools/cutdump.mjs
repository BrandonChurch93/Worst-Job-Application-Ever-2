// usage: node cutdump.mjs <tree> <out.json>   the cut list as the build of that tree makes it
import { writeFileSync } from 'node:fs'
const [tree, out] = process.argv.slice(2)
const { logic } = await import(tree + '/tools/lib/logic.mjs')
const { cutOfBuild } = await import(tree + '/tools/lib/cut-build.mjs')
const { load, close } = await logic()
const { list, problems } = await cutOfBuild(load)
writeFileSync(out, JSON.stringify({ list, problems }, null, 1))
console.log('events', list.events.length, 'lines', list.lines.length, 'beats', list.beats.length, 'frameCount', list.frameCount, 'problems', problems)
await close()
