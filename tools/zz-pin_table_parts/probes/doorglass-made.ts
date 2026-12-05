// Scratch probe (never wired): every glass mesh of the revolving door as made, seen or not: the middle and size of its own shape before any move.
import * as THREE from 'three'
import { parts, partsAt, tableShapes, WHIRL } from '../kit/table-parts'
import { at } from '../clock'
const n = at(process.argv[2]!) + Number(process.argv[3] ?? 0)
const list = tableShapes(partsAt(n)) as any[]
const s = list.find((x) => x.part === WHIRL.part)
const ctx: any = { page: 'pinball', list, byId: new Map(list.map((x) => [x.id, x])), time: 0, scroll: 0, turning: false, width: 1920, top: 0, tall: 1080, light: () => {} }
const mk = parts[WHIRL.part]!
const o = mk.make(s, ctx)
mk.pose?.(o, s, ctx)
o.traverse((m) => {
  const g = (m as THREE.Mesh).geometry as THREE.BufferGeometry | undefined
  if (!g || !/wing|stump|rib|glass/.test(m.name + (m.parent?.name ?? ''))) return
  g.computeBoundingBox()
  const c = g.boundingBox!.getCenter(new THREE.Vector3())
  const z = g.boundingBox!.getSize(new THREE.Vector3())
  console.log((m.name || m.parent?.name), m.visible && (m.parent?.visible ?? true) ? 'seen' : 'unseen', 'own mid', c.x.toFixed(0), c.y.toFixed(0), c.z.toFixed(0), 'size', z.x.toFixed(0), z.y.toFixed(0), z.z.toFixed(0), 'angle', ((Math.atan2(c.y, c.x) * 180) / Math.PI).toFixed(0))
})
