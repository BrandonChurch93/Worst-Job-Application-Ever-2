// Change note 004 item 3, measured with no browser: Continue on step 2 against lines 4a and 4b on a keen visit and on one whose crank is turned as fast as the page takes it (0.5 rad a step). Run: node pipeline/change002/shell-continue-fast.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { logic } from '../../tools/lib/logic.mjs'
import { visit } from '../../tools/lib/sound-visit.mjs'
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..') + path.sep
const c = JSON.parse(fs.readFileSync(R + 'config/showcase.json', 'utf8'))
const index = JSON.parse(fs.readFileSync(R + 'public/audio/index.json', 'utf8'))
const row = (id) => index.lines.find((l) => l.id === id)
const { load, close } = await logic()
const fit = (pts) => {
  let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, sxz = 0, syz = 0, sz = 0
  const n = pts.length
  for (const p of pts) { const z = p.x * p.x + p.y * p.y; sx += p.x; sy += p.y; sxx += p.x * p.x; syy += p.y * p.y; sxy += p.x * p.y; sxz += p.x * z; syz += p.y * z; sz += z }
  const A = [[sxx, sxy, sx], [sxy, syy, sy], [sx, sy, n]], B = [sxz, syz, sz]
  const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
  const rep = (k) => A.map((r, i) => r.map((v, j) => (j === k ? B[i] : v)))
  const d = det(A), a = det(rep(0)) / d, b = det(rep(1)) / d, cc = det(rep(2)) / d
  return { x: a / 2, y: b / 2, r: Math.sqrt(cc + (a * a + b * b) / 4) }
}
async function run(mode, circle, crankGag) {
  const owedLog = []
  const seen = { gags: [], pts: [], firstDown: null, grabbedAt: null, steps: 0 }
  const wrap = async (file) => {
    const m = await load(file)
    if (file === '/src/audio/index.ts') return { ...m, makeSound: (o) => {
      const s = m.makeSound(o)
      const owed = s.owed.bind(s)
      s.owed = (page) => { const v = owed(page); const now = s.said().now; const last = owedLog[owedLog.length - 1]; if (!last || last.v !== v || last.page !== page) owedLog.push({ page, v, from: now }); owedLog[owedLog.length - 1].to = now; return v }
      return s
    } }
    if (file === '/src/stage/bots.ts') return { ...m, BotDriver: class extends m.BotDriver {
      st = 'none'
      input(v) {
        if (v.page.id !== 'step2' || v.turning) return super.input(v)
        const g = v.page.gag()
        if (seen.gags[seen.gags.length - 1] !== g) seen.gags.push(g)
        const h = v.page.hint()
        if (mode === 'learn') {
          if (g === crankGag && h && h.down) seen.pts.push({ x: h.x, y: h.y - v.scroll })
          return super.input(v)
        }
        if (g !== crankGag || !h || h.dodge) return super.input(v)
        const hx = h.x, hy = h.y - v.scroll
        if (Math.abs(Math.hypot(hx - circle.x, hy - circle.y) - circle.r) > 1.5) return super.input(v)
        const ang = Math.atan2(hy - circle.y, hx - circle.x)
        if (this.st === 'none') { this.rest = ang; this.st = 'at' }
        if (this.st === 'at') {
          this.x = hx; this.y = hy
          if (h.down) { this.st = 'down'; seen.firstDown = v.time; return { x: hx, y: hy, down: true } }
          return { x: hx, y: hy, down: false }
        }
        if (!h.down) return super.input(v)
        if (seen.grabbedAt === null) seen.grabbedAt = v.time
        seen.steps++
        const a = ang - 0.15 + 0.6
        this.x = circle.x + circle.r * Math.cos(a); this.y = circle.y + circle.r * Math.sin(a)
        return { x: this.x, y: this.y, down: true }
      }
    } }
    return m
  }
  const calls = []
  const v = await visit(wrap, c, 'keen', c.seed, calls)
  return { v, calls, owedLog, seen }
}
const first = await run('learn', null, null)
const crankGag = 'step2.crank'
console.log('gags on step2 (keen):', JSON.stringify(first.seen.gags))
const learn = await run('learn', null, crankGag)
const circle = fit(learn.seen.pts)
console.log(`circle of the grip on the screen from ${learn.seen.pts.length} hints: centre ${circle.x.toFixed(2)}, ${circle.y.toFixed(2)}, radius ${circle.r.toFixed(2)}`)
const f = (x) => (x === undefined || x === null ? 'none' : x.toFixed(3))
for (const [name, r] of [['keen', learn], ['fastest', await run('fast', circle, crankGag)]]) {
  const ev = r.calls.filter((x) => x.event && x.event.page === 'step2').map((x) => ({ at: x.at, name: x.event.name }))
  const at = (n, after = 0) => ev.find((e) => e.name === n && e.at >= after)?.at
  const sign = at('volume-sign'), full = at('crank-full'), run = at('crank-runaway')
  const a = r.v.log.filter((e) => e.line === 'line.step2.crank.0'), b = r.v.log.filter((e) => e.line === 'line.step2.crank.1')
  const sa = a.find((e) => e.what === 'spoken'), sb = b.find((e) => e.what === 'spoken')
  const done = ev.filter((e) => e.name === 'field-done').pop()?.at
  const press = at('button-press', full)
  const owed = r.owedLog.filter((o) => o.page === 'step2' && o.v).map((o) => `${o.from.toFixed(3)} to ${o.to.toFixed(3)}`).join('; ')
  console.log(`${name}: finished ${r.v.finished}; volume-sign ${f(sign)}; first crank-turn ${f(at('crank-turn'))}; crank-runaway ${f(run)}; crank-full ${f(full)} (${f(full - sign)} after the sign)`)
  console.log(`   4a asked ${f(sa?.at)} starts ${f(sa?.start)} ends ${f(sa ? sa.start + row('line.step2.crank.0').seconds : null)}; 4b asked ${f(sb?.at)} starts ${f(sb?.start)} ends ${f(sb ? sb.start + row('line.step2.crank.1').seconds : null)}; other notes ${JSON.stringify([...a, ...b].filter((e) => e.what !== 'spoken').map((e) => [e.line, e.what, e.at, e.why]))}`)
  console.log(`   owed true: ${owed}; stage-out-volume ${f(at('stage-out-volume'))}; last field-done (Continue pressable) ${f(done)}; press ${f(press)}; step3 ${f(r.v.turns.find((t) => t.page === 'step3')?.at)}; fast steps ${r.seen.steps}, grabbed ${f(r.seen.grabbedAt)}`)
}
await close()
