import { openSession, renderJob } from '../../tools/lib/capture.mjs'
const session = await openSession({ format: 'hd', assets: 'full' })
try {
  await renderJob(session, { kind: 'film', frame: 4520, tier: 'draft' })
  const out = await session.page.evaluate(() => {
    const { app } = window.__h
    const rows = []
    app.view.scene.traverse((o) => {
      const u = o.userData
      if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return
      const s = `${u.shape ?? ''}|${u.part ?? ''}|${o.name}|${o.type}|${o.constructor.name}|vis ${o.visible}|${JSON.stringify(Object.keys(u))}`
      if (/sign|type/i.test(s)) rows.push(s + (u.id ? `|id ${u.id}` : '') + (o.text ? `|text ${String(o.text).slice(0, 20)}` : ''))
    })
    return rows
  })
  console.log(out.join('\n'))
} finally { await session.close() }
