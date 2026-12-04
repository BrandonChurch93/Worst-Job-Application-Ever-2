import { readFileSync } from 'node:fs'
import { logic } from '/home/user/workspace/wjae-chain/tools/lib/logic.mjs'
import { cutOfBuild } from '/home/user/workspace/wjae-chain/tools/lib/cut-build.mjs'
const { load, close } = await logic()
const { list, problems } = await cutOfBuild(load)
const disk = JSON.parse(readFileSync('/home/user/workspace/wjae-chain/cut/CUTLIST.json', 'utf8'))
const key = (e) => `${e.frame} ${e.name} ${e.beat}`
const a = disk.events.map(key), b = list.events.map(key)
const A = new Map(), B = new Map()
for (const k of a) A.set(k, (A.get(k) ?? 0) + 1)
for (const k of b) B.set(k, (B.get(k) ?? 0) + 1)
console.log('disk', a.length, 'build', b.length)
console.log('ONLY ON DISK'); for (const [k, n] of A) if ((B.get(k) ?? 0) < n) console.log(' ', k, n - (B.get(k) ?? 0))
console.log('ONLY IN BUILD'); for (const [k, n] of B) if ((A.get(k) ?? 0) < n) console.log(' ', k, n - (A.get(k) ?? 0))
const same = (x, y) => JSON.stringify(x) === JSON.stringify(y)
console.log('lines differ', disk.lines.filter((l, i) => !same(l, list.lines[i])).map((l) => l.id), 'beats differ', disk.beats.filter((l, i) => !same(l, list.beats[i])).map((l) => l.id))
console.log('other keys', Object.keys(disk).filter((k) => !same(disk[k], list[k])))
console.log('problems', problems)
await close()
