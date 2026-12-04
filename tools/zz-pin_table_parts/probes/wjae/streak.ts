// Scratch probe (never wired): what the lens's line of sight through a place on the page meets in the old loader's built things (the drain's pipe, its
// collars, cap and laid shadows), in sequence 5 on a frame: mesh by mesh, nearest first.
import * as THREE from 'three'
import { draw } from '../s05/table'
import { lens } from '../s05/lens'
import { basis, project } from '../../../stage/camera'
import { parts as FRAME } from '../../../table/real/frame'
import { real } from '../../../table/real'
import { parts as KIT } from '../kit/table-parts'
import { local, zoneOf } from '../../../table/real/zone'
const n = Number(process.argv[2]), W = 960, H = 540
const list: any[] = []
draw({ n } as never, list as never)
const ctx: any = { page: 'pinball', list, byId: new Map(list.map((x) => [x.id, x])), time: 0, scroll: 0, turning: false, width: 1920, top: 0, tall: 1080, light: () => {} }
const pose = lens({ n } as never)!
const { right, up, forward } = basis(pose)
const f = H / 2 / Math.tan((pose.fov * Math.PI) / 360)
const dirOf = (px: number, py: number): THREE.Vector3 => new THREE.Vector3(...forward).addScaledVector(new THREE.Vector3(...right), (px - W / 2) / f).addScaledVector(new THREE.Vector3(...up), (H / 2 - py) / f).normalize()
{ const d = dirOf(800, 268), p = new THREE.Vector3(...pose.eye).addScaledVector(d, 500), q = project(pose, [p.x, p.y, p.z], W, H); console.log('check of the line of sight: 800,268 comes back as', q.x.toFixed(1), q.y.toFixed(1)) }
const shapes = list.filter((s) => s.part === 'loader' && String(s.id).startsWith('whole.loader.'))
console.log('other things on the list near the drain:', [...new Set(list.filter((s) => /drain|riser|outlet|apron|shadow|shade/i.test(String(s.id) + ' ' + String(s.part))).map((s) => `${s.part}:${s.kind}`))].join(', '))
console.log('loader shapes', shapes.map((s) => s.id).join(', '))
const ALL: Record<string, any> = { ...real.parts, ...KIT }
const others = list.filter((s) => s.part !== 'loader' && ALL[s.part] && (() => { try { return ALL[s.part].key(s, ctx) } catch { return null } })())
console.log('others built:', others.map((s) => `${s.id}(${s.part})`).join(', ').slice(0, 1500))
const built = [...shapes, ...others].map((s) => { let o: THREE.Object3D; try { o = ALL[s.part].make(s, ctx); ALL[s.part].pose?.(o, s, ctx) } catch (e) { console.log('  not built', s.id, String(e).slice(0, 90)); o = new THREE.Group() } o.updateMatrixWorld(true); let off: number[] = [0, 0, 0]; try { off = local(zoneOf(s), 960, 540, 0) } catch { /* a thing with no zone lies in the world's own frame */ } return { s, o, off } })
for (const [px, py] of process.argv.slice(3).map((a) => a.split(',').map(Number)) as [number, number][]) {
  const d = dirOf(px, py)
  const hits: string[] = []
  for (const b of built) {
    const ray = new THREE.Raycaster(new THREE.Vector3(pose.eye[0] + b.off[0], pose.eye[1] + b.off[1], pose.eye[2] + b.off[2]), d, 0, 1e5)
    b.o.traverse((c) => { const m = (c as THREE.Mesh).material as THREE.Material | undefined; if (m) m.side = THREE.DoubleSide })
    for (const h of ray.intersectObject(b.o, true)) {
      const m = (h.object as THREE.Mesh).material as THREE.Material
      hits.push(`${h.distance.toFixed(0)}: ${b.s.id}/${h.object.name || '(no name)'} mat ${m.name || m.type}${m.transparent ? ' clear ' + m.opacity : ''} z ${h.point.z.toFixed(1)} face-normal-z ${h.face ? h.face.normal.z.toFixed(2) : ''}`)
    }
  }
  hits.sort((a, b) => parseFloat(a) - parseFloat(b))
  console.log(px, py, '\n   ' + hits.slice(0, 10).join('\n   '))
}
for (const b of built.filter((x) => x.s.id.endsWith('.last'))) {
  console.log('zone', JSON.stringify({ id: zoneOf(b.s).id, tier: (zoneOf(b.s) as any).tier, floor: (zoneOf(b.s) as any).floor, top: (zoneOf(b.s) as any).top, height: (zoneOf(b.s) as any).height }), 'off', b.off.map((v) => v.toFixed(0)).join(','), 'eye', pose.eye.map((v) => v.toFixed(0)).join(','))
  b.o.traverse((c) => { const m = c as THREE.Mesh; if (!m.isMesh) return; m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox!; const mat = m.material as THREE.Material; console.log('  mesh', m.name, mat.name || mat.type, 'verts', m.geometry.attributes.position!.count, 'box', [bb.min.x, bb.max.x, bb.min.y, bb.max.y, bb.min.z, bb.max.z].map((v) => v.toFixed(0)).join(' '), 'order', m.renderOrder, mat.transparent ? 'clear' : '', 'depthWrite', mat.depthWrite) })
}
// A map over a window of the page: for each named clear mesh, how far its wall turns from the eye where the line of sight meets it (the most of all meetings), written as text for a picture.
if (process.env.MAP) {
  const [x0, y0, x1, y1] = process.env.MAP.split(',').map(Number) as [number, number, number, number]
  const fs = await import('node:fs')
  for (const name of ['hardware.tube', 'loader.drain.last']) {
    const b = built.find((q) => { let has = false; q.o.traverse((c) => { if (c.name === name) has = true }); return has })!
    let m!: THREE.Object3D
    b.o.traverse((c) => { if (c.name === name) m = c })
    const rows: string[] = []
    for (let y = y0; y < y1; y++) {
      const row: number[] = []
      for (let x = x0; x < x1; x++) {
        const d = dirOf(x + 0.5, y + 0.5)
        const ray = new THREE.Raycaster(new THREE.Vector3(pose.eye[0] + b.off[0], pose.eye[1] + b.off[1], pose.eye[2] + b.off[2]), d, 0, 1e5)
        let e = 0
        for (const h of ray.intersectObject(m, false)) if (h.face) e = Math.max(e, Math.pow(1 - Math.abs(h.face.normal.dot(d)), 1.9))
        row.push(Math.round(e * 255))
      }
      rows.push(row.join(' '))
    }
    fs.writeFileSync(`/tmp/map-${name}.pgm`, `P2\n${x1 - x0} ${y1 - y0}\n255\n${rows.join('\n')}\n`)
    console.log('map written', name)
  }
}
