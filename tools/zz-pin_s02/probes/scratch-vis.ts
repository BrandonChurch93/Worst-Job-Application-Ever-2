import { project, toWorld } from './src/stage/camera'
import { BALL, FLIP_REACH, TIER_Y, floorZ } from './src/table/layout'
import { glassOf } from './src/scenes/pinball/kit/poses-2'
import { lens } from './src/scenes/pinball/s02/lens'
import { lensGives, seatAt } from './src/scenes/pinball/s02/hero'
import { ballAt, cups, flipperDeg, flipperOf, frame } from './src/scenes/pinball/s02/table'
const H = Number(process.env.CUPH ?? 1.3), FLOOR = -2
const w = (x: number, y: number, z: number): number[] => [...toWorld(x * BALL, y * BALL, z * BALL)]
const hid = (eye: number[], b: number[]): boolean => cups.some((c) => { for (let t = 0.02; t < 1; t += 0.02) { const p = [b[0]! + (eye[0]! - b[0]!) * t, b[1]! + (eye[1]! - b[1]!) * t, b[2]! + (eye[2]! - b[2]!) * t]; const q = toWorld(c.c[0] * BALL, c.c[1] * BALL, 0); if (Math.hypot(p[0]! - q[0], p[1]! - q[1]) < 0.75 * BALL && p[2]! < (FLOOR + H) * BALL && p[2]! > FLOOR * BALL) return true } return false })
const unit = (a: number[]): number[] => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l) }
const rows: string[] = []
let hidden = 0, run = 0, worst = 0, bad = 0, edgeOn = 0, online = 0, nolens = 0
const HOLD = Number(process.env.HOLD ?? 0)
const fl = flipperOf('left')
for (let n = frame('land'); n < frame('slam') + HOLD; n++) {
  const at = { n } as never
  if (!lensGives(at)) nolens++
  const pose = lens(at)!
  const g = glassOf(ballAt(n))
  const q = project(pose, g.at as never, 16, 9)
  const x = q.x / 16, y = q.y / 9, size = (BALL * q.pxPerUnit) / 9, half = size / 2
  const out = q.depth <= 0 || x - half * 9 / 16 < 0 || x + half * 9 / 16 > 1 || y - half < 0 || y + half > 1
  const small = size < 0.125
  if (out || small) bad++
  const h = n < frame('tripleKick') && hid(pose.eye as never, g.at as never)
  if (h) { hidden++; run++; worst = Math.max(worst, run) } else run = 0
  const seat = seatAt(at), e = unit([pose.eye[0] - g.at[0], pose.eye[1] - g.at[1], pose.eye[2] - g.at[2]])
  const face = unit([...seat.face]), tip = unit([...seat.tip])
  const shown = Math.abs(face[0]! * e[0]! + face[1]! * e[1]! + face[2]! * e[2]!)
  const off = (Math.acos(Math.min(1, Math.abs(tip[0]! * e[0]! + tip[1]! * e[1]! + tip[2]! * e[2]!))) * 180) / Math.PI
  if (shown < 0.5) edgeOn++
  if (off < 35) online++
  const a = (flipperDeg('left', n) * Math.PI) / 180
  const ft = project(pose, w(fl.pivot[0] + FLIP_REACH * Math.cos(a), fl.pivot[1] + FLIP_REACH * Math.sin(a), floorZ(1)) as never, 16, 9)
  const fp = project(pose, w(fl.pivot[0], fl.pivot[1], floorZ(1)) as never, 16, 9)
  const door = project(pose, w(5.05, TIER_Y[2]! + 3.8, floorZ(2) + 0.7) as never, 16, 9)
  const inF = (p: { x: number; y: number; depth: number }): string => `${(p.x / 16).toFixed(2)},${(p.y / 9).toFixed(2)}${p.depth > 0 && p.x > 0 && p.x < 16 && p.y > 0 && p.y < 9 ? '' : '!'}`
  rows.push(`${n} x ${x.toFixed(2)} y ${y.toFixed(2)} size ${size.toFixed(2)} shown ${shown.toFixed(2)} off ${off.toFixed(0)}${out ? ' OUT' : ''}${small ? ' SMALL' : ''}${h ? ' HID' : ''}${shown < 0.5 ? ' EDGEON' : ''}${off < 35 ? ' ONLINE' : ''} | tip ${inF(ft)} pivot ${inF(fp)} door ${inF(door)}`)
}
const names = ['land', 'stormStart', 'tripleAir', 'tripleKick', 'knock', 'edge', 'streetLand', 'crack', 'slam'] as const
console.log(names.map((k) => `${k} ${frame(k)}`).join(' | '))
const k0 = frame('tripleKick') - frame('land')
console.log(rows.filter((_, i) => i < k0 && i % 15 === 0).map((r) => r.split(' |')[0]).join('\n'))
console.log(rows.slice(k0 - 2).join('\n'))
console.log('frames', rows.length, 'out or small', bad, 'cup over his middle', hidden, 'longest run', worst, 'edge on', edgeOn, 'lens on his point (<35)', online, 'no lens', nolens)
console.log(rows.filter((r, i) => i < k0 && /OUT|SMALL|HID|EDGEON|ONLINE/.test(r)).map((r) => r.split(' |')[0]).join('\n'))
