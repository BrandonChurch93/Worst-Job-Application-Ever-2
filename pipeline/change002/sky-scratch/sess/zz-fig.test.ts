import fs from 'node:fs'
import { it } from 'vitest'
import type { BossView } from '../src/boss/view'
import { BEYOND, boltOf, channelOf, figureAt, framed, lensOf, offFigure, strikes } from '../src/arena/beyond'
import { SCENE } from '../src/boss/film/cues'
import { bossAt } from '../src/boss/fight/choreo'
import { makeScript } from '../src/pages/step4/script'

const script = makeScript({ checkbox: { cx: 0, cy: 0 } } as any)
const view = (ax: number, ay: number, bx: number, by: number): BossView =>
  ({ time: 100, boss: { x: bx, y: by, form: 1, health: 100, stage: 0, hitAt: null, big: null }, arrow: { x: ax, y: ay, flat: 0, flatAt: null }, breaks: [], hits: [] }) as unknown as BossView
const STOOD: Record<number, [number, number, number]> = { 8868: [416, -1488, -80], 8928: [5, -415, -80], 9258: [1557, -671, -80] }

it('prints', () => {
  const out: string[] = [], over: any = {}
  strikes().forEach((s, n) => {
    if (s.frame < 8868 || s.frame > 9667 || s.near) return
    const ptr = script.directed((s.frame - SCENE.first) / SCENE.fps), bo = bossAt(s.frame)
    const v = view(ptr.x, ptr.y, bo.x, bo.y)
    const lens = lensOf(s.frame, v)
    if (!lens) return
    const fig = figureAt(s.frame)
    const off = offFigure(lens, fig)
    const measure = (at: { x: number; y: number; z: number }, turn: number, high: number, L = lens, O = off): [number, number, number[][]] => {
      const path = channelOf(n, at.x - 960, 540 - at.y, at.z, turn, high)
      let all = 1e9, up = 1e9
      const pts: number[][] = []
      for (const l of [path.main, ...path.forks]) for (let i = 0; i < l.length - 1; i++) for (let j = 0; j <= 8; j++) {
        const k = j / 8, z = l[i]![2]! + (l[i + 1]![2]! - l[i]![2]!) * k, q = L(l[i]![0]! + (l[i + 1]![0]! - l[i]![0]!) * k + 960, 540 - (l[i]![1]! + (l[i + 1]![1]! - l[i]![1]!) * k), z)
        if (!q || q[1] < 0 || q[1] > 1) continue
        const d = O(q[0], q[1])
        all = Math.min(all, d)
        if (z >= 0) up = Math.min(up, d)
        pts.push([Math.round(q[0] * 1920), Math.round(q[1] * 1080), Math.round(z)])
      }
      return [Math.round(all), Math.round(up), pts]
    }
    const st = boltOf(s.frame, v)
    let line = `${n} f${s.frame} figure spots ${fig.length} | WITH GUARD live ${st.live} foot ${Math.round(st.x)},${Math.round(st.y)},${st.z}`
    if (st.live) { const m = measure(st, st.turn, st.high); line += ` least px to figure ${m[0]} (above the floor ${m[1]})` }
    const was = STOOD[s.frame]
    if (was) {
      const at = { x: was[0], y: was[1], z: was[2] }, run = framed(lens, at, v, true, n)
      if (run) {
        const m = measure(at, run.turn, run.high)
        line += ` | AS IT STOOD foot ${was.join(',')} least px to figure by the guard ${m[0]} (above the floor ${m[1]}) passes the guard ${framed(lens, at, v, true, n, false, [0, 1, 2, 7, 8].map((i) => ({ lens: lensOf(s.frame + i, v)!, parts: figureAt(s.frame + i) }))) ? 'yes' : 'no'}`
        for (const add of [0, 1, 2, 7, 8]) {
          const f1 = s.frame + add, l1 = lensOf(f1, v)!, hull: number[][][] = figureAt(f1).map((part) => part.flatMap((p) => { const q = l1(p[0], p[1], p[2]); return q ? [[Math.round(q[0] * 1920), Math.round(q[1] * 1080)]] : [] }))
          over[f1] = { hull, bolt: measure(at, run.turn, run.high, l1, offFigure(l1, figureAt(f1))) }
          line += ` | lens and figure of f${f1}: ${over[f1].bolt[0]} (above the floor ${over[f1].bolt[1]})`
        }
      } else line += ' | AS IT STOOD: framed gives none'
    }
    out.push(line)
  })
  console.log(out.join('\n'))
  fs.writeFileSync('/tmp/sess/overlay.json', JSON.stringify(over))
})
