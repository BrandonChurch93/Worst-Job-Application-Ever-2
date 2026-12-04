const R = process.env.R ?? '/tmp/p18/'
const { openSession, renderJob } = await import(R + 'tools/lib/capture.mjs')
const fs = await import('node:fs')
const tag = process.argv[2]
const s = await openSession({ format: 'preview', assets: 'full' })
const draw = async (name, f) => { fs.writeFileSync(`/tmp/sess/K/${tag}${name}-f${f}.png`, await renderJob(s, { kind: 'film', frame: f, tier: 'draft' })); console.log('FRAME', tag + name, f) }
await draw('a', 7279)
await draw('x', 9562)
await draw('b', 7279)
console.log('LAMPS', await s.page.evaluate(() => { let n = 0; globalThis.__root.traverse((o) => { if (o.isLight && /^emitter-/.test(o.name)) { o.visible = false; n++ } }); return n }))
await draw('c', 7279)
await s.page.evaluate(() => { globalThis.__root.traverse((o) => { if (o.isLight && /^emitter-/.test(o.name)) o.visible = true }) })
const n = await s.page.evaluate(() => { const l = []; globalThis.__root.traverse((o) => { if (o.isMesh && o.renderOrder === -1000000) l.push(o) }); globalThis.__slab = l; return l.map((o) => [o.visible, o.parent?.visible, o.material.type || 'multi', o.position.z]) })
console.log('SLABS', JSON.stringify(n))
for (let i = 0; i < n.length; i++) {
  if (!n[i][0]) continue
  await s.page.evaluate((i) => { globalThis.__slab[i].visible = false }, i)
  await draw('d' + i, 7279)
  await s.page.evaluate((i) => { globalThis.__slab[i].visible = true }, i)
}
await s.close()
process.exit(0)
