// Scratch probe (never wired): the Street's highway AS BUILT: the table's own maker of the ramps is run for the Street and the points of its
// fixed mesh are read: every cluster of points lying on the floor (foot plates, hinge blocks), its middle and width, in the table's balls
// (x across the page, y down the Street from its top edge).
import * as THREE from 'three'
import { BALL, TIER_Y } from '../../../table/layout'
import { zone } from '../../../table/real/zone'
import { ramps } from '../../../table/real/play/ramps'
const z = zone('street')
const o = ramps.make({ kind: 'anchor', id: 'ramps.street', part: 'ramps', x: 0, y: 0, w: 0, h: 0 } as any, { list: [], byId: new Map() } as any) as THREE.Object3D
const page = (x: number, y: number): string => `(${((x + 960) / BALL).toFixed(2)}, ${((z.top + z.height / 2 - y) / BALL - TIER_Y[z.tier]!).toFixed(2)})`
o.updateMatrixWorld(true)
o.traverse((c) => {
  const m = c as THREE.Mesh
  if (!m.isMesh) return
  const p = m.geometry.getAttribute('position') as THREE.BufferAttribute
  const box = new THREE.Box3().setFromBufferAttribute(p)
  console.log(m.name, 'points', p.count, 'x', page(box.min.x, box.max.y), 'to', page(box.max.x, box.min.y), 'height', (box.min.z / BALL).toFixed(2), 'to', (box.max.z / BALL).toFixed(2), 'balls')
  if (m.name !== 'play.ramps.fixed') return
  const low: [number, number][] = []
  for (let i = 0; i < p.count; i++) if (p.getZ(i) < 0.5) low.push([p.getX(i), p.getY(i)])
  const groups: [number, number][][] = []
  for (const q of low) { const g = groups.find((h) => h.some((w) => Math.hypot(w[0] - q[0], w[1] - q[1]) < 20)); if (g) g.push(q); else groups.push([q]) }
  // Groups that touch are one.
  for (let a = 0; a < groups.length; a++) for (let b = groups.length - 1; b > a; b--) if (groups[a]!.some((w) => groups[b]!.some((q) => Math.hypot(w[0] - q[0], w[1] - q[1]) < 20))) { groups[a]!.push(...groups[b]!); groups.splice(b, 1) }
  for (const g of groups) {
    const xs = g.map((q) => q[0]); const ys = g.map((q) => q[1])
    console.log('  on the floor: middle', page((Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2), 'wide', (Math.max(...xs) - Math.min(...xs)).toFixed(0), 'by', (Math.max(...ys) - Math.min(...ys)).toFixed(0), 'pixels,', g.length, 'points')
  }
})
