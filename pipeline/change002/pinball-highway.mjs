import * as THREE from 'three'

// The highway's wires, hoops and trestles as the built machine lays them (src/table/real/play/ramps.ts, read there and not changed), in balls of the
// table, each a line with its own half thickness. The take asks how far his rim stands from the nearest of them.
export const makeHighway = (L, TRACK, P, FLAP = null) => {
  const B = L.BALL
  const G = L.floorZ(2)
  const pts = L.railOf('highway').points
  const curve = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(q[0] * B, -q[1] * B, (q[2] - G) * B)), false, 'centripetal')
  const total = curve.getLength()
  const n = Math.max(2, Math.round(total / P.frameStep))
  const zUp = new THREE.Vector3(0, 0, 1)
  const frames = []
  for (let i = 0; i <= n; i++) {
    const at = curve.getPointAt(i / n)
    const along = curve.getTangentAt(i / n).normalize()
    const side = new THREE.Vector3().crossVectors(along, zUp).normalize()
    const up = new THREE.Vector3().crossVectors(side, along).normalize()
    frames.push({ at: [at.x, at.y, at.z], side: [side.x, side.y, side.z], up: [up.x, up.y, up.z], along: [along.x, along.y, along.z], s: (i / n) * total })
  }
  const put = (f, across, up, along = 0) => [0, 1, 2].map((i) => f.at[i] + f.side[i] * across + f.up[i] * up + f.along[i] * along)
  const balls = (q) => [q[0] / B, -q[1] / B, q[2] / B + G]
  const lines = []
  const lay = (id, l, r) => lines.push({ id, l: l.map(balls), r: r / B })
  const stop = Math.round(TRACK.stop / P.frameStep)
  for (const side of [-1, 1]) {
    const word = side < 0 ? 'left' : 'right'
    lay('street.highway.wire.under.' + word, frames.slice(0, frames.length - stop).map((f) => put(f, side * TRACK.under, TRACK.underUp)), TRACK.wire)
    const a = frames.find((f) => f.s >= P.sideFrom)
    lay('street.highway.wire.side.' + word, [...P.flare.map(([out, down, back]) => put(a, side * (TRACK.side + out), TRACK.sideUp - down, -back)).reverse(), ...frames.filter((f) => f.s >= P.sideFrom).map((f) => put(f, side * TRACK.side, TRACK.sideUp))], TRACK.wire)
  }
  const count = Math.floor((total - P.hoopEnds) / TRACK.every)
  const first = P.hoopFirst + (total - P.hoopEnds - count * TRACK.every) / 2
  const keep = L.table.openings.filter((o) => P.lanes.includes(o.id)).map((o) => [[o.a[0] * B, -o.a[1] * B], [o.b[0] * B, -o.b[1] * B]])
  const turn = L.table.openings.find((o) => o.id === 'street.spiral.turn')
  const clearance = Math.hypot(turn.b[0] - turn.a[0], turn.b[1] - turn.a[1]) * B
  const seg2 = (x, y, a, b) => {
    const d = [b[0] - a[0], b[1] - a[1]]
    const u = Math.max(0, Math.min(1, ((x - a[0]) * d[0] + (y - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1] || 1)))
    return Math.hypot(x - a[0] - d[0] * u, y - a[1] - d[1] * u)
  }
  const open = (P.hoopOpen * Math.PI) / 180
  let stands = 0
  for (let k = 0; k <= count; k++) {
    const want = first + k * TRACK.every
    const f = frames.reduce((best, x) => (Math.abs(x.s - want) < Math.abs(best.s - want) ? x : best))
    const arc = []
    for (let i = 0; i <= P.hoopParts; i++) {
      const a = -open + (i / P.hoopParts) * open * 2
      arc.push(put(f, Math.sin(a) * TRACK.hoopR, TRACK.centre - Math.cos(a) * TRACK.hoopR))
    }
    lay('street.highway.hoop.' + (k + 1), arc, TRACK.hoop)
    const low = put(f, 0, TRACK.centre - TRACK.hoopR)
    const stand = [-1, 1].every((side) => {
      const p = put(f, side * (TRACK.under + P.standOut), 0)
      return Math.min(Infinity, ...keep.map(([a, b]) => seg2(p[0], p[1], a, b))) > clearance + P.standClear
    })
    if (!(low[2] > P.standLow && stand)) continue
    stands++
    const tops = [-1, 1].map((side) => put(f, side * TRACK.under, TRACK.underUp - TRACK.wire * P.legWeld))
    const tall = Math.min(tops[0][2], tops[1][2])
    const spread = Math.min(P.legSpread[0], tall * P.legSpread[1])
    const r = tall > P.legThick[0][0] ? P.legThick[0][1] : tall > P.legThick[1][0] ? P.legThick[1][1] : TRACK.wire + P.legThick[2]
    const feet = tops.map((p, i) => [p[0] + f.side[0] * (i * 2 - 1) * spread, p[1] + f.side[1] * (i * 2 - 1) * spread, P.footUp])
    const at = (i, h) => {
      const u = (h - feet[i][2]) / (tops[i][2] - feet[i][2])
      return [feet[i][0] + (tops[i][0] - feet[i][0]) * u, feet[i][1] + (tops[i][1] - feet[i][1]) * u, h]
    }
    for (let i = 0; i < 2; i++) lay('street.highway.leg.' + stands + '.' + (i ? 'right' : 'left'), [feet[i], tops[i]], r)
    let rung = 0
    for (let h = tall - P.rungFrom; h > P.rungLeast; h -= P.rungStep * B) lay('street.highway.rung.' + stands + '.' + ++rung, [at(0, h), at(1, h)], P.rungThick)
  }
  if (FLAP) {
    const hinge = frames.find((f) => f.at[2] + TRACK.underUp >= FLAP.hinge) ?? frames[1]
    const at = put(hinge, 0, 0)
    const back = [-hinge.along[0], -hinge.along[1]]
    const k = Math.hypot(back[0], back[1])
    const flat = Math.sqrt(FLAP.long ** 2 - (FLAP.hinge - P.flapTip) ** 2)
    for (const side of [-1, 1]) {
      const q = put(hinge, side * (FLAP.wide / 2 - P.hingeIn), 0)
      lay('street.highway.hinge.' + (side < 0 ? 'left' : 'right'), [[q[0], q[1], 0], [q[0], q[1], FLAP.hinge + P.hingeOver]], P.hingeHalf)
    }
    const ribs = []
    for (let i = 0; i <= P.flapRibs; i++) {
      const across = -FLAP.wide / 2 + (i / P.flapRibs) * FLAP.wide
      const a = [at[0] + hinge.side[0] * across, at[1] + hinge.side[1] * across, FLAP.hinge]
      ribs.push([a, [a[0] + (back[0] / k) * flat, a[1] + (back[1] / k) * flat, P.flapTip]])
    }
    ribs.forEach((rib) => lines.push({ id: 'street.highway.flap', l: rib.map(balls), r: P.flapHalf / B }))
    lines.push({ id: 'street.highway.flap', l: [ribs[0][1], ribs[ribs.length - 1][1]].map(balls), r: P.flapHalf / B })
  }
  const seg3 = (p, a, b) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
    const u = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1)))
    return Math.hypot(p[0] - a[0] - d[0] * u, p[1] - a[1] - d[1] * u, p[2] - a[2] - d[2] * u)
  }
  // his rim's way to the nearest line, his middle R over the Street's floor: under zero the line stands inside him
  const rim = (p, R) => {
    let best = { gap: Infinity, id: '' }
    for (const g of lines) for (let i = 1; i < g.l.length; i++) {
      const gap = seg3([p[0], p[1], G + R], g.l[i - 1], g.l[i]) - R - g.r
      if (gap < best.gap) best = { gap, id: g.id }
    }
    return best
  }
  return { lines, rim }
}
