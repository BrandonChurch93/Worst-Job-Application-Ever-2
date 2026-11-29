// node pipeline/change002/arrow-seen.mjs --from 3264 --to 4757 [--every 1] --out /tmp/seen.json [--masks 4476,4548 --dir /tmp/masks] [--under 0.97] [--words]
// For each film frame at 1920 by 1080: the share of the arrow's own pixels that are seen. The scene is posed as the film poses it at the frame's own time (no shutter, no samples).
// The method, and the two lines src/main.ts needs for the run, are told in arrow-seen-lib.mjs. `--masks` writes the two drawings of a frame as one picture: white seen, red the arrow's own that is not seen.
import fs from 'node:fs'
import path from 'node:path'
import { args } from '../../tools/lib/paths.mjs'
import { openSession, renderJob } from '../../tools/lib/capture.mjs'
import { HOOK, hooked, seenHere } from './arrow-seen-lib.mjs'

const a = args()
const from = Number(a.from)
const to = Number(a.to ?? a.from)
const every = Number(a.every ?? 1)
const under = Number(a.under ?? 0.97)
const masks = a.masks ? String(a.masks).split(',').map(Number) : []
const dir = String(a.dir ?? '/tmp/arrow-seen')
if (masks.length) fs.mkdirSync(dir, { recursive: true })
const session = await openSession({ format: 'hd', assets: 'full' })
const rows = []
try {
  if (!(await hooked(session.page))) throw new Error(HOOK)
  await renderJob(session, { kind: 'film', frame: from, tier: 'draft' })
  const pose = (frame) =>
    session.page.evaluate((frame) => {
      const { app } = window.__h
      const { unit, time } = app.filmMoment(frame)
      app.mark(app.film(unit), time)
      const f = app.filmFrame(unit, time)
      app.put(f.frame, f.page, f.pose)
      app.setCamera(f.pose)
    }, frame)
  for (let frame = from; frame <= to; frame += every) {
    await pose(frame)
    const o = { under, mask: masks.includes(frame), whole: false, words: Boolean(a.words) }
    let row = await session.page.evaluate(seenHere, o)
    if (row.cut || row.own === 0) row = await session.page.evaluate(seenHere, { ...o, whole: true })
    row.frame = frame
    if (row.picture) {
      fs.writeFileSync(path.join(dir, `m${String(frame).padStart(6, '0')}-x${row.picture.x}-y${row.picture.y}.png`), Buffer.from(row.picture.url.split(',')[1], 'base64'))
      delete row.picture
    }
    rows.push(row)
    console.log(`frame ${row.frame} own ${row.own} seen ${row.seen} share ${row.share === null ? 'none' : row.share.toFixed(4)}${row.gap === null ? '' : ` gap ${row.gap.toFixed(1)} type ${row.type}`} box ${JSON.stringify(row.box)} ${JSON.stringify(row.front)}`)
  }
} finally {
  await session.close()
  if (a.out) fs.writeFileSync(String(a.out), JSON.stringify(rows))
}
if (session.problems.length) console.log(`problems ${JSON.stringify([...new Set(session.problems)]).slice(0, 600)}`)
