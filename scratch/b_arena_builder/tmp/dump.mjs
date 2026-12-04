import fs from 'node:fs'
import { openSession } from '/home/user/workspace/wjae/tools/lib/capture.mjs'
import { sources } from '/home/user/workspace/wjae/tools/lib/film-render.mjs'
const F = Number(process.argv[2])
const session = await openSession({ format: 'hd', assets: 'full' })
try {
  await sources.film.draw(session.page, F, 'draft', 'beauty')
  const d = await session.page.evaluate(() => globalThis.__dump || null)
  fs.writeFileSync(`/tmp/dump-${F}.json`, JSON.stringify(d))
  console.log('dump', d ? d.length : 'none')
} finally { await session.close() }
