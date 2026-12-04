// SCRATCH PROBE of the wreck helper (never committed): where the lying top of cut pillar 4 and its stump stand in the film's picture, frame by frame, in its old and its new direction.
import { it, vi } from 'vitest'
import { writeFileSync } from 'node:fs'
await vi.hoisted(async () => { if (process.env.ZLEN) await (await import('./lib/film-lengths')).filmLengthsOn() })
const SHOTS = process.env.ZSHOTS ?? ''
vi.mock('../src/boss/film/shots', async (orig) => (SHOTS === 'cam' ? await import('../src/boss/film/zz-shots-cam') : SHOTS === 'base' ? await import('../src/boss/film/zz-shots-base') : await orig<Record<string, any>>()))
it('prints', async () => {
  const THREE = await import('three')
  const { CUE } = await import('../src/boss/film/cues') as Record<string, any>
  if (process.env.ZLEN) { await import('../src/film/fight') }
  const shots = await import('../src/boss/film/shots') as Record<string, any>
  const cuts = await import('../src/arena/wounds/cuts') as Record<string, any>
  const tune = await import('../src/boss/tune') as Record<string, any>
  const { slabMatrix } = await import('../src/arena/lava/slabs')
  const cam = await import('../src/boss/finish/camera') as Record<string, any>
  const marks = cam.marksOf(true, 0, -1, (CUE.FIRE - CUE.ARMS) / 60)
  const CL = tune.CLOSE, hold = tune.LAST.hold
  console.log('CLOSE', JSON.stringify(CL), 'LAST.hold', hold, 'ABOVE', JSON.stringify(cam.ABOVE))
  // The plain view from above (src/pages/step4/index.ts near()): the close box while s.close is 1, back to the whole page in the last CLOSE.back seconds of LAST.hold after the press.
  const plain = (f: number): any => {
    const t = (f - CUE.PRESS) / 60
    const close = t <= 0 ? 1 : Math.min(1, Math.max(0, (hold - t) / Math.min(CL.back, hold)))
    const k = close * close * (3 - 2 * close), w = 1920 + (CL.w - 1920) * k
    const cx = 960 + (CL.x + CL.w / 2 - 960) * k, cy = 540 + (CL.y + CL.h / 2 - 540) * k
    const p = cam.poseOf({ ...cam.ABOVE, at: [cx - 960, 540 - cy, 0], tall: (1080 * w) / 1920 })
    return { row: close >= 1 ? 'plain:close' : close > 0 ? 'plain:back' : t >= hold ? 'plain:whole (the page turn is not in this)' : 'plain:whole', eye: p.eye, target: p.target, up: p.up ?? [0, 0, 1], fov: p.fov }
  }
  const lensOf = (f: number): any => { const q = shots.filmLens(f); if (q) return q; const sh = cam.finishShot((f - CUE.ARMS) / 60, marks); return sh ? { row: 'finish:' + sh.view, eye: sh.pose.eye, target: sh.pose.target, up: sh.pose.up ?? [0, 0, 1], fov: sh.pose.fov } : plain(f) }
  const c = (cuts.pillarCuts() as any[]).find((q) => q.index === 4)
  const dirs: Record<string, number> = { old: 0.9434230552347144, new: 1.6591135276164326 }
  // each body as a box: 8 corners, 12 edges
  const box = (o: [number, number], ax: [number, number], s0: number, s1: number, a: number, z1: number): [number, number, number][] => {
    const out: [number, number, number][] = []
    for (const s of [s0, s1]) for (const q of [-a, a]) for (const z of [0, z1]) out.push([o[0] + ax[0] * s - ax[1] * q, o[1] + ax[1] * s + ax[0] * q, z])
    return out
  }
  const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]
  const top = (d: number) => box([c.x, c.y], [Math.cos(d), Math.sin(d)], c.off - 18, c.off + c.long + 4, 30, 60)
  const sets: Record<string, [number, number, number][]> = { old: top(dirs.old!), new: top(dirs.new!), stump: box([c.x, c.y], [1, 0], -40, 40, 40, 48), face: box([c.x, c.y], [1, 0], -28, 28, 28, 46).map((q) => [q[0], q[1], Math.max(q[2], 3)] as [number, number, number]), button: box([0, -109.4], [1, 0], -1, 1, 1, 0) }
  const m = new THREE.Matrix4(), v = new THREE.Vector3()
  const rows: any[] = []
  for (let f = CUE.ARMS; f <= CUE.PRESS + 70; f++) {
    const l = lensOf(f)
    if (!l) { rows.push({ f, row: null }); continue }
    slabMatrix(c.slab, f, m)
    const fw = [l.target[0] - l.eye[0], l.target[1] - l.eye[1], l.target[2] - l.eye[2]], fl = Math.hypot(fw[0], fw[1], fw[2]) || 1
    fw[0] /= fl; fw[1] /= fl; fw[2] /= fl
    let rt = [fw[1] * l.up[2] - fw[2] * l.up[1], fw[2] * l.up[0] - fw[0] * l.up[2], fw[0] * l.up[1] - fw[1] * l.up[0]]
    const rl = Math.hypot(rt[0], rt[1], rt[2]) || 1
    rt = [rt[0] / rl, rt[1] / rl, rt[2] / rl]
    const up = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]]
    const t = Math.tan((l.fov * Math.PI) / 360)
    const row: any = { f, row: l.row, eye: l.eye.map((x: number) => Math.round(x * 10) / 10), fov: Math.round(l.fov * 100) / 100 }
    for (const [name, list] of Object.entries(sets)) {
      // camera space (right, up, depth) of each corner, the slab's pose taken (the button's point lies on no slab of mine: left as it is)
      const cs = list.map((p) => { v.set(p[0], p[1], p[2]); if (name !== 'button') v.applyMatrix4(m); const d = [v.x - l.eye[0], v.y - l.eye[1], v.z - l.eye[2]]; return [d[0] * rt[0] + d[1] * rt[1] + d[2] * rt[2], d[0] * up[0] + d[1] * up[1] + d[2] * up[2], d[0] * fw[0] + d[1] * fw[1] + d[2] * fw[2]] })
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, cut = 0
      const put = (q: number[]): void => { const X = 480 + (q[0]! / q[2]! / t) * 270, Y = 270 - (q[1]! / q[2]! / t) * 270; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y) }
      const NEAR = 2
      for (const [i, j] of EDGES) {
        let a = cs[i!]!, b = cs[j!]!
        if (a[2]! < NEAR && b[2]! < NEAR) { cut++; continue }
        if (a[2]! < NEAR || b[2]! < NEAR) { cut++; const u = (NEAR - a[2]!) / (b[2]! - a[2]!), mid = [a[0]! + (b[0]! - a[0]!) * u, a[1]! + (b[1]! - a[1]!) * u, NEAR]; if (a[2]! < NEAR) a = mid; else b = mid }
        put(a); put(b)
      }
      row[name] = x0 === Infinity ? null : [Math.floor(x0), Math.floor(y0), Math.ceil(x1), Math.ceil(y1), cut]
    }
    rows.push(row)
  }
  writeFileSync(`/tmp/wreck-r2/top-${SHOTS || 'tree'}${process.env.ZLEN ? '-len' : ''}.json`, JSON.stringify(rows))
  console.log('ROWS', rows.length)
})
