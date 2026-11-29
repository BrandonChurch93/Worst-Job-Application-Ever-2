// node pipeline/change002/step2-arrow-live.mjs [--format preview|hd] [--out /tmp/arrow-live.json] [--dir /tmp/arrow-live] [--speed 10] [--under 0.97]
// Step 2 on the live site at 960 by 540 (`preview`) or 1920 by 1080 (`hd`) with a real pointer (the site pack's visitor, real mouse and key events), stepped a sixtieth at a time.
// As each machine stands open the visitor's hand is taken for a while and the mouse is moved slowly (`--speed` px of the 1920 page a step) along lines across its blocks:
// the dial; the lever, the reels and the STOP buttons; the sign, the level bars and the crank. Then the visitor turns the crank until it runs away, and from then on the mouse is left where it is, so the handle strikes the arrow.
// At every step the share of the arrow's own pixels that are seen is measured as arrow-seen-lib.mjs tells (it needs the same two lines in src/main.ts for the run).
// Written: every step with its share, the lowest share of each line and what stood in front, and pictures of the site: the lowest step of each machine and the struck arrow half a second after the blow.
import fs from 'node:fs'
import path from 'node:path'
import { args } from '../../tools/lib/paths.mjs'
import { openSession } from '../../tools/lib/capture.mjs'
import { logic } from '../../tools/lib/logic.mjs'
import { makeVisitor, VISITOR } from '../../tools/lib/pack-site.mjs'
import { HOOK, hooked, seenHere } from './arrow-seen-lib.mjs'

const a = args()
const dir = String(a.dir ?? '/tmp/arrow-live')
const speed = Number(a.speed ?? 10)
const under = Number(a.under ?? 0.97)
fs.mkdirSync(dir, { recursive: true })

const { load, close } = await logic()
const { DIAL, SLOT, CRANK, scaleOf } = await load('/src/pages/step2/layout.ts')
await close()
const on = (i, x, y) => ({ x: scaleOf(i).x(x), y: scaleOf(i).y(y) })
const K = [0, 1, 2].map((i) => scaleOf(i).k)
const dial = on(0, DIAL.cx, DIAL.cy)
const dr = DIAL.r * K[0]
const sl = { a: on(1, SLOT.x, SLOT.y), b: on(1, SLOT.x + SLOT.w, SLOT.y + SLOT.h), lever: on(1, SLOT.leverX, SLOT.pivotY), stop: on(1, SLOT.reelX(0), SLOT.stopY + SLOT.stopH / 2), reel: on(1, SLOT.reelX(1) + SLOT.reelW / 2, SLOT.y) }
const signW = 10 * CRANK.segW + 9 * CRANK.segGap
const cr = { sign: on(2, CRANK.segX, CRANK.signY), signEnd: on(2, CRANK.segX + signW, CRANK.signY + CRANK.signH), bars: on(2, CRANK.segX, CRANK.segY), barsEnd: on(2, CRANK.segX + signW, CRANK.segY + CRANK.segH), hub: on(2, CRANK.hx, CRANK.hy) }
const mid = (p, q) => (p + q) / 2
// The lines of each machine, in px of the 1920 page: each from a place on bare page, across the blocks, to bare page again.
const LINES = {
  'step2.dial': [
    ['dial, left to right through its middle', dial.x - dr - 90, dial.y, dial.x + dr + 90, dial.y],
    ['dial, from above left to below right', dial.x - dr - 40, dial.y - dr - 60, dial.x + dr + 40, dial.y + dr + 60],
    ['dial, from below left to above right', dial.x - dr - 40, dial.y + dr + 60, dial.x + dr + 40, dial.y - dr - 60]
  ],
  'step2.slot': [
    ['reels, left to right through their middle and on over the lever', sl.a.x - 90, mid(sl.a.y, sl.b.y), sl.lever.x + 90, mid(sl.a.y, sl.b.y)],
    ['STOP buttons, right to left along their row', sl.b.x + 90, sl.stop.y, sl.a.x - 90, sl.stop.y],
    ['middle reel and its STOP, from above to below', sl.reel.x, sl.a.y - 80, sl.reel.x, sl.stop.y + 90],
    ['reels and STOP buttons, from above left to below right', sl.a.x - 60, sl.a.y - 60, sl.b.x + 60, sl.stop.y + 80]
  ],
  'step2.crank': [
    ['sign, left to right through its middle', cr.sign.x - 100, mid(cr.sign.y, cr.signEnd.y), cr.signEnd.x + 90, mid(cr.sign.y, cr.signEnd.y)],
    ['level bars, right to left through their middle', cr.barsEnd.x + 90, mid(cr.bars.y, cr.barsEnd.y), cr.bars.x - 100, mid(cr.bars.y, cr.barsEnd.y)],
    ['sign and bars, from above to below near their left end', cr.sign.x + 60, cr.sign.y - 90, cr.sign.x + 60, cr.barsEnd.y + 90],
    ['sign and bars, from above left to below right', cr.sign.x - 80, cr.sign.y - 60, cr.sign.x + 320, cr.barsEnd.y + 80],
    ['crank, left to right through its hub', cr.hub.x - 140, cr.hub.y, cr.hub.x + 200, cr.hub.y],
    ['crank, from above to below through its hub', cr.hub.x, cr.hub.y - 150, cr.hub.x, cr.hub.y + 140]
  ]
}
// How long after a machine's gag is reached its lines begin, in steps: the machine has come out of the page by then.
const WAIT = 100

