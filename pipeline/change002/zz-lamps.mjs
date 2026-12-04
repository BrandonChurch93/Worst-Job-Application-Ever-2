import { args } from '../../tools/lib/paths.mjs'
import { openSession, renderJob } from '../../tools/lib/capture.mjs'

const a = args()
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
try {
  for (const frame of String(a.frames).split(',').map(Number)) {
    await renderJob(session, { kind: 'film', frame, tier: 'draft' })
    console.log(`frame ${frame} ${JSON.stringify(await session.page.evaluate(() => {
      const out = []
      for (const sc of globalThis.__scenes ?? []) sc.traverse((o) => { if (o.isPointLight && o.intensity > 0) out.push({ name: o.name, page: [Math.round(o.position.x + 960), Math.round(540 - o.position.y), Math.round(o.position.z)], power: +o.intensity.toFixed(2), reach: Math.round(o.distance), colour: o.color.toArray().map((v) => +v.toFixed(2)) }) })
      return out
    }))}`)
  }
} finally {
  await session.close()
}
