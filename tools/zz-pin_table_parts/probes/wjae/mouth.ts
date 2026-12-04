// Scratch probe (never wired): the old table's built things round the drain's mouth below the Street's foot, read from the old makers' own geometry.
import * as THREE from 'three'
import { fixedShapes } from '../../../table/draw'
import { APRON_Y, BALL, floorZ } from '../../../table/layout'
import { zone } from '../../../table/real/zone'
import { drain } from '../../../table/real/hardware/apron'
import { apron } from '../../../table/real/frame/apron'
import { config } from '../../../config'
const [x0, x1, y0, y1] = process.argv.slice(2, 6).map(Number) as [number, number, number, number]
const say = (name: string, z: { top: number; height: number; floor: number }, pos: ArrayLike<number>): void => {
  // local: x = page x - 960, y = zone middle - page y, z = height over the zone's floor
  let n = 0; const b = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]
  for (let i = 0; i < pos.length; i += 3) {
    const X = (pos[i]! + 960) / BALL, Y = (z.top + z.height / 2 - pos[i + 1]!) / BALL, Z = (pos[i + 2]! + z.floor - floorZ(2) * BALL) / BALL
    if (X < x0 || X > x1 || Y < y0 || Y > y1) continue
    n++; b[0] = Math.min(b[0]!, X); b[1] = Math.max(b[1]!, X); b[2] = Math.min(b[2]!, Y); b[3] = Math.max(b[3]!, Y); b[4] = Math.min(b[4]!, Z); b[5] = Math.max(b[5]!, Z)
  }
  if (n) console.log(name, 'points', n, 'across', b[0]!.toFixed(2), b[1]!.toFixed(2), 'down', b[2]!.toFixed(2), b[3]!.toFixed(2), 'over the Street floor', b[4]!.toFixed(2), b[5]!.toFixed(2))
}
const zl = zone('last')
const d = drain(zl)
say('hardware.static (the tube mouth collar)', zl, d.G.done().getAttribute('position').array)
say('hardware.tube (the clear tube)', zl, d.C.done().getAttribute('position').array)
// the tube's top by its place down the page
const tp = d.C.done().getAttribute('position').array
for (let y = 50.1; y < 51.05; y += 0.1) { let top = -9, lo = 9; for (let i = 0; i < tp.length; i += 3) { const Y = (zl.top + zl.height / 2 - tp[i + 1]!) / BALL; if (Math.abs(Y - y) < 0.05) { const Z = (tp[i + 2]! + zl.floor - floorZ(2) * BALL) / BALL; top = Math.max(top, Z); lo = Math.min(lo, Z) } } console.log('tube at', y.toFixed(1), 'down the page: from', lo.toFixed(2), 'to', top.toFixed(2)) }
try {
  const za = zone('apron')
  const ay = APRON_Y * BALL, af = za.floor, slab = (config as unknown as { scale: { heights: { slab: number } } }).scale.heights.slab
  const sh = (id: string, x: number, y: number, w: number, h: number, a: number, b: number) => ({ id, part: 'table-frame', kind: 'box', x, y, w, h, z0: af + a, z1: af + b, tone: 'paper' })
  const list = [...fixedShapes(), sh('apron-left', 312, ay + 24, 520, 144, 0, slab), sh('apron-right', 1088, ay + 24, 520, 144, 0, slab), sh('apron-card', 352, ay + 56, 440, 80, slab, slab + 1)] as never[]
  const ctx = { page: 'step3', list, byId: new Map((list as { id: string }[]).map((s) => [s.id, s])), time: 0, scroll: 0, turning: false, width: 1920, top: 0, tall: 0, light: () => {} } as never
  const o = apron(za, ctx)
  console.log('slab height', slab, 'pixels')
  o.traverse((m) => { const g = (m as THREE.Mesh).geometry; if (g) say('apron ' + m.name, za, g.getAttribute('position').array) })
} catch (e) { console.log('apron: not built here:', String(e).slice(0, 200)) }
