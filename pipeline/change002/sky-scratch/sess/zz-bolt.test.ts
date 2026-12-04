import { describe, expect, it } from 'vitest'
import { BEYOND, boltOf, framed, lensOf, figureAt, channelOf } from '../src/arena/beyond'
import { CUE, SCENE, setFilmFrame } from '../src/boss/film/cues'
import { sceneShot } from '../src/boss/film/shots'
import { toWorld } from '../src/stage/camera'
import { viewNow } from '../src/boss/viewof'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'

describe('zz bolt', () => {
  it('prints', () => {
    const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
    const want = [9558, 9559, 9560, 9562, 9564, 9566]
    const out: string[] = []
    for (let step = 0; stage.page.id === 'step4'; step++) {
      const fr = SCENE.first + Math.round(stage.time * SCENE.fps)
      setFilmFrame(fr)
      stage.advance(1 / SCENE.fps)
      if (fr > 9566) break
      if (!want.includes(fr)) continue
      stage.frameAt(stage.time)
      const v = viewNow()!
      const lens = lensOf(fr, v)
      if (!lens) { out.push(`${fr} no lens`); continue }
      const px = (x: number, y: number, z: number): string => { const q = lens(x, y, z); return q ? `${Math.round(q[0] * 1920)},${Math.round(q[1] * 1080)}` : 'behind' }
      const s = BEYOND.bolt.seen
      let behind = 0, b0 = 9, b1 = -9, top = 9
      for (let i = 0; i < s.boss[2]; i++) for (const z of [0, s.boss[1] / 2, s.boss[1]]) { const t = (i / s.boss[2]) * Math.PI * 2, q = lens(v.boss.x + Math.cos(t) * s.boss[0], v.boss.y + Math.sin(t) * s.boss[0], z); if (!q) behind++; else { b0 = Math.min(b0, q[0]); b1 = Math.max(b1, q[0]); top = Math.min(top, q[1]) } }
      out.push(`${fr} eye ${lens.eye.map((e: number) => Math.round(e)).join(',')} boss ${Math.round(v.boss.x)},${Math.round(v.boss.y)} px ${px(v.boss.x, v.boss.y, 150)} arrow ${Math.round(v.arrow.x)},${Math.round(v.arrow.y)} px ${px(v.arrow.x, v.arrow.y, 0)} ring behind ${behind} of ${s.boss[2] * 3} span ${b0.toFixed(2)}..${b1.toFixed(2)} top ${top.toFixed(2)} figure parts ${figureAt(fr).length}`)
      if (fr === 0) {
        const feet: string[] = []
        for (const r of [...BEYOND.bolt.rings, 2600, 3200]) for (let i = 0; i < 96; i++) {
          const a = (i / 96) * Math.PI * 2, at = { x: 960 + Math.cos(a) * r, y: 600 - Math.sin(a) * r, z: BEYOND.bolt.under }
          const q = lens(at.x, at.y, at.z)
          if (q && q[0] > 0 && q[0] < 1 && q[1] > 0 && q[1] < 1.2) feet.push(`r${r} i${i} ${Math.round(q[0] * 1920)},${Math.round(q[1] * 1080)} top ${px(at.x, at.y, 1500)}`)
        }
        out.push(...feet)
      }
      const sh = sceneShot(fr, fr, toWorld(v.arrow.x, v.arrow.y, 0), toWorld(v.boss.x, v.boss.y, 0))!.pose
      out.push(`   pose eye ${sh.eye.map((e: number) => Math.round(e)).join(',')} target ${sh.target.map((e: number) => Math.round(e)).join(',')} up ${(sh.up ?? [0, 0, 1]).map((e: number) => e.toFixed(2)).join(',')} fov ${sh.fov.toFixed(1)}`)
      if (fr === 9558) for (const r of BEYOND.bolt.rings) for (let i = 0; i < 96; i++) {
        const an = (i / 96) * Math.PI * 2, at = { x: 960 + Math.cos(an) * r, y: 600 - Math.sin(an) * r, z: BEYOND.bolt.under }
        const q = lens(at.x, at.y, at.z)
        if (!q || q[0] < 0.8 || q[0] > 0.9) continue
        const ok = framed(lens, at, v, true, 10, false, [])
        const fx = at.x - 960, fy = 600 - at.y, turn = Math.atan2(fy - (600 - lens.eye[1]), fx - (lens.eye[0] - 960)) + Math.PI / 2
        const path = channelOf(10, fx, fy, at.z, turn, 900)
        const ext = (line: readonly (readonly number[])[]): string => { let a0 = 9, a1 = -9, y1 = -9; for (const w of line) { const g = lens(w[0]! + 960, 600 - w[1]!, w[2]!); if (g && g[1] >= 0 && g[1] <= 1) { a0 = Math.min(a0, g[0]); a1 = Math.max(a1, g[0]); y1 = Math.max(y1, g[1]) } } return `${a0.toFixed(2)}..${a1.toFixed(2)} low ${y1.toFixed(2)}` }
        out.push(`   foot r${r} i${i} px ${px(at.x, at.y, at.z)} framed ${ok ? 'yes' : 'no'} main ${ext(path.main)} forks ${path.forks.map(ext).join(' | ')}`)
      }
      {
        const h = boltOf(fr, v), w = BEYOND.bolt.at[10] as unknown as { way: { second: number } }
        const fx = h.x - 960, fy = 540 - h.y
        const p1 = channelOf(10, fx, fy, h.z, h.turn, h.high), p2 = channelOf(10, fx, fy, h.z, h.turn, h.high, w.way.second)
        const pl = (line: readonly (readonly number[])[]): string => line.map((q) => px(q[0]! + 960, 540 - q[1]!, q[2]!)).join(' ')
        out.push(`   WAY ${fr} foot world ${Math.round(h.x)},${Math.round(h.y)},${Math.round(h.z)} high ${Math.round(h.high)} px ${px(h.x, h.y, h.z)} boss ${Math.round(v.boss.x)},${Math.round(v.boss.y)} far ${Math.round(Math.hypot(h.x - v.boss.x, h.y - v.boss.y))} arrow ${Math.round(v.arrow.x)},${Math.round(v.arrow.y)} far ${Math.round(Math.hypot(h.x - v.arrow.x, h.y - v.arrow.y))}`)
        out.push(`   WAY1 ${pl(p1.main)} | forks ${p1.forks.map(pl).join(' ; ')}`)
        out.push(`   WAY2 ${pl(p2.main)} | forks ${p2.forks.map(pl).join(' ; ')}`)
      }
      if (fr === 9558 && out.every((l) => !l.includes('SCAN'))) {
        const own = BEYOND.bolt.at[10] as unknown as { way: { pieces: number[]; bend: number[]; second: number; kink: number[] } }
        const keep = own.way
        for (const bend of [[0.45, 0.8], [0.5, 0.85], [0.55, 0.9], [0.6, 1.0]]) for (const pieces of [[8, 11], [9, 12], [10, 13], [11, 14], [12, 15]]) for (let second = 1; second <= 12; second++) {
          own.way = { pieces, bend, second, kink: keep.kink }
          const h = boltOf(fr, v), q = lens(h.x, h.y, h.z)
          if (!q || q[0] < 0.8) continue
          const fx = h.x - 960, fy = 540 - h.y
          const p1 = channelOf(10, fx, fy, h.z, h.turn, h.high), p2 = channelOf(10, fx, fy, h.z, h.turn, h.high, second)
          const P = (w: readonly number[]): number[] => { const g = lens(w[0]! + 960, 540 - w[1]!, w[2]!)!; return [Math.round(g[0] * 1920), Math.round(g[1] * 1080)] }
          const left = (p: { forks: number[][][] }): boolean => p.forks.every((f) => P(f[f.length - 1]!)[0]! < P(f[0]!)[0]!)
          const mx = (p: { main: number[][] }): number => Math.max(...p.main.map((w) => P(w)).filter((g) => g[1]! > 150).map((g) => g[0]!))
          const mn = (p: { main: number[][] }): number => Math.min(...p.main.map((w) => P(w)).filter((g) => g[1]! > 0).map((g) => g[0]!))
          out.push(`   SCAN bend ${bend} pieces ${pieces} second ${second} foot ${px(h.x, h.y, h.z)} n ${p1.main.length - 1}/${p2.main.length - 1} left ${left(p1)}/${left(p2)} max ${mx(p1)}/${mx(p2)} min ${mn(p1)}/${mn(p2)}`)
        }
        own.way = keep
      }
      const hit = boltOf(fr, v)
      out.push(`   boltOf n ${hit.n} k ${hit.k.toFixed(2)} live ${hit.live} at ${Math.round(hit.x)},${Math.round(hit.y)},${Math.round(hit.z)} px ${px(hit.x, hit.y, hit.z)} floor ${px(hit.x, hit.y, 0)} top ${px(hit.x, hit.y, hit.high)} high ${Math.round(hit.high)}`)
    }
    setFilmFrame(null)
    console.log(out.join('\n'))
    expect(out.length).toBeGreaterThan(0)
  })
})
