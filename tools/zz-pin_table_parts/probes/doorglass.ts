// Scratch probe (never wired): the revolving door's drawn glass on frames about a name of the take: each seen mesh, the middle of its box from the post (pixels: along the page, up the page, over the floor) and the angle of that middle round the post.
import * as THREE from 'three'
import { parts, partsAt, tableShapes, WHIRL } from '../kit/table-parts'
import { ballAt } from '../kit/path'
import { at } from '../clock'
import { BALL } from '../../../table/layout'
import { localBalls, zone } from '../../../table/real/zone'
const name = process.argv[2]!
const offs = process.argv.slice(3).map(Number)
for (const d of offs) {
  const n = at(name) + d
  const list = tableShapes(partsAt(n)) as any[]
  const s = list.find((x) => x.part === WHIRL.part)
  if (!s) { console.log(name, d, 'no door in the list'); continue }
  const ctx: any = { page: 'pinball', list, byId: new Map(list.map((x) => [x.id, x])), time: 0, scroll: 0, turning: false, width: 1920, top: 0, tall: 1080, light: () => {} }
  const mk = parts[WHIRL.part]!
  const o = mk.make(s, ctx)
  mk.pose?.(o, s, ctx)
  o.updateMatrixWorld(true)
  const rotor = o.children[0]!
  const hub = new THREE.Vector3().setFromMatrixPosition(rotor.matrixWorld)
  const b = ballAt(n)
  const he = localBalls(zone('corporate'), b.x, b.y)
  const lines: string[] = []
  o.traverse((m) => {
    if (!(m as THREE.Mesh).isMesh) return
    let seen = m.visible
    m.traverseAncestors((p) => { if (!p.visible) seen = false })
    if (!seen || !/wing|stump|rib|glass/.test(m.name + (m.parent?.name ?? ''))) return
    const box = new THREE.Box3().setFromObject(m, true)
    const c = box.getCenter(new THREE.Vector3()).sub(hub).divideScalar(BALL)
    const size = box.getSize(new THREE.Vector3())
    lines.push(`${m.name || m.parent?.name} mid ${c.x.toFixed(2)} ${c.y.toFixed(2)} ${c.z.toFixed(2)} size ${size.x.toFixed(0)} ${size.y.toFixed(0)} ${size.z.toFixed(0)} angle ${((Math.atan2(c.y, c.x) * 180) / Math.PI).toFixed(0)}`)
  })
  console.log(name, d, 'hub', hub.x.toFixed(0), hub.y.toFixed(0), hub.z.toFixed(0), 'he from hub (balls)', ((he[0] - hub.x) / BALL).toFixed(2), ((he[1] - hub.y) / BALL).toFixed(2), 'rotor turn', ((rotor.rotation.z * 180) / Math.PI).toFixed(0))
  for (const l of lines) console.log('  ', l)
}
