// scratch, never committed
import { logic } from './tools/lib/logic.mjs'
const { load, close } = await logic()
const L = await load('/src/pages/marketing/layout.ts')
const { boxOf } = await load('/src/shell/layout.ts')
const { layout, height, sections } = L.careersLayout()
const max = height - 1080
const walk = (n, out = []) => { out.push(n); for (const c of n.children ?? []) walk(c, out); return out }
const all = walk(layout)
const show = (n, sc) => { const b = n.box; if (!b) return; console.log(n.id, 'x', Math.round(b[0] / 2), 'to', Math.round((b[0] + b[2]) / 2), 'y', Math.round((b[1] - sc) / 2), 'to', Math.round((b[1] + b[3] - sc) / 2)) }
console.log('height', height, 'max', max, JSON.stringify(sections))
console.log('--- top (px of 960)')
for (const n of all) if (n.box && n.box[1] < 1080 && n.box[1] > 300 && /hero|nav|cta|apply|est|under/i.test(n.id ?? '')) show(n, 0)
console.log('--- last section (px of 960)')
for (const n of all) if (n.box && n.box[1] > max + 300 && n.id) show(n, max)
await close(); process.exit(0)
