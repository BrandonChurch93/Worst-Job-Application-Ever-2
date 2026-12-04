import fs from 'node:fs'
import path from 'node:path'
import { args } from '../../tools/lib/paths.mjs'
import { openSession, renderJob } from '../../tools/lib/capture.mjs'
const a = args()
const out = String(a.out)
fs.mkdirSync(out, { recursive: true })
if (a.frames) {
  const session = await openSession({ format: 'hd', assets: 'full' })
  try {
    for (const frame of String(a.frames).split(',').map(Number)) {
      const png = await renderJob(session, { kind: 'film', frame, tier: 'draft' })
      fs.writeFileSync(path.join(out, `f${String(frame).padStart(6, '0')}.png`), png)
      console.log(`frame ${frame}`)
    }
  } finally {
    await session.close()
  }
}
if (a.live) {
  for (const step of [1, 2]) {
    const session = await openSession({ format: 'hd', assets: 'web', mode: 'live', query: `&step=${step}` })
    try {
      await session.page.mouse.move(1500, 620)
      await session.page.waitForTimeout(2500)
      fs.writeFileSync(path.join(out, `live${step}-hd.png`), await session.page.screenshot())
      if (String(a.live) === 'phone') {
        await session.page.setViewportSize({ width: 1280, height: 720 })
        await session.page.mouse.move(1000, 420)
        await session.page.waitForTimeout(2500)
        fs.writeFileSync(path.join(out, `live${step}-1280.png`), await session.page.screenshot())
        await session.page.setViewportSize({ width: 390, height: 844 })
        await session.page.mouse.move(300, 470)
        await session.page.waitForTimeout(2500)
        fs.writeFileSync(path.join(out, `live${step}-390.png`), await session.page.screenshot())
      }
      console.log(`live ${step}`, JSON.stringify(session.problems).slice(0, 300))
    } finally {
      await session.close()
    }
  }
}
