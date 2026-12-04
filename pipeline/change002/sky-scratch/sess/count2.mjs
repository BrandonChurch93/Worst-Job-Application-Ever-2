import fs from 'node:fs'
import { openSession } from '/home/user/workspace/wjae/tools/lib/capture.mjs'
import { cursorMiddle } from '/home/user/workspace/wjae/tools/lib/image.mjs'
const cursorBox = (c) => { const [x, y, size] = cursorMiddle(c); const h = size * 1.5; return [x - h / 2, y - h / 2, h, h] }
const d = JSON.parse(fs.readFileSync('/home/user/workspace/wjae/out/work/captions-g3newhd/g3newhd.json', 'utf8'))
const L = d.captions ?? d.list
const session = await openSession({ format: 'preview', assets: 'web', mode: 'capture' })
const t0 = Date.now()
const rows = []
try {
  for (const k of L) {
    const frames = []; for (let f = k.first; f <= k.last; f++) frames.push(f)
    const st = await session.page.evaluate((fs_) => fs_.map((f) => { const s = window.showcase.filmState(f); return { f, unit: s.unit, c: s.cursor } }), frames)
    const [px, py, pw, ph] = k.panel.box
    let offMeet = 0, meet = 0, tipIn = 0, first = -1, last = -1, off = 0, ball = 0
    for (const s of st) {
      const b = cursorBox(s.c); if (!s.c.onPage) off++; if (s.c.inBall) ball++
      const hit = b[0] < px + pw && b[0] + b[2] > px && b[1] < py + ph && b[1] + b[3] > py
      if (hit && !s.c.onPage) offMeet++; if (hit) { meet++; if (first < 0) first = s.f; last = s.f }
      if (s.c.x >= px && s.c.x <= px + pw && s.c.y >= py && s.c.y <= py + ph) tipIn++
    }
    rows.push({ offMeet, key: k.key, phrase: k.phrase, words: k.words, page: k.page, first: k.first, last: k.last, frames: frames.length, meet, tipIn, hitFirst: first, hitLast: last, off, ball, unit: st[0].unit, box: k.panel.box })
  }
} finally { await session.close() }
fs.writeFileSync('/tmp/sess/count2.json', JSON.stringify(rows, null, 1))
console.log('secs', ((Date.now() - t0) / 1000).toFixed(1), 'phrases', rows.length, 'frames', rows.reduce((a, r) => a + r.frames, 0), 'meet', rows.reduce((a, r) => a + r.meet, 0), 'phrases with a meeting', rows.filter((r) => r.meet).length)
for (const r of rows) if (r.meet) console.log(r.key, r.phrase, JSON.stringify(r.words), `${r.meet}/${r.frames}`, 'tip inside', r.tipIn, 'frames', r.hitFirst, r.hitLast, 'ball', r.ball, 'of them off the page', r.offMeet)