const format = String(a.format ?? 'preview')
const session = await openSession({ format, assets: 'web', mode: 'live', query: '&clock=steps&step=2' })
const k = format === 'hd' ? 1 : 0.5
const rows = []
const lines = []
const tell = (dt) =>
  session.page.evaluate((d) => {
    if (d > 0) window.liveRun.advance(d, true)
    const t = window.liveRun.told()
    return { time: t.time, pageTime: t.pageTime, page: t.page, gags: t.gags, finished: t.finished, turning: t.turning, scroll: t.scroll, hint: t.hint, hero: t.hero, hits: t.hits }
  }, dt)
const send = async (act) => {
  if (act.move) await session.page.mouse.move(act.move[0], act.move[1])
  else if (act.down) await session.page.mouse.down({ button: act.down })
  else if (act.up) await session.page.mouse.up({ button: act.up })
  else if (act.wheel) await session.page.mouse.wheel(0, act.wheel)
  else if (act.press) await session.page.keyboard.press(act.press)
}
const measure = async () => {
  await session.page.evaluate(() => window.__h.live())
  let row = await session.page.evaluate(seenHere, { under, mask: false, whole: false })
  if (row.cut || row.own === 0) row = await session.page.evaluate(seenHere, { under, mask: false, whole: true })
  return row
}
const picture = async (name) => {
  const shot = await session.page.evaluate(() => window.liveRun.state())
  fs.writeFileSync(path.join(dir, `${name}.png`), Buffer.from(shot.png.split(',')[1], 'base64'))
}
try {
  if (!(await hooked(session.page))) throw new Error(HOOK)
  const v = makeVisitor(k, VISITOR, null)
  let t = await tell(0)
  const done = new Set()
  let since = 0
  let last = null
  let struck = -1
  let stay = false
  for (let i = 0; i < 60 * 150; i++) {
    if (t.page !== 'step2') break
    const gag = t.gags.at(-1) ?? null
    since = gag === last ? since + 1 : 0
    last = gag
    if (gag && LINES[gag] && !done.has(gag) && since >= WAIT) {
      done.add(gag)
      for (const act of v.end()) await send(act)
      for (const [name, x0, y0, x1, y1] of LINES[gag]) {
        const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / speed)
        const line = { gag, name, steps: 0, least: 1, at: null, front: {} }
        for (let j = 0; j <= n && t.page === 'step2' && (t.gags.at(-1) ?? null) === gag; j++) {
          const x = x0 + ((x1 - x0) * j) / n
          const y = y0 + ((y1 - y0) * j) / n
          await session.page.mouse.move(x * k, (y - t.scroll) * k)
          t = await tell(1 / 60)
          if (j < 12) continue
          const m = await measure()
          const row = { time: t.pageTime, gag, line: name, mouse: [Math.round(x), Math.round(y)], hero: t.hero, own: m.own, seen: m.seen, share: m.share, front: m.front }
          rows.push(row)
          line.steps++
          for (const [what, count] of Object.entries(m.front)) line.front[what] = (line.front[what] ?? 0) + count
          if (m.share !== null && m.share < line.least) {
            line.least = m.share
            line.at = row.mouse
            if (m.share < under) await picture(`${gag}-${lines.length}`)
          }
        }
        lines.push(line)
        console.log(`LINE ${gag} | ${name} | steps ${line.steps} | least ${line.least.toFixed(4)} at ${JSON.stringify(line.at)} | ${JSON.stringify(line.front)}`)
      }
    }
    if (t.hint && t.hint.dodge && struck < 0) stay = true
    if (!stay) for (const act of v.act(t)) await send(act)
    t = await tell(1 / 60)
    if (struck < 0 && t.hits.some((h) => h.name === 'flatten')) struck = 0
    if (struck >= 0 && struck <= 150) {
      const m = await measure()
      rows.push({ time: t.pageTime, gag, line: 'struck', after: struck, hero: t.hero, own: m.own, seen: m.seen, share: m.share, front: m.front })
      if (struck === 15 || struck === 30 || struck === 60 || struck === 120) await picture(`struck-${struck}`)
      if (struck % 10 === 0) console.log(`STRUCK +${struck} steps | hero ${JSON.stringify(t.hero)} | own ${m.own} seen ${m.seen} share ${m.share === null ? 'none' : m.share.toFixed(4)} ${JSON.stringify(m.front)}`)
      struck++
    }
    if (struck > 150) break
  }
  const after = rows.filter((r) => r.line === 'struck' && r.share !== null)
  if (after.length) {
    const low = after.reduce((p, q) => (q.share < p.share ? q : p))
    console.log(`STRUCK least ${low.share.toFixed(4)} at +${low.after} steps ${JSON.stringify(low.front)} of ${after.length} steps`)
  } else console.log('STRUCK never')
} finally {
  await session.close()
  fs.writeFileSync(String(a.out ?? path.join(dir, 'arrow-live.json')), JSON.stringify({ lines, rows }))
}
if (session.problems.length) console.log(`problems ${JSON.stringify([...new Set(session.problems)]).slice(0, 600)}`)
process.exit(0)
