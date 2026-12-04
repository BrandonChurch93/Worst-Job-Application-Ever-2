import { test } from 'vitest'
import { lens } from '../src/scenes/pinball/s04/lens'
import { lens as lens5 } from '../src/scenes/pinball/s05/lens'
import { atOf } from '../src/scenes/pinball/contract'
test('scan', () => {
  let prev: any = null
  for (let n = 870; n <= 890; n++) { const p: any = (n < 876 ? lens : lens5)(atOf(n)); const d = prev ? Math.hypot(p.eye[0] - prev.eye[0], p.eye[1] - prev.eye[1], p.eye[2] - prev.eye[2]) : 0; const t = prev ? Math.hypot(p.target[0] - prev.target[0], p.target[1] - prev.target[1], p.target[2] - prev.target[2]) : 0
    console.log(`s19 ${n} eye ${p.eye.map((x: number) => x.toFixed(0)).join(',')} target ${p.target.map((x: number) => x.toFixed(0)).join(',')} fov ${p.fov.toFixed(1)} eyeStep ${d.toFixed(0)} targetStep ${t.toFixed(0)}`); prev = p }
})
