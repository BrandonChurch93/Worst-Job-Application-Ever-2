// Draw tool of pin_pose_1: stills of the arrow's acts on a still ball, through the scratch hook sheet-hook.patch (applied by hand, never committed) and `npx vite build`.
// node src/scenes/pinball/kit/poses-1-sheet/stills.mjs --ids pin-pose.a5.333.954,pin-pose.a5.200.954 --out /tmp/pose
import fs from 'node:fs'
import path from 'node:path'
import { args } from '../../../../../tools/lib/paths.mjs'
import { openSession, readCanvas } from '../../../../../tools/lib/capture.mjs'
const a = args()
const ids = String(a.ids).split(',')
const out = String(a.out)
fs.mkdirSync(out, { recursive: true })
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
try {
  for (const id of ids) {
    await session.page.evaluate(async ([sheet, t]) => {
      window.showcase.setDiagnostic('beauty')
      await window.showcase.renderStill({ page: 'pinball', camera: 'sheet', tier: t, sheet })
    }, [id, String(a.tier ?? 'draft')])
    fs.writeFileSync(path.join(out, `${id}.png`), await readCanvas(session.page))
    console.log('drew', id)
  }
} finally {
  await session.close()
}
process.exit(0)
