import fs from 'node:fs'
import { openSession, renderJob } from '/home/user/workspace/wjae/tools/lib/capture.mjs'
const out = process.argv[2]
const seqs = JSON.parse(process.argv[3])
fs.mkdirSync(out, { recursive: true })
for (const seq of seqs) {
  const t0 = Date.now()
  const session = await openSession({ format: process.env.FORMAT || "preview", assets: "web", mode: "capture" })
  try {
    for (const frame of seq) {
      const png = await renderJob(session, { kind: 'film', frame, tier: process.env.TIER || "draft" })
      fs.writeFileSync(`${out}/s${seq[0]}n${seq.length}-f${frame}.png`, png)
    }
    console.log(`session ${JSON.stringify(seq)} ${((Date.now() - t0) / 1000).toFixed(1)} s problems ${JSON.stringify(session.problems)}`)
  } finally {
    await session.close()
  }
}
