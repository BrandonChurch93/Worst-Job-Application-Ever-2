const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const c = await load('/src/config.ts')
console.log(Object.keys(c).join(' '))
for (const p of [3180, 3223, 3391, 3396, 3397, 3400]) console.log('played', p, 'source', c.sourceFrame(p, true), 'own', c.ownFrame ? (() => { try { return JSON.stringify(c.ownFrame(p)) } catch (e) { return String(e).slice(0, 80) } })() : '')
try { console.log('unitStart pinball', c.unitStart('pinball'), 'filmStart', c.filmStart?.('pinball')) } catch (e) { console.log(String(e).slice(0, 200)) }
await close()
