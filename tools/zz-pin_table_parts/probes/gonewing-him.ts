// Scratch probe (never wired): the gone wing against him on each frame from its name: the wing's nearest point to his middle (balls; his glass is half a ball), and the wing's height.
import * as THREE from 'three'
import { parts, partsAt, tableShapes, WHIRL, WEAR } from '../kit/table-parts'
import { ballAt } from '../kit/path'
import { at } from '../clock'
import { BALL } from '../../../table/layout'
import { localBalls, zone } from '../../../table/real/zone'
const last = Number(process.argv[2] ?? 30)
for (let d = 0; d <= last; d++) {
  const n = at(WEAR.gone) + d
  const list = tableShapes(partsAt(n)) as any[]
  const s = list.find((x) => x.part === WHIRL.part)
  const ctx: any = { page: 'pinball', list, byId: new Map(list.map((x) => [x.id, x])), time: 0, scroll: 0, turning: false, width: 1920, top: 0, tall: 1080, light: () => {} }
  const mk = parts[WHIRL.part]!
  const o = mk.make(s, ctx)
  mk.pose?.(o, s, ctx)
  o.updateMatrixWorld(true)
  const b = ballAt(n)
  const he = localBalls(zone('corporate'), b.x, b.y)
  const mid = new THREE.Vector3(he[0], he[1], (he[2] ?? 0) + BALL / 2)
  o.traverse((m) => {
    if (!(m as THREE.Mesh).isMesh || !m.visible || !m.parent?.visible || !/wing\.\d/.test(m.parent?.name ?? '')) return
    const g = (m as THREE.Mesh).geometry
    const p = g.getAttribute('position')
    let least = Infinity
    let lo = Infinity
    let hi = -Infinity
    const v = new THREE.Vector3()
    const c = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]
    for (let i = 0; i + 2 < p.count; i += 3) {
      for (let j = 0; j < 3; j++) { c[j]!.fromBufferAttribute(p, i + j).applyMatrix4(m.matrixWorld); lo = Math.min(lo, c[j]!.z); hi = Math.max(hi, c[j]!.z) }
      // Points all over each triangle, not its corners alone.
      for (let e = 0; e <= 8; e++) for (let f = 0; e + f <= 8; f++) { v.set(0, 0, 0).addScaledVector(c[0]!, e / 8).addScaledVector(c[1]!, f / 8).addScaledVector(c[2]!, (8 - e - f) / 8); least = Math.min(least, v.distanceTo(mid)) }
    }
    console.log('wingGone +' + d, m.parent?.name, 'nearest point to his middle', (least / BALL).toFixed(2), 'balls; wing from', (lo / BALL).toFixed(2), 'to', (hi / BALL).toFixed(2), 'over the floor; his height', ((he[2] ?? 0) / BALL).toFixed(2))
  })
}
