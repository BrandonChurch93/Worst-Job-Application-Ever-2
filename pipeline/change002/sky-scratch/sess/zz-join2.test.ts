import { it } from 'vitest'
import type { BossView } from '../src/boss/view'
import { BEYOND, boltOf, channelOf, framed, lensOf, strikes } from '../src/arena/beyond'
import { SCENE } from '../src/boss/film/cues'
import { sceneRow } from '../src/boss/film/shots'
import { fightAt } from '../src/boss/film/path'
import { bossAt } from '../src/boss/fight/choreo'
import { makeScript } from '../src/pages/step4/script'

const RAD = 60
const script = makeScript({ checkbox: { cx: 0, cy: 0 } } as any)
const view = (ax: number, ay: number, bx: number, by: number): BossView =>
  ({ time: 100, boss: { x: bx, y: by, form: 1, health: 100, stage: 0, hitAt: null, big: null }, arrow: { x: ax, y: ay, flat: 0, flatAt: null }, breaks: [], hits: [] }) as unknown as BossView

it('prints', () => {
  const out: string[] = []
  strikes().forEach((s, n) => {
    if (s.frame < 8868 || s.frame > 9667) return
    const ptr = script.directed((s.frame - SCENE.first) / SCENE.fps), bo = bossAt(s.frame), fig = fightAt(s.frame)
    const v = view(ptr.x, ptr.y, bo.x, bo.y)
    const lens = lensOf(s.frame, v), st = boltOf(s.frame, v)
    const row = sceneRow(s.frame) as any
    let line = `${n} f${s.frame} row ${row?.name} el ${row?.a?.el} ptr ${Math.round(ptr.x)},${Math.round(ptr.y)} boss ${Math.round(bo.x)},${Math.round(bo.y)} fig ${fig ? fig.map((q) => Math.round(q)).join(',') : 'none'} live ${st.live} foot ${Math.round(st.x)},${Math.round(st.y)},${st.z}`
    if (lens && st.live && fig) {
      const P = (x: number, y: number, z: number): [number, number] | null => { const q = lens(x, y, z); return q ? [q[0] * 1920, q[1] * 1080] : null }
      const foot = P(st.x, st.y, st.z)
      let f0 = 1e9, f1 = -1e9, ft = 1e9, fb = -1e9
      for (let i = 0; i < 12; i++) for (const z of [0, fig[2], fig[2] + 75]) { const a = (i / 12) * Math.PI * 2, q = P(fig[0] + Math.cos(a) * RAD, fig[1] + Math.sin(a) * RAD, z); if (q) { f0 = Math.min(f0, q[0]); f1 = Math.max(f1, q[0]); ft = Math.min(ft, q[1]); fb = Math.max(fb, q[1]) } }
      const path = channelOf(n, st.x - 960, 540 - st.y, st.z, st.turn, st.high)
      let least = 1e9, cross = 0
      for (const l of [path.main, ...path.forks]) for (let i = 0; i < l.length - 1; i++) for (let j = 0; j <= 8; j++) {
        const k = j / 8, q = P(l[i]![0]! + (l[i + 1]![0]! - l[i]![0]!) * k + 960, 540 - (l[i]![1]! + (l[i + 1]![1]! - l[i]![1]!) * k), l[i]![2]! + (l[i + 1]![2]! - l[i]![2]!) * k)
        if (!q || q[1] < 0 || q[1] > 1080) continue
        const dx = Math.max(f0 - q[0], 0, q[0] - f1), dy = Math.max(ft - q[1], 0, q[1] - fb), d = Math.hypot(dx, dy)
        least = Math.min(least, d)
        if (d === 0) cross++
      }
      const pp = P(ptr.x, ptr.y, 0)
      const asFig = 1
      line += ` | picture: foot ${foot?.map(Math.round)} figure box x ${Math.round(f0)}..${Math.round(f1)} y ${Math.round(ft)}..${Math.round(fb)} pointer ${pp ? pp.map(Math.round) : 'unseen'} least px bolt to figure box ${Math.round(least)} crossing ${cross} `
    }
    out.push(line)
  })
  console.log(out.join('\n'))
})
