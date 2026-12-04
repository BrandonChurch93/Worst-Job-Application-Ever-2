// Scratch probe (never wired): what a line straight down through the shaft's torn floor meets, mesh by mesh, with heights over the band's top.
import * as THREE from 'three'
import { parts, partsAt, tableShapes, BLOWN, STRUCK } from '../kit/table-parts'
import { ballAt } from '../kit/path'
import { at } from '../clock'
import { DOORS } from '../../../table/draw'
import { BALL, table } from '../../../table/layout'
import { localBalls, zone } from '../../../table/real/zone'
const n = Number(process.argv[2])
const list = tableShapes(partsAt(n)) as any[]
const s = list.find((x) => x.part === BLOWN.part)
console.log('shape', s?.id, s?.part, 'v', JSON.stringify(s?.v))
const ctx: any = { page: 'pinball', list, byId: new Map(list.map((x) => [x.id, x])), time: 0, scroll: 0, turning: false, width: 1920, top: 0, tall: 1080, light: () => {} }
const mk = parts[BLOWN.part]!
const o = mk.make(s, ctx)
mk.pose?.(o, s, ctx)
o.updateMatrixWorld(true)
const z = zone('corporate')
const m = table.models.find((x) => x.id === 'corporate.hq')!
const zA = localBalls(z, m.box[0], m.box[1])[2] + (DOORS.plate + DOORS.plateH) * BALL
const kb = ballAt(at(STRUCK.names[0]!))
const he = localBalls(z, kb.x, kb.y)
for (const [dx, dy] of [[0, 0], [30, 0], [-30, 0], [0, 30], [0, -30], [40, 40]] as [number, number][]) {
  const ray = new THREE.Raycaster(new THREE.Vector3(he[0] + dx, he[1] + dy, zA + 40), new THREE.Vector3(0, 0, -1), 0, 200)
  const hits = ray.intersectObject(o, true).filter((h) => { let v = true; h.object.traverseAncestors((p) => { if (!p.visible) v = false }); return v && h.object.visible })
  console.log('at', dx, dy, hits.map((h) => `${h.object.name} ${(h.point.z - zA).toFixed(2)}${(h.object as any).material?.transparent ? ' clear' : ''}${(h.object as any).material?.side === THREE.DoubleSide ? ' both' : ''}`).join(' | '))
}

// Slanted, as a lens over the front sees it: down toward the back at the angle given.
const deg = Number(process.argv[3] ?? 26) * Math.PI / 180
for (const [dx, dy] of [[0, -40], [0, -20], [0, 0], [0, 20], [0, 40], [-40, 0], [40, 0]] as [number, number][]) {
  const dir = new THREE.Vector3(0, Math.cos(deg), -Math.sin(deg))
  const through = new THREE.Vector3(he[0] + dx, he[1] + dy, zA + 0.5)
  const ray = new THREE.Raycaster(through.clone().addScaledVector(dir, -30), dir, 0, 600)
  const hits = ray.intersectObject(o, true).filter((h) => { let v = true; h.object.traverseAncestors((p) => { if (!p.visible) v = false }); return v && h.object.visible })
  console.log('slanted through', dx, dy, hits.slice(0, 6).map((h) => `${h.object.name} z ${(h.point.z - zA).toFixed(1)} y ${(h.point.y - he[1]).toFixed(0)}`).join(' | '))
}
