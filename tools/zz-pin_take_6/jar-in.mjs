// The way into the glass case (corporate.beach), flown: from HQ's revolving door (every place of its circle, the throw along the circle), from the two
// slingshots (every place of the face, every kick within the cone) and from the right flipper's reach, by the take's own flight law, mirrors on all
// that is no kicker, up to two turns: every road that meets the case, with the pane it meets, where, his pace and how steeply he comes
// (degrees off the pane's square: 0 is square on).
// node tools/zz-pin_take_6/jar-in.mjs [pace, of full] [most degrees off square: lists the roads onto the left pane's glass no steeper than this]
import { logic } from '../lib/logic.mjs'
import { makeSim } from '../../pipeline/change002/pinball-sim.mjs'
const { load, close } = await logic()
const L = await load('/src/table/layout.ts')
const g = 8, fps = 60, R = 0.5, Y = L.TIER_Y[0], full = 36
const S = makeSim(L, g, R, fps, () => L.FLIP.rest, 16)
const pace = Number(process.argv[2] ?? 0.8) * full
const door = L.holdOf('corporate.revolving')
const f = (p) => p[0].toFixed(2) + ',' + (p[1] - Y).toFixed(2)
const found = []
const road = (from, p0, v0, skip0) => {
  let p = p0, v = v0, skip = skip0, t = 0
  const seen = []
  for (let i = 0; i < 3; i++) {
    const h = S.fly(p, v, 0, t, 1.2, skip)
    if (!h) return
    t += h.T
    const d = h.v[0] * h.n[0] + h.v[1] * h.n[1]
    const off = Math.acos(Math.min(1, Math.abs(d) / Math.hypot(h.v[0], h.v[1]))) * 180 / Math.PI
    if (h.th.id === 'corporate.beach') { found.push({ from, seen: seen.join(' > '), pane: Math.abs(h.n[0]) > 0.9 ? (h.n[0] < 0 ? 'left' : 'right') : Math.abs(h.n[1]) > 0.9 ? (h.n[1] > 0 ? 'near' : 'far') : 'corner', at: f(h.p), off, pace: Math.hypot(h.v[0], h.v[1]) / full, frames: t * fps }); return }
    if (h.th.kind === 'sling' || h.th.kind === 'flipper') return
    seen.push(h.th.id)
    v = [h.v[0] - 2 * d * h.n[0], h.v[1] - 2 * d * h.n[1]]
    p = h.p
    skip = h.th
  }
}
for (let a = 0; a < 360; a += 0.5) { const th = (a * Math.PI) / 180; road('door ' + a, [door.c[0] + door.r * Math.cos(th), door.c[1] + door.r * Math.sin(th)], [-Math.sin(th) * pace, Math.cos(th) * pace], S.thing(0, door.id) ?? null) }
for (const s of L.table.slings.filter((x) => x.tier === 0)) {
  const e = [s.c[0] - s.a[0], s.c[1] - s.a[1]], len = Math.hypot(e[0], e[1])
  let n = [e[1] / len, -e[0] / len]
  if (n[0] * (10 - s.a[0]) < 0) n = [-n[0], -n[1]]
  for (let u = 0.1; u <= 0.9; u += Number(process.env.DU ?? 0.1)) for (let off = -80; off <= 80; off += Number(process.env.DO ?? 1)) {
    const c = Math.cos((off * Math.PI) / 180), si = Math.sin((off * Math.PI) / 180)
    const dir = [n[0] * c - n[1] * si, n[0] * si + n[1] * c]
    road(s.id + ' part ' + u.toFixed(1) + ' off ' + off, [s.a[0] + e[0] * u + n[0] * (R + 1e-6), s.a[1] + e[1] * u + n[1] * (R + 1e-6)], [dir[0] * pace, dir[1] * pace], S.thing(0, s.id) ?? null)
  }
}
const yOf = (x) => Number(x.at.split(',')[1])
if (process.argv[3]) { const most = Number(process.argv[3]); for (const x of found.filter((x) => x.pane === 'left' && yOf(x) > 3.05 && yOf(x) < 3.85 && x.off <= most).sort((a, b) => a.off - b.off).slice(0, 40)) console.log(x.from, '|', x.seen || 'straight', '| at', x.at, 'off square', x.off.toFixed(1), 'pace', x.pace.toFixed(2), 'frames', x.frames.toFixed(1)) }
if (process.env.BANDS) { for (let y = 2.5; y < 4.5; y += 0.1) { const l = found.filter((x) => x.pane === 'left' && yOf(x) >= y && yOf(x) < y + 0.1); if (!l.length) { console.log(y.toFixed(1), 'none'); continue } const b = l.reduce((a, c) => (c.off < a.off ? c : a)); console.log(y.toFixed(1), 'roads', l.length, 'squarest', b.off.toFixed(1), b.from, '|', b.seen || 'straight', 'frames', b.frames.toFixed(1)) } }
const by = {}
for (const x of found) { const k = x.from.split(' ')[0] + ' | ' + (x.seen || 'straight') + ' | ' + x.pane; (by[k] ??= []).push(x) }
for (const [k, list] of Object.entries(by)) { const best = list.reduce((a, b) => (b.off < a.off ? b : a)); console.log(k, '| roads', list.length, '| squarest:', best.from, 'at', best.at, 'degrees off square', best.off.toFixed(1), 'pace', best.pace.toFixed(2), 'frames', best.frames.toFixed(1)) }
await close()
