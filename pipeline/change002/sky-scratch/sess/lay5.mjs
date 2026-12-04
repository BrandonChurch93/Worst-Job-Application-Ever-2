import { logic } from '/tmp/p18/tools/lib/logic.mjs'
const { load, close } = await logic()
const L = await load('/src/pages/step5/layout.ts')
const P = await load('/src/shell/parts.ts')
console.log('LEFT', P.LEFT, 'RIGHT', P.RIGHT, 'SCREEN_H', P.SCREEN_H, 'COLUMN', L.COLUMN, 'RIGHT_X', L.RIGHT_X, 'TOP', L.TOP, 'BOTTOM', L.BOTTOM)
const tree = L.makeLayout()
const walk = (n, d) => { if (d <= 2 || /^(metrics|wait|letter|accept|share|stamp)/.test(n.id ?? '')) console.log(' '.repeat(d), n.id, n.role ?? n.kind ?? '', JSON.stringify((n.box ?? []).map((v) => Math.round(v * 10) / 10)), n.states ? JSON.stringify(n.states) : ''); for (const c of n.children ?? []) walk(c, d + 1) }
walk(tree, 0)
await close()
