import { logic } from '/home/user/workspace/wjae-chain/tools/lib/logic.mjs'
import { cutOfBuild } from '/home/user/workspace/wjae-chain/tools/lib/cut-build.mjs'
const { load, close } = await logic()
const { list, problems } = await cutOfBuild(load)
const lo = Number(process.argv[2] ?? 2200), hi = Number(process.argv[3] ?? 3300)
const ev = list.events.filter((e) => e.frame >= lo && e.frame <= hi)
console.log(ev.filter((e) => e.name !== 'step').map((e) => `${e.name}@${e.frame} (${Math.round(e.x)},${Math.round(e.y)}) ${e.beat}`).join('\n'))
console.log(JSON.stringify(list.lines.filter((l) => l.first >= lo && l.first <= hi).map((l) => [l.id, l.first, l.last])))
console.log(JSON.stringify(list.beats.filter((b) => b.unit === 'step1' || b.unit === 'step3' || b.unit === 'pinball').map((b) => [b.id, b.first, b.last, b.event])))
console.log('problems', problems)
await close()
