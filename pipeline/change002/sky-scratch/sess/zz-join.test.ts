import { it } from 'vitest'
import type { BossView } from '../src/boss/view'
import { BEYOND, boltOf, lensOf, strikes } from '../src/arena/beyond'
import { CUE } from '../src/boss/film/cues'
import { sceneRow } from '../src/boss/film/shots'
import * as shots from '../src/boss/film/shots'

const view = (ax: number, ay: number, bx: number, by: number): BossView =>
  ({ time: 100, boss: { x: bx, y: by, form: 1, health: 100, stage: 0, hitAt: null, big: null }, arrow: { x: ax, y: ay, flat: 0, flatAt: null }, breaks: [], hits: [] }) as unknown as BossView

it('prints', () => {
  const far = view(-5000, -5000, -5000, -5000), real = view(310, 421, 960, 548)
  const out: string[] = []
  strikes().forEach((s, n) => {
    const row = sceneRow(s.frame) as any
    const a = boltOf(s.frame, far), r = boltOf(s.frame, real)
    const l = lensOf(s.frame, far), lr = lensOf(s.frame, real)
    out.push([n, s.frame, row ? row.name ?? row.id ?? '?' : 'none', row?.a?.on ?? row?.a?.at ?? '', 'lens', l ? 'low' : 'null', 'farEye', l ? (l as any).eye.map((v: number) => Math.round(v)).join(',') : '', 'realEye', lr ? (lr as any).eye.map((v: number) => Math.round(v)).join(',') : '', 'FAR live', a.live, Math.round(a.x), Math.round(a.y), a.z, 'REAL live', r.live, Math.round(r.x), Math.round(r.y), r.z].join(' '))
  })
  console.log(out.join('\n'))
  console.log(Object.keys(shots).join(' '))
  console.log(JSON.stringify(sceneRow(CUE.ROUND2)).slice(0, 600))
})
