const R = process.env.R ?? '/tmp/p18/'
const { openSession, renderJob } = await import(R + 'tools/lib/capture.mjs')
const fs = await import('node:fs')
const tag = process.argv[2], seq = process.argv.slice(3).map(Number)
const s = await openSession({ format: 'preview', assets: 'full', query: process.env.Q ? '&' + process.env.Q : '' })
const read = () => s.page.evaluate(() => { const r = globalThis.__r, far = []; globalThis.__root?.traverse((o) => { if (o.name === 'beyond' || o.userData?.beyond) far.push(o.visible) }); return { made: globalThis.__made ?? 0, gone: globalThis.__gone ?? 0, geo: r?.info.memory.geometries, tex: r?.info.memory.textures, prog: r?.info.programs?.length } })
for (const [i, f] of seq.entries()) { fs.writeFileSync(`/tmp/sess/K/${tag}${i}-f${f}.png`, await renderJob(s, { kind: 'film', frame: f, tier: 'draft' })); console.log('FRAME', tag + i, f, JSON.stringify(await read())) }
console.log('LEAK', JSON.stringify(await s.page.evaluate(() => globalThis.__leak ?? null)))
console.log('PROBLEMS', s.problems.length, JSON.stringify(s.problems.slice(0, 6)))
await s.close()
process.exit(0)
