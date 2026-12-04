import { bossPlaceAt } from './act'
import { BARREL } from './breaks'

const clamp = (t: number): number => Math.max(0, Math.min(1, t))
const smooth = (t: number): number => { const k = clamp(t); return k * k * (3 - 2 * k) }
const out3 = (t: number): number => 1 - Math.pow(1 - clamp(t), 3)
const mix = (a: number, b: number, k: number): number => a + (b - a) * k

let begun: { from: [number, number, number]; yaw: number } | null = null
export function barrelFrom(): { from: [number, number, number]; yaw: number } {
  if (begun) return begun
  const at = bossPlaceAt(BARREL.shearAt)
  begun = { from: [at.x + Math.cos(at.heading) * BARREL.ahead, at.y + Math.sin(at.heading) * BARREL.ahead, BARREL.mount], yaw: at.heading }
  return begun
}
export interface BarrelPose { x: number; y: number; z: number; yaw: number; pitch: number; roll: number; free: number; gone: boolean }
export function barrelAt(frame: number): BarrelPose | null {
  const B = BARREL
  if (frame < B.shearAt) return null
  const { from, yaw: yaw0 } = barrelFrom()
  const free = smooth((frame - B.shearAt) / B.blend)
  const landYaw = B.yaw + B.swing
  if (frame <= B.landAt) {
    const u = (frame - B.shearAt) / (B.landAt - B.shearAt)
    return { x: mix(from[0], B.land[0], u), y: mix(from[1], B.land[1], u), z: mix(from[2], B.low, u) + B.high * 4 * u * (1 - u), yaw: mix(yaw0, yaw0 + Math.atan2(Math.sin(landYaw - yaw0), Math.cos(landYaw - yaw0)), smooth(u)), pitch: B.nose - 2 * Math.PI * B.turns * (1 - smooth(u)), roll: 2 * Math.PI * u, free, gone: false }
  }
  if (frame >= B.blown.at) {
    const W = B.blown, u = clamp((frame - W.at) / W.frames)
    return { x: B.rest[0] + W.by[0] * u, y: B.rest[1] + W.by[1] * u, z: mix(B.low, W.low, u) + W.high * 4 * u * (1 - u), yaw: B.yaw + W.yaw * u, pitch: B.nose - 2 * Math.PI * W.turns * u, roll: B.roll + W.roll * u, free: 1, gone: u >= 1 }
  }
  const v = frame - B.landAt, s = out3(v / B.skid), h = v / B.hops
  const hop = h < 1 ? Math.sin(Math.PI * h) : h < 1.6 ? 0.3 * Math.sin(Math.PI * (h - 1) / 0.6) : 0
  return { x: mix(B.land[0], B.rest[0], s), y: mix(B.land[1], B.rest[1], s), z: B.low + B.hop * hop, yaw: mix(landYaw, B.yaw, s), pitch: B.nose + B.rock * hop * (h < 1 ? 1 : -0.5), roll: B.roll * s, free: 1, gone: false }
}

export interface BarrelSpark { frame: number; x: number; y: number; z: number; from: [number, number]; force: number }
export function barrelSparks(): BarrelSpark[] {
  const B = BARREL, { from } = barrelFrom()
  const n = Math.hypot(B.land[0] - from[0], B.land[1] - from[1])
  const way: [number, number] = [(B.land[0] - from[0]) / n, (B.land[1] - from[1]) / n]
  const again = barrelAt(B.landAt + B.hops)!
  return [
    { frame: B.shearAt, x: from[0], y: from[1], z: from[2] - B.wide, from: [-way[0], -way[1]], force: B.sparks[0] },
    { frame: B.landAt, x: B.land[0], y: B.land[1], z: 4, from: [-way[0], -way[1]], force: B.sparks[1] },
    { frame: B.landAt + B.hops, x: again.x, y: again.y, z: 4, from: [-way[0], -way[1]], force: B.sparks[2] }
  ]
}
