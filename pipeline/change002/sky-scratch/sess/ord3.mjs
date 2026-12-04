const R = process.env.R ?? '/tmp/p18/'
const { openSession, renderJob } = await import(R + 'tools/lib/capture.mjs')
const fs = await import('node:fs')
const names = process.argv.slice(2)
const s = await openSession({ format: 'preview', assets: 'full' })
const draw = async (tag, f) => { fs.writeFileSync(`/tmp/sess/K/${tag}-f${f}.png`, await renderJob(s, { kind: 'film', frame: f, tier: 'draft' })); console.log('FRAME', tag, f) }
await draw('zh0', 7279)
await draw('zh1', 9562)
await draw('zh2', 7279)
for (const [i, n] of names.entries()) {
  const got = await s.page.evaluate((n) => {
    let r = globalThis.__root
    while (r.parent) r = r.parent
    const list = []
    r.traverse((o) => { if (o.name === n) list.push(o) })
    globalThis.__hid = list.map((o) => [o, o.visible])
    for (const o of list) Object.defineProperty(o, 'visible', { get: () => false, set: () => {}, configurable: true })
    return list.length
  }, n)
  await draw(`zhH${i}`, 7279)
  await s.page.evaluate(() => { for (const [o, v] of globalThis.__hid) Object.defineProperty(o, 'visible', { value: v, writable: true, configurable: true, enumerable: true }) })
  console.log('HID', i, n, got)
}
await s.close()
process.exit(0)
