import { it } from 'vitest'
import { writeFileSync } from 'node:fs'
import { project } from '../src/stage/camera'
import { lensNow, beatOf, type V3 } from '../src/scenes/fight/camera-kit'
import { LENS } from '../src/scenes/fight/s1/lens'

const w = (x: number, y: number, z = 0): V3 => [x - 960, 540 - y, z]
it('probe', () => {
  const hero = w(Number(process.env.HX ?? 600), Number(process.env.HY ?? 690))
  const machine = w(960, 650)
  const out: string[] = []
  const pts: Record<string, V3> = { he: hero, heTip: [hero[0] + 60, hero[1], 0], button: machine, top: [machine[0], machine[1], 300], mLeft: [machine[0] - 200, machine[1], 0], mRight: [machine[0] + 200, machine[1], 0] }
  for (const r of LENS) for (const k of [0, 0.5, 0.999]) {
    const beat = beatOf(r.from) + (beatOf(r.until) - beatOf(r.from)) * k
    const n = lensNow(LENS, beat, hero, machine)!
    const p = n.shot.pose
    const line = Object.entries(pts).map(([name, q]) => { const s = project(p, q, 960, 540); return `${name} ${s.depth > 0 ? `${s.x.toFixed(0)},${s.y.toFixed(0)}` : 'behind'} ${s.depth > 0 ? (s.pxPerUnit).toFixed(2) : ''}` }).join(' | ')
    out.push(`${n.id} beat ${beat.toFixed(2)} eye ${p.eye.map((v) => v.toFixed(0)).join(',')} fov ${p.fov.toFixed(0)} :: ${line}`)
  }
  writeFileSync('/tmp/k1/zz-lens-s1.txt', out.join('\n') + '\n')
})
