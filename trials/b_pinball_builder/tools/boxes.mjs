const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const L = await load('/src/table/page.ts').catch(() => null)
const m = await load(process.argv[3])
const { boxOf } = await load('/src/shell/layout.ts')
const { PAGE_H, OUTLET, BALL } = await load('/src/table/layout.ts')
const tree = m.buildLayout('a')
const ids = []
const walk = (n) => { if (n.id) ids.push(n.id); for (const c of n.children ?? []) walk(c) }
walk(tree)
const last = PAGE_H - 1080
console.log('PAGE_H', PAGE_H, 'lastScroll', last, 'outlet', OUTLET.x * BALL, OUTLET.y * BALL - last, 'ring', OUTLET.ring * BALL)
for (const id of ids) { const b = boxOf(tree, id); if (b.y >= last - 50) console.log(id, Math.round(b.x), Math.round(b.y - last), Math.round(b.w), Math.round(b.h)) }
await close()
