const [rootOn, rootOff] = process.argv.slice(2)
const mk = async (root) => {
  const { logic } = await import(root + '/tools/lib/logic.mjs')
  const { load, close } = await logic()
  const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
  const { pages } = await load('/src/pages/index.ts')
  return { make: () => new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') }), close }
}
const A = await mk(rootOn), B = await mk(rootOff)
const on = A.make(), off = B.make(), same = B.make()
const FIRST = 4020
const pick = (st) => { const { s, m } = st['save']().page; const b = m.balls[0]; return JSON.stringify([b && [b.x, b.y, b.vx, b.vy].map((v) => Math.round(v * 1e6) / 1e6), s.roll, s.over ?? null]) }
const frames = [...Array.from({ length: 17 }, (_, i) => 6213 + i), 6057, 6058, 6059, 6060, 6061, 6062, 6063, 6064, 6065, 5000, 5500, 5800]
let eqShift = 0, eqSame = 0
for (const f of frames.sort((a, b) => a - b)) {
  on.seek((f - FIRST) / 60); off.seek((f - 42 - FIRST) / 60); same.seek((f - FIRST) / 60)
  const a = pick(on), b = pick(off), c = pick(same)
  if (a === b) eqShift++
  if (a === c) eqSame++
  console.log(f, 'film', f + 738, 'on=off42', a === b, 'on=off', a === c)
}
console.log('frames', frames.length, 'equal to key off 42 frames earlier', eqShift, 'equal to key off same frame', eqSame)
await A.close(); await B.close()
