import { it } from 'vitest'
import { writeFileSync } from 'node:fs'
import { ARENA, PAGE, PANES } from '../src/arena/layout'
import { CUT, halfAt, landed, paneCuts, pillarCuts, stumpRubble } from '../src/arena/wounds/cuts'
import { HOLES, SLAM_AT, rubbleOf, slamFront, slamNear, slamPlates, slamRubble, trench, trenchRubble, wedgesOf, type Lump, type Wedge } from '../src/arena/wounds/plan'
import { fightPoseAt, FIGHT } from '../src/boss/fight/choreo'
import { toPage } from '../src/cursor/stand/rig'
import { CUE } from '../src/boss/film/cues'

interface Thing { kind: string; x: number; y: number; r: number; high: number; from: number }
it('counts', () => {
  const T: Thing[] = []
  const foot = HOLES.findIndex((o) => o.kind === 'slam')
  const plate = (kind: string, w: Wedge, from: number): void => {
    const run = w.long * Math.cos(w.tip), top = w.long * Math.sin(w.tip) + w.thick
    for (const k of [0, 0.5, 1]) T.push({ kind, x: w.x - Math.cos(w.out) * run * k + PAGE.w / 2, y: PAGE.h / 2 - (w.y - Math.sin(w.out) * run * k), r: w.wide / 2, high: top, from })
  }
  const lump = (kind: string, l: Lump): void => { if (l.gone === undefined) T.push({ kind, x: l.x + PAGE.w / 2, y: PAGE.h / 2 - l.y, r: l.size / 2, high: l.size * Math.max(l.flat, 0.5), from: l.born + l.air * 60 }) }
  HOLES.forEach((o, n) => { for (const w of wedgesOf(o, n)) plate('hole plate', w, o.born); for (const l of rubbleOf(o, n)) lump('hole lump', l) })
  if (foot >= 0) {
    for (const w of slamPlates(foot)) plate('slam plate', w, SLAM_AT.frame)
    for (const w of slamFront(foot)) plate('slam front plate', w, SLAM_AT.frame)
    for (const l of slamRubble(foot)) lump('slam lump', l)
    for (const l of slamNear(foot)) lump('slam chip', l)
  }
  for (const l of trenchRubble(trench())) lump('trench lump', l)
  const side = ARENA.pillar.side
  for (const c of pillarCuts()) {
    for (const l of stumpRubble(c)) lump('stump lump', l)
    T.push({ kind: 'stump', x: c.x + PAGE.w / 2, y: PAGE.h / 2 - c.y, r: side * 0.7, high: c.waist, from: c.born })
    const at = halfAt(c, landed(c) + 1)
    for (let k = 0; k <= 1; k += 0.25) T.push({ kind: 'fallen half', x: at.x + Math.cos(c.dir) * c.long * k + PAGE.w / 2, y: PAGE.h / 2 - (at.y + Math.sin(c.dir) * c.long * k), r: side / 2, high: side, from: c.born })
  }
  for (const c of paneCuts()) {
    const p = PANES[c.index]!, mid = (p.y0 + p.y1) / 2
    c.rail.forEach((rail, stage) => { const from = stage === 0 ? c.shot : c.blown; if (stage === 0 && c.blown < 1e9) return; for (const t of rail) T.push({ kind: 'rail shard', x: p.x, y: mid - t.s, r: t.w / 2, high: t.high, from }) })
  }
  const tall = T.filter((t) => t.high > 10)
  const UP = Math.PI / 2 - 0.698
  const by: Record<string, number> = {}
  const who: Record<string, { n: number; a: number; b: number; m: number; last?: number }> = {}
  let frames = 0, hit = 0, hitLow = 0, hitMoving = 0, hitLowMoving = 0, none = 0
  const lines: string[] = []
  let was: { x: number; y: number } | null = null
  for (let f = CUE.ROUND2; f < CUE.FALL; f++) {
    const p = fightPoseAt(f)
    if (!p) { none++; was = null; continue }
    frames++
    const moving = was ? Math.hypot(p.x - was.x, p.y - was.y) > 2.5 : false
    was = { x: p.x, y: p.y }
    let any = false, low = false, worst = ''
    for (const ft of p.feet) {
      const c = toPage({ ...p, rise: 1, tip: UP }, ft[0], ft[1], 0)
      for (const t of tall) {
        if (t.from > f) continue
        const d = Math.hypot(c.x - t.x, c.y - t.y) - t.r
        if (d >= 20) continue
        any = true
        const under = c.z < t.high
        if (under) { low = true; by[t.kind] = (by[t.kind] ?? 0) + 1; const key = `${t.kind} (${t.x.toFixed(0)}, ${t.y.toFixed(0)}) high ${t.high.toFixed(0)} from ${t.from.toFixed(0)}`; const g = (who[key] ??= { n: 0, a: f, b: f, m: 0 }); if (g.last !== f) { g.n++; g.last = f; if (moving) g.m++ } g.b = f; worst = `${t.kind} at (${t.x.toFixed(0)}, ${t.y.toFixed(0)}) high ${t.high.toFixed(0)}, foot (${c.x.toFixed(0)}, ${c.y.toFixed(0)}) up ${c.z.toFixed(0)}, ${Math.max(0, d).toFixed(0)} px off` }
      }
    }
    if (any) { hit++; if (moving) hitMoving++ }
    if (low) { hitLow++; if (moving) hitLowMoving++; lines.push(`${f}${moving ? ' moving' : ''}: ${worst}`) }
  }
  writeFileSync('/tmp/zz.txt', [`fight ${FIGHT.from}-${FIGHT.until}; frames with a pose ${frames}, without ${none}; things ${T.length}, over 10 high ${tall.length}`, `foot within 20 px of a thing over 10 high (any foot height): ${hit} frames, of them moving ${hitMoving}`, `the same with the foot lower than the thing's top: ${hitLow} frames, of them moving ${hitLowMoving}`, JSON.stringify(by), ...Object.entries(who).sort((x, y) => x[1].a - y[1].a).map(([k, g]) => `${k}: ${g.n} frames (${g.m} moving), ${g.a}-${g.b}`)].join('\n'))
})
