import fs from 'node:fs'
const [rootOn, rootOff, outFile, from, to, shiftArg] = process.argv.slice(2)
const mk = async (root) => {
  const { logic } = await import(root + '/tools/lib/logic.mjs')
  const { load, close } = await logic()
  const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
  const { pages } = await load('/src/pages/index.ts')
  const { config } = await load('/src/config.ts')
  const make = () => new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
  return { make, close, fps: config.film.fps, unit: config.film.units.find((u) => u.id === 'pinball').seconds }
}
const A = await mk(rootOn)
const B = await mk(rootOff)
const on = A.make(), same = B.make(), late = B.make()
const shift = Number(shiftArg ?? 42)
const near = (x, y) => Math.abs(x - y) <= 1e-6 * (1 + Math.abs(x))
const walk = (x, y, path, out) => {
  if (typeof x === 'number' && typeof y === 'number') { if (!(near(x, y) || (Number.isNaN(x) && Number.isNaN(y)))) out.add(path); return }
  if (x === null || y === null || typeof x !== 'object' || typeof y !== 'object') { if (x !== y) out.add(path); return }
  if (Array.isArray(x)) { if (!Array.isArray(y) || x.length !== y.length) { out.add(path); return } for (let i = 0; i < x.length; i++) walk(x[i], y[i], path, out); return }
  for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) { if (!(k in x) || !(k in y)) { if (x[k] !== undefined || y[k] !== undefined) out.add(path) } else walk(x[k], y[k], path, out) }
}
const diff = (a, b) => {
  const out = new Set()
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (k !== 'list' && k !== 'time') walk(a[k], b[k], '#' + k, out)
  const ma = new Map(a.list.map((s) => [s.id, s])), mb = new Map(b.list.map((s) => [s.id, s]))
  for (const [id, s] of ma) { if (!mb.has(id)) out.add('-' + id); else walk(s, mb.get(id), id, out) }
  for (const id of mb.keys()) if (!ma.has(id)) out.add('+' + id)
  if (out.size === 0 && a.list.some((s, i) => s.id !== b.list[i].id)) out.add('#order')
  return [...out].sort()
}
const w = fs.createWriteStream(outFile)
for (let R = Number(from); R <= Number(to); R++) for (let q = 0; q < 4; q++) {
  const t = R / A.fps + (q + 0.5) / 4 / A.fps
  const f = on.frameAt(t)
  const d0 = diff(f, same.frameAt(t))
  const d1 = R >= shift ? diff(f, late.frameAt(t - shift / A.fps)) : ['#none']
  const card = f.list.filter((s) => /^(result|go)/.test(s.id)).map((s) => s.id)
  const g = same.frameAt(t)
  const pick = (x) => JSON.stringify(x.list.filter((k) => /^(result|go)/.test(k.id)))
  w.write(JSON.stringify({ at: R + '.' + q, n: f.list.length, card: card.length, cardExact: pick(f) === pick(g), curExact: JSON.stringify(f.cursor) === JSON.stringify(g.cursor), same: d0, late: d1 }) + '\n')
}
w.end()
console.log('unit on', A.unit, 'unit off', B.unit)
await A.close(); await B.close()
