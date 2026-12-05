// The door's lap into the boardroom's plates, flown flat: the wing lets him go along the door's circle on its down-table half, up and to the left; he
// is followed blow by blow (every thing a mirror that leaves him the given part of his pace) until he comes to the door's circle again or the road is
// lost. Kept: the roads that strike a plate of the boardroom and come home to a wing head on, on the door's down-table half. Printed: the roads by the
// things they strike, how many throws give each, and of each the one whose nearest two blows lie furthest apart, with every blow's frame.
// node tools/zz-pin_take_6/lap2.mjs [part of pace a blow leaves him] [least head on] [part a plate leaves him]   env ALL (a pattern: every throw whose road matches it is printed), FAST (of each road show the fastest throw whose least gap is this or more), PACES (parts of full, commas), A0 A1 DA (degrees: from, to, between throws), MOST (blows), ONLY (print only the roads home whose least gap is this or more)
import { logic } from '../lib/logic.mjs'
import { makeSim } from '../../pipeline/change002/pinball-sim.mjs'
const { load, close } = await logic()
const L = await load('/src/table/layout.ts')
const g = 8, fps = 60, R = 0.5, Y = L.TIER_Y[0], full = 36
const S = makeSim(L, g, R, fps, () => L.FLIP.rest, 16)
const keep = Number(process.argv[2] ?? 1), headOn = Number(process.argv[3] ?? 0.7), plateKeep = Number(process.argv[4] ?? keep)
const door = L.holdOf('corporate.revolving'), c = door.c, r = door.r, sense = 1
const doorThing = S.thing(0, 'corporate.revolving') ?? null
const f = (p) => p[0].toFixed(2) + ',' + (p[1] - Y).toFixed(2)
const deg = 180 / Math.PI
const mirror = (v, m) => { const d = v[0] * m[0] + v[1] * m[1]; return [v[0] - 2 * d * m[0], v[1] - 2 * d * m[1]] }
// the first moment of a flight of at most T seconds at which his middle comes onto the door's circle from outside
const toDoor = (p, v, T) => {
  const dt = 1 / (fps * 32)
  let was = Math.hypot(p[0] - c[0], p[1] - c[1]) - r
  for (let u = dt; u <= T + dt; u += dt) {
    const q = [p[0] + v[0] * u, p[1] + v[1] * u + 0.5 * g * u * u], d = Math.hypot(q[0] - c[0], q[1] - c[1]) - r
    if (was > 1e-6 && d <= 0) return { T: u, p: q, v: [v[0], v[1] + g * u] }
    was = d
  }
  return null
}
const fly = (th, pace) => {
  let q = [c[0] + r * Math.cos(th), c[1] + r * Math.sin(th)], w = [-Math.sin(th) * pace * sense, Math.cos(th) * pace * sense], t = 0, skip = doorThing
  const rows = []
  for (let i = 0; i <= Number(process.env.MOST ?? 4); i++) {
    const o = S.fly(q, w, 0, t, 1.2, skip)
    const d = i > 0 ? toDoor(q, w, o ? o.T : 1.2) : null
    if (d || (o && o.th.id === 'corporate.revolving')) {
      const e = d ?? o
      const a = Math.atan2(e.p[1] - c[1], e.p[0] - c[0])
      const against = -(e.v[0] * -Math.sin(a) * sense + e.v[1] * Math.cos(a) * sense) / Math.hypot(e.v[0], e.v[1])
      rows.push(['corporate.revolving', t + e.T, e.p, 0])
      return { rows, home: { a, against, pace: Math.hypot(e.v[0], e.v[1]) / full } }
    }
    if (!o) return { rows, lost: 'nothing' }
    t += o.T
    rows.push([o.th.id, t, o.p, Math.acos(Math.min(1, Math.abs(o.v[0] * o.n[0] + o.v[1] * o.n[1]) / Math.hypot(o.v[0], o.v[1]))) * deg])
    if (!['wall', 'post', 'box', 'target'].includes(o.th.kind)) return { rows, lost: o.th.id }
    w = mirror(o.v, o.n).map((x) => x * (o.th.id.includes('.drop.') ? plateKeep : keep)); q = o.p; skip = o.th
  }
  return { rows, lost: 'too many blows' }
}
const kinds = new Map(), lost = new Map(), FAST = Number(process.env.FAST ?? 0), ALL = process.env.ALL ? new RegExp(process.env.ALL) : null
for (const pc of (process.env.PACES ?? '0.6,0.7,0.8,0.9,1').split(',').map(Number)) for (let a = Number(process.env.A0 ?? 0); a < Number(process.env.A1 ?? 360); a += Number(process.env.DA ?? 0.25)) {
  const th = a / deg
  // on the down-table half only, and thrown to the left
  if (Math.sin(th) <= 0) continue
  const o = fly(th, pc * full)
  const plate = o.rows.some((x) => x[0].startsWith('corporate.boardroom.drop'))
  if (!plate) continue
  const sig = o.rows.map((x) => x[0].replace('corporate.', '')).join(' > ')
  if (!o.home) { const key = sig + ' : ' + o.lost; lost.set(key, (lost.get(key) ?? 0) + 1); continue }
  const gaps = o.rows.map((x, i) => (i ? x[1] - o.rows[i - 1][1] : x[1]) * fps)
  o.least = Math.min(...gaps); o.a = a; o.pc = pc; o.gaps = gaps
  const ok = o.home.against >= headOn && Math.sin(o.home.a) > 0
  const key = sig + (ok ? '' : Math.sin(o.home.a) > 0 ? ' (not head on)' : ' (caught on the up-table half)')
  if (ALL && ALL.test(key)) console.log('throw', pc, a.toFixed(3), key, '|', o.gaps.map((x) => x.toFixed(2)).join(' '), '| plate at', f(o.rows[0][2]), 'guide at', f(o.rows[1][2]), '| caught', ((o.home.a * deg + 360) % 360).toFixed(1), o.home.against.toFixed(2), o.home.pace.toFixed(2))
  const k = kinds.get(key) ?? { count: 0, best: null, ok, as: [], pcs: new Set() }
  k.count++; k.as.push(a); k.pcs.add(pc)
  if (!k.best || (FAST ? (o.least >= FAST) > (k.best.least >= FAST) || ((o.least >= FAST) === (k.best.least >= FAST) && (o.least >= FAST ? o.pc > k.best.pc : o.least > k.best.least)) : o.least > k.best.least)) k.best = o
  kinds.set(key, k)
}
for (const [sig, k] of [...kinds].sort((x, y) => (y[1].ok - x[1].ok) || (y[1].best.least - x[1].best.least))) {
  const o = k.best
  if (process.env.ONLY && (!k.ok || o.least < Number(process.env.ONLY))) continue
  console.log(k.ok ? 'HOME' : 'home', 'by', sig, '| throws', k.count, '| let go at degrees', Math.min(...k.as), 'to', Math.max(...k.as), '| paces', [...k.pcs].join(' '), '| least gap', o.least.toFixed(2))
  console.log('   let go at', o.a, 'degrees at', o.pc, 'of full | ' + o.rows.map((x, i) => o.gaps[i].toFixed(2) + ' ' + x[0].replace('corporate.', '') + ' ' + f(x[2]) + (i < o.rows.length - 1 ? ' (' + x[3].toFixed(0) + ')' : '')).join(' | '), '| caught at degrees', ((o.home.a * deg + 360) % 360).toFixed(1), 'against the wing', o.home.against.toFixed(2), 'at', o.home.pace.toFixed(2), 'of full')
}
console.log('LOST:', [...lost].sort((x, y) => y[1] - x[1]).slice(0, 14).map(([k, n]) => n + ' ' + k).join(' ; '))
await close()
