import { it } from 'vitest'
import fs from 'node:fs'
it('ln', async () => {
  const SH: any = await import('../src/boss/film/shots'), FC: any = await import('../src/boss/finish/camera'), Q: any = await import('../src/boss/film/cues'), CFG: any = await import('../src/config'), F: any = await import('../src/film/fight'), S: any = await import('../src/boss/fight/score'), C: any = await import('../src/boss/fight/choreo'), ACT: any = await import('../src/boss/film/act')
  const CUE = Q.CUE, fps = Q.SCENE.fps
  type V3 = [number, number, number]
  const PTS: [string, number, number, number][] = [['gone-plate-1', 798, 231, 31], ['gone-plate-2', 519, 248, 34], ['new-plate-1', 819, 223, 32], ['new-plate-2', 776, 221, 39], ['new-plate-3', 653, 269, 29], ['new-plate-4', 554, 265, 21], ['new-plate-5', 407, 216, 21],
    ...([[806, 479], [773, 349], [772, 349], [769, 348], [802, 494], [807, 452], [807, 469], [807, 454]] as const).map((p, i) => [`piece-was-${i + 1}`, p[0], p[1], 0] as [string, number, number, number]),
    ...([[803, 493], [750, 342], [774, 345], [770, 344], [801, 498], [788, 496], [734, 341], [793, 496]] as const).map((p, i) => [`piece-now-${i + 1}`, p[0], p[1], 0] as [string, number, number, number])]
  const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (a: V3): V3 => { const n = Math.hypot(...a) || 1; return [a[0] / n, a[1] / n, a[2] / n] }
  const proj = (pose: any, x: number, y: number, z: number): [number, number] | null => {
    const f = norm(sub(pose.target, pose.eye)), r = norm(cross(f, pose.up ?? [0, 0, 1])), u = cross(r, f), d = sub([x - 960, 540 - y, z], pose.eye), zc = dot(d, f)
    if (zc <= 1e-6) return null
    const t = Math.tan((pose.fov * Math.PI) / 360)
    return [(dot(d, r) / (zc * t * (16 / 9)) + 1) / 2 * 960, (1 - dot(d, u) / (zc * t)) / 2 * 540]
  }
  const edge = (q: [number, number] | null): number => (q ? Math.min(q[0], 960 - q[0], q[1], 540 - q[1]) : -9999)
  const total = Math.round(CFG.config.film.units.reduce((a: number, u: any) => a + u.seconds, 0) * CFG.config.film.fps)
  const marks = FC.marksOf(true, 0, -1, (CUE.FIRE - CUE.ARMS) / fps)
  const lensOf = (p: number): { kind: string; pose: any | null; file: number; own: number; fight: number } => {
    const file = CFG.sourceFrame(p), own = CFG.ownFrame(p)
    F.setPlayedFrame(p, own)
    try {
      const fight = S.fightClock(file)
      if (file < CUE.ARMS) { const b = ACT.bossPlaceAt(file), l = SH.filmLens(file, [b.x - 960, 540 - b.y, 0]); return { kind: l ? `row ${l.row}` : 'no row', pose: l, file, own, fight } }
      const s = FC.finishShot((file - CUE.ARMS) / fps, marks)
      return { kind: s ? `finish ${s.view}` : 'home', pose: s ? s.pose : null, file, own, fight }
    } finally { F.setPlayedFrame(null) }
  }
  const at = (L: { pose: any | null }, x: number, y: number, z: number): [number, number] | null => (L.pose ? proj(L.pose, x, y, z) : [x / 2, y / 2])
  const STR: [string, number, number][] = [['landing (rows leap-west, leap-south)', 9596, CUE.ARMS - 1], ['arms to walk (the finish)', CUE.ARMS, CUE.WALK - 1], ['walk', CUE.WALK, CUE.PRESS - 1], ['press', CUE.PRESS, Q.SCENE.last]]
  const out: any = { total, last: Q.SCENE.last, CUE, stretches: [] }
  const byStretch = STR.map(([name, a, b]) => ({ name, a, b, played: [] as number[], own: [] as number[], fight: [] as number[], kinds: {} as Record<string, number>, per: PTS.map(() => ({ inside: 0, first: -1, lastIn: -1, best: -99999, bestAt: -1, sample: null as any })) }))
  for (let p = 0; p < total; p++) {
    const file = CFG.sourceFrame(p)
    const st = byStretch.find((s) => file >= s.a && file <= s.b)
    if (!st) continue
    const L = lensOf(p)
    st.played.push(p); st.own.push(L.own); st.fight.push(L.fight); st.kinds[L.kind] = (st.kinds[L.kind] ?? 0) + 1
    PTS.forEach(([, x, y, z], i) => { for (const zz of z ? [0, z] : [0]) { const q = at(L, x, y, zz), e = edge(q), r = st.per[i]!; if (e >= 0) { if (zz === 0 || r.lastIn !== p) { if (r.lastIn !== p) r.inside++; if (r.first < 0) { r.first = p; r.sample = q && [Math.round(q[0]), Math.round(q[1])] } r.lastIn = p } } if (e > r.best) { r.best = e; r.bestAt = p } } })
  }
  out.stretches = byStretch.map((s) => ({ name: s.name, file: [s.a, s.b], played: [Math.min(...s.played), Math.max(...s.played)], playedCount: s.played.length, own: [Math.min(...s.own), Math.max(...s.own)], fight: [Math.min(...s.fight), Math.max(...s.fight)], kinds: s.kinds, per: s.per.map((r, i) => ({ name: PTS[i]![0], page: [PTS[i]![1], PTS[i]![2]], framesInside: r.inside, firstInside: r.first, lastInside: r.lastIn, pxAtFirst: r.sample, nearestToEdge: Math.round(r.best), nearestAt: r.bestAt })) }))
  const P = 12462, L = lensOf(P)
  out.p12462 = { kind: L.kind, file: L.file, own: L.own, fight: L.fight, pose: L.pose && { eye: L.pose.eye.map((v: number) => Math.round(v)), target: L.pose.target.map((v: number) => Math.round(v)), fov: L.pose.fov }, pts: PTS.map(([n, x, y, z]) => { const q = at(L, x, y, 0), t = z ? at(L, x, y, z) : null; return { name: n, page: [x, y], px: q && q.map((v) => Math.round(v)), top: t && t.map((v) => Math.round(v)), inside: edge(q) >= 0, inBox: !!q && q[0] >= 441 && q[0] <= 959 && q[1] >= 231 && q[1] <= 539 } }) }
  fs.writeFileSync(process.env.OUTP!, JSON.stringify(out))
})
