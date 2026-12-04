// SCRATCH (never committed): the highway's drawn wires, hoops and trestle legs as ramps.ts builds them, as rods in balls (table x, page y, height),
// and how far his middle is from each.
import { createServer } from 'vite'
import * as THREE from 'three'
const root = '/home/user/workspace/film'
export async function model() {
  const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
  const L = await server.ssrLoadModule('/src/table/layout.ts')
  const BALL = L.BALL
  const TRACK = { wire: 4.3, under: 36, underUp: 10.06, side: 58.15, sideUp: 40, hoop: 3.7, hoopR: 60.4, centre: 48, every: 160, bead: 6, stop: 50 }
  const floor = L.floorZ(2)
  const loc = (p) => new THREE.Vector3(p[0] * BALL, -p[1] * BALL, (p[2] - floor) * BALL)
  const back = (v) => [v[0] / BALL, -v[1] / BALL, v[2] / BALL + floor]
  const pts = L.railOf('highway').points.map(loc)
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
  const len = curve.getLength()
  const n = Math.max(2, Math.round(len / 16))
  const frames = []
  const zUp = new THREE.Vector3(0, 0, 1)
  for (let i = 0; i <= n; i++) {
    const u = i / n
    const at = curve.getPointAt(u)
    const along = curve.getTangentAt(u).normalize()
    const side = new THREE.Vector3().crossVectors(along, zUp).normalize()
    const up = new THREE.Vector3().crossVectors(side, along).normalize()
    frames.push({ at: at.toArray(), side: side.toArray(), up: up.toArray(), along: along.toArray(), s: u * len })
  }
  const put = (f, across, up, along = 0) => [0, 1, 2].map((i) => f.at[i] + f.side[i] * across + f.up[i] * up + f.along[i] * along)
  const rods = []
  const poly = (name, list, r) => { for (let i = 1; i < list.length; i++) rods.push({ name, a: back(list[i - 1]), b: back(list[i]), r: r / BALL }) }
  const line = (across, up, from = 0) => frames.filter((f) => f.s >= from).map((f) => put(f, across, up))
  // which side is south (further down the page): in these axes page y is -Y
  const southOf = (side) => (put(frames[0], side, 0)[1] < frames[0].at[1] ? 'south' : 'north')
  const e = frames[frames.length - 1]
  for (const side of [-1, 1]) {
    poly('under wire ' + southOf(side), line(side * TRACK.under, TRACK.underUp).slice(0, -Math.round(TRACK.stop / 16)), TRACK.wire)
    poly('side wire ' + southOf(side), line(side * TRACK.side, TRACK.sideUp, 40), TRACK.wire)
    const a = frames.find((f) => f.s >= 40)
    poly('side wire\'s lead ' + southOf(side), [put(a, side * TRACK.side, TRACK.sideUp), put(a, side * (TRACK.side + 3), TRACK.sideUp - 6, -14), put(a, side * (TRACK.side + 10), TRACK.sideUp - 18, -26)], TRACK.wire)
  }
  const turnOf = L.table.openings.find((o) => o.id === 'street.spiral.turn')
  const CLEARANCE = Math.hypot(turnOf.b[0] - turnOf.a[0], turnOf.b[1] - turnOf.a[1]) * BALL
  const KEEP = ['street.police.foot', 'street.inlane.right', 'street.outlane.right']
  const clearOf = (x, y) => {
    let best = Infinity
    for (const o of L.table.openings.filter((q) => KEEP.includes(q.id))) {
      const a = [o.a[0] * BALL, -o.a[1] * BALL]
      const b = [o.b[0] * BALL, -o.b[1] * BALL]
      const dx = b[0] - a[0]
      const dy = b[1] - a[1]
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)))
      best = Math.min(best, Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t))
    }
    return best
  }
  const total = e.s
  const count = Math.floor((total - 90) / TRACK.every)
  const first = 70 + (total - 90 - count * TRACK.every) / 2
  let legNo = 0
  const hoops = []
  for (let k = 0; k <= count; k++) {
    const want = first + k * TRACK.every
    const f = frames.reduce((best, x) => (Math.abs(x.s - want) < Math.abs(best.s - want) ? x : best))
    const open = (104 * Math.PI) / 180
    const arc = []
    for (let i = 0; i <= 14; i++) { const a = -open + (i / 14) * open * 2; arc.push(put(f, Math.sin(a) * TRACK.hoopR, TRACK.centre - Math.cos(a) * TRACK.hoopR)) }
    poly('hoop ' + k, arc, TRACK.hoop)
    const low = put(f, 0, TRACK.centre - TRACK.hoopR)
    const stand = [-1, 1].every((side) => { const p = put(f, side * (TRACK.under + 20), 0); return clearOf(p[0], p[1]) > CLEARANCE + 16 })
    let leg = null
    if (low[2] > 16 && stand) {
      const tops = [-1, 1].map((side) => put(f, side * TRACK.under, TRACK.underUp - TRACK.wire * 0.6))
      const tall = Math.min(tops[0][2], tops[1][2])
      const spread = Math.min(20, tall * 0.1)
      const r = tall > 240 ? 4.8 : tall > 96 ? 4.5 : TRACK.wire + 0.3
      const feet = tops.map((p, i) => [p[0] + f.side[0] * (i * 2 - 1) * spread, p[1] + f.side[1] * (i * 2 - 1) * spread, 2.4])
      const at = (i, h) => { const q = (h - feet[i][2]) / (tops[i][2] - feet[i][2]); return [feet[i][0] + (tops[i][0] - feet[i][0]) * q, feet[i][1] + (tops[i][1] - feet[i][1]) * q, h] }
      for (let i = 0; i < 2; i++) poly('leg ' + legNo + ' ' + southOf(i * 2 - 1) + ' post', [feet[i], tops[i]], r)
      for (let h = tall - 64; h > 44; h -= 2 * BALL) poly('leg ' + legNo + ' rung', [at(0, h), at(1, h)], 3.1)
      leg = legNo++
    }
    hoops.push({ k, s: f.s, at: back(f.at), low: low[2] / BALL, leg })
  }
  await server.close()
  return { L, rods, hoops, frames: frames.map((f) => ({ s: f.s / BALL, at: back(f.at) })), floor }
}
// how far a point is from a rod's middle line
export const off = (q, rod) => {
  const d = [0, 1, 2].map((i) => rod.b[i] - rod.a[i])
  const dd = d[0] * d[0] + d[1] * d[1] + d[2] * d[2]
  const k = dd > 0 ? Math.max(0, Math.min(1, ((q[0] - rod.a[0]) * d[0] + (q[1] - rod.a[1]) * d[1] + (q[2] - rod.a[2]) * d[2]) / dd)) : 0
  return Math.hypot(q[0] - rod.a[0] - d[0] * k, q[1] - rod.a[1] - d[1] * k, q[2] - rod.a[2] - d[2] * k)
}
// the nearest of each named thing to his middle (the take's height is the floor under him)
export const nearest = (rods, p) => {
  const q = [p[0], p[1], p[2] + 0.5]
  const best = new Map()
  for (const r of rods) { const d = off(q, r); if (!best.has(r.name) || d < best.get(r.name).d) best.set(r.name, { d, r: r.r }) }
  return [...best.entries()].map(([name, v]) => ({ name, d: v.d, r: v.r })).sort((a, b) => a.d - b.d)
}
