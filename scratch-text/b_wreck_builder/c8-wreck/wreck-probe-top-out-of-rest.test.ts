// SCRATCH PROBE of the wreck helper (in no commit; remove after the run): run as  ZLEN=1 node_modules/.bin/vitest run tests/wreck-probe-top-out-of-rest.test.ts  on a tree that carries the wreck's patches 1 and 3: the lying top of cut pillar 4 against the picture of the arrow's rest beside it; every way and rest the search may take.
import { it, vi } from 'vitest'
await vi.hoisted(async () => { if (process.env.ZLEN) await (await import('./lib/film-lengths')).filmLengthsOn() })
it('prints', async () => {
  if (process.env.ZLEN) { await import('../src/film/fight') }
  const cuts = await import('../src/arena/wounds/cuts') as Record<string, any>
  const arrow = await import('../src/arena/wounds/arrow') as Record<string, any>
  const shots = await import('../src/boss/film/shots') as Record<string, any>
  const lay = await import('../src/arena/layout') as Record<string, any>
  const cues = await import('../src/boss/film/cues') as Record<string, any>
  const all = cuts.pillarCuts() as any[]
  const tag = `own${process.env.ZLEN ? '-len' : ''}`
  for (const c of all.filter((c) => c.low)) {
    const p = lay.PILLARS[c.index]
    const rest = arrow.arrowHalts().find((a: any) => a.to >= c.born && a.gap >= arrow.ARROW.close && Math.hypot(a.x - p.x, a.y - p.y) < cuts.CUT.low.near)
    const from = Math.max(c.born, rest.from)
    const lenses: any[] = []; const rows = new Set<string>()
    for (let f = from; f <= rest.to; f += 2) { const l = shots.filmLens(f); if (l) { lenses.push(l); rows.add(l.row) } }
    const l0 = lenses[0]
    console.log(tag, 'pillar', c.index, 'page', p.x, p.y, 'born', c.born, 'rest', rest.from, rest.to, 'at page', rest.x.toFixed(0), rest.y.toFixed(0), 'lenses', lenses.length, 'rows', [...rows].join(','), 'eye', l0?.eye.map((v: number) => v.toFixed(0)).join(' '), 'target', l0?.target.map((v: number) => v.toFixed(0)).join(' '), 'fov', l0?.fov)
    console.log(tag, 'TAKEN dir', c.dir.toFixed(4), '=', (c.dir * 180 / Math.PI).toFixed(1), 'deg, off', c.off, 'long', c.long.toFixed(0), 'face', c.face.toFixed(4), 'seen in the rest:', cuts.topInRest(c, rest))
    const first = Math.atan2(c.y - (() => { let best: any = null, least = Infinity; for (const l of lenses) { const d = Math.hypot(l.eye[0] - c.x, l.eye[1] - c.y); if (d < least) { least = d; best = l } } return best })().eye[1], c.x - (() => { let best: any = null, least = Infinity; for (const l of lenses) { const d = Math.hypot(l.eye[0] - c.x, l.eye[1] - c.y); if (d < least) { least = d; best = l } } return best })().eye[0])
    console.log(tag, 'the way from the lens', first.toFixed(4), (first * 180 / Math.PI).toFixed(1), 'deg')
    for (const o of cuts.CUT.off) { if (o < cuts.CUT.low.off) continue; let s = `off ${String(o).padStart(3)}: `; for (const w of cuts.CUT.ways) s += `${w}:${cuts.topSeen(lenses, c.x, c.y, first + w, o, c.long) ? 'SEEN' : 'out '} `; console.log(tag, s) }
    // the walk's window from above (page x 300 to 1260, y 270 to 810) and the whole page
    const ends = [c.off, c.off + c.long].map((s: number) => [c.x + Math.cos(c.dir) * s + 960, 540 - (c.y + Math.sin(c.dir) * s)])
    console.log(tag, 'top lies page px', ends.map((e: number[]) => e.map((v) => v.toFixed(0)).join(',')).join(' to '), '; walk window film px', ends.map((e: number[]) => [(e[0]! - 300).toFixed(0), (e[1]! - 270).toFixed(0)].join(',')).join(' to '))
    console.log(tag, 'CUE', JSON.stringify({ ROUND2: cues.CUE.ROUND2, ARMS: cues.CUE.ARMS, FIRE: cues.CUE.FIRE, BREAKS: cues.CUE.BREAKS, GONE: cues.CUE.GONE, WALK: cues.CUE.WALK, PRESS: cues.CUE.PRESS }))
    // frames from ARMS on where a film lens sees the top as it lies now
    let seenIn: number[] = [], none = 0
    for (let f = cues.CUE.ARMS; f <= cues.CUE.PRESS + 70; f++) { const l = shots.filmLens(f); if (!l) { none++; continue } if (cuts.topSeen([l], c.x, c.y, c.dir, c.off, c.long)) seenIn.push(f) }
    const runs: string[] = []; let a = -9, b = -9
    for (const f of seenIn) { if (f === b + 1) b = f; else { if (a >= 0) runs.push(`${a}-${b}`); a = b = f } } if (a >= 0) runs.push(`${a}-${b}`)
    {
      const fin = await import('../src/boss/finish/camera') as Record<string, any>
      const marks = fin.marksOf(true, 0, -1, (cues.CUE.FIRE - cues.CUE.ARMS) / cues.SCENE.fps)
      const places: [string, number, number][] = [['as taken', c.dir, c.off], ['the tip 54.1 off 80', 0.9434230552347144, 80], ['the lens way 95.1 off 80', 1.6591135276164326, 80], ['37.8 off 80', 0.6591135276164326, 80], ['37.8 off 230', 0.6591135276164326, 230]]
      for (const [name, dir, off] of places) {
        const seen: number[] = []; let n = 0, noShot = 0
        for (let f = cues.CUE.ARMS; f <= cues.CUE.PRESS; f++) { const sh = fin.finishShot((f - cues.CUE.ARMS) / cues.SCENE.fps, marks); if (!sh) { noShot++; continue } n++; const P = sh.pose; if (cuts.topSeen([{ row: 'finish', eye: P.eye, target: P.target, up: P.up ?? [0, 0, 1], fov: P.fov }], c.x, c.y, dir, off, c.long)) seen.push(f) }
        const rr: string[] = []; let x = -9, y = -9
        for (const f of seen) { if (f === y + 1) y = f; else { if (x >= 0) rr.push(`${x}-${y}`); x = y = f } } if (x >= 0) rr.push(`${x}-${y}`)
        console.log(tag, 'FINISH CAMERA,', name, ': in its picture on', seen.length, 'of', n, 'frames (no shot on', noShot, '):', rr.join(' ') || 'none')
      }
    }
    {
      const places: [string, number, number][] = [['as taken', c.dir, c.off], ['the lens way off 80', first, 80], ['the lens way less one radian off 80', first - 1, 80]]
      for (const [name, dir, off] of places) {
        const by: Record<string, number> = {}; let n = 0, all = 0
        for (let f = c.born; f < cues.CUE.ARMS; f++) { const l = shots.filmLens(f); if (!l) continue; all++; if (cuts.topSeen([l], c.x, c.y, dir, off, c.long)) { n++; by[l.row] = (by[l.row] ?? 0) + 1 } }
        console.log(tag, 'FIGHT LENSES from', c.born, 'to ARMS,', name, ': in the picture on', n, 'of', all, 'frames; by row:', Object.entries(by).map(([k, v]) => `${k} ${v}`).join(', '))
      }
    }
    console.log(tag, 'film lenses from ARMS to PRESS+70 that see it:', runs.join(' ') || 'none', '; frames with no film lens', none)
  }
})
