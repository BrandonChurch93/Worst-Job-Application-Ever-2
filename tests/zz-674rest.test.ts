import * as THREE from 'three'
import { expect, test } from 'vitest'
import { FALL, makeFall } from '../src/arena/wounds/fall'
const snap = (g: THREE.Group): string => {
  const out: string[] = []
  g.traverse((o) => {
    const m = o as THREE.InstancedMesh
    if (m.isInstancedMesh) out.push(Array.from(m.instanceMatrix.array as Float32Array).map((n) => n.toFixed(4)).join(','))
    const mesh = o as THREE.Mesh
    if (mesh.isMesh && !m.isInstancedMesh) { const u = (mesh.material as THREE.ShaderMaterial).uniforms; const aR = mesh.geometry.getAttribute('aR'); if (aR && u?.uReach) { let far = 0; for (let i = 0; i < aR.count; i++) far = Math.max(far, aR.getX(i)); out.push(`all shown ${u.uReach.value >= far}`) } else out.push(`dust visible ${mesh.visible}`) }
  })
  return out.join('|')
}
test('order 674 trial: stones and loose pieces lie by own 12078, dust gone by 12090 at the latest; the barrel\'s by 12063', () => {
  const fall = makeFall(1, new THREE.IcosahedronGeometry(0.5, 0), new THREE.MeshBasicMaterial())
  const at = (own: number): string => { fall.pose(own, true, 1); return snap(fall.object) }
  const rest = at(FALL.strike + Math.max(FALL.rest, FALL.dustRest))
  console.log('REST strike', FALL.strike, 'rest', FALL.rest, 'dust', FALL.dustRest, 'snapshot taken at own', FALL.strike + Math.max(FALL.rest, FALL.dustRest), 'same 12066 and 12096:', rest === at(12096), 'same 12066 and 12124:', rest === at(12124), 'differs 12064:', rest !== at(12064), 'dust gone at 12066:', /dust visible false/.test(rest), 'all cracks shown:', !/all shown false/.test(rest))
  expect(at(12096)).toBe(rest)
  expect(at(12124)).toBe(rest)
  expect(rest).not.toMatch(/dust visible true|all shown false/)
  expect(at(12064)).not.toBe(rest)
  expect(FALL.strike + FALL.rest, 'the lead, 5:30 PM MT: stones and every loose piece lie still by own 12078').toBe(12078)
  expect(FALL.strike + FALL.dustRest, 'the lead, 5:30 PM MT: dust alone may thin to own 12090 at the latest').toBeLessThanOrEqual(12090)
  expect(at(12078).replace(/dust visible \w+/, '')).toBe(rest.replace(/dust visible \w+/, ''))
})
test('order 674 trial: the hit throws on its own frame, nothing of it within 64 page px of him, all of it lying by own 12036', () => {
  const fall = makeFall(1, new THREE.IcosahedronGeometry(0.5, 0), new THREE.MeshBasicMaterial())
  const meshes = (): THREE.InstancedMesh[] => { const out: THREE.InstancedMesh[] = []; fall.object.traverse((o) => { if ((o as THREE.InstancedMesh).isInstancedMesh) out.push(o as THREE.InstancedMesh) }); return out }
  const shownAt = (own: number): number => { fall.pose(own, true, 1); let n = 0; const m = new THREE.Matrix4(); if (!fall.object.visible) return 0; for (const mesh of meshes()) for (let i = 0; i < mesh.count; i++) { mesh.getMatrixAt(i, m); if (Math.abs(m.elements[0]!) + Math.abs(m.elements[1]!) + Math.abs(m.elements[2]!) > 0) n++ } return n }
  const before = shownAt(FALL.hit.at - 1), on = shownAt(FALL.hit.at), next = shownAt(FALL.hit.at + 1)
  // Nearest any piece ever comes to him, in page px, over the whole stretch.
  let near = Infinity, nearCap = Infinity
  const m = new THREE.Matrix4(), p = new THREE.Vector3()
  for (let own = FALL.hit.at; own <= 12124; own++) { fall.pose(own, true, 1); for (const mesh of meshes()) for (let i = 0; i < mesh.count; i++) { mesh.getMatrixAt(i, m); if (m.elements[0] === 0 && m.elements[1] === 0 && m.elements[2] === 0) continue; p.setFromMatrixPosition(m); const px = FALL.at[0] + p.x, py = FALL.at[1] - p.y; near = Math.min(near, Math.hypot(px - FALL.hit.from[0], py - FALL.hit.from[1])); if (own >= FALL.strike + FALL.rest) nearCap = Math.min(nearCap, Math.hypot(px - FALL.at[0], py - FALL.at[1])) } }
  fall.pose(12036, true, 1); const a = meshes().filter((x) => x.count === FALL.hit.chips || x.count === 1 || x.count === FALL.hit.sparks).map((x) => Array.from(x.instanceMatrix.array).join()).join('|')
  fall.pose(12040, true, 1); const b = meshes().filter((x) => x.count === FALL.hit.chips || x.count === 1 || x.count === FALL.hit.sparks).map((x) => Array.from(x.instanceMatrix.array).join()).join('|')
  console.log('HIT shown before', before, 'on the frame', on, 'next', next, 'nearest to him page px', near.toFixed(1), 'nearest to the cap middle at rest page px', nearCap.toFixed(1), 'hit pieces same on 12036 and 12040:', a === b)
  expect(before).toBe(0)
  // Drawn from the hit + `hidden` frames (the flash covers the place before): the pieces' mesh is the one of 25.
  const bitsDrawn = (own: number): boolean => { fall.pose(own, true, 1); return meshes().filter((x) => x.count === FALL.hit.chips || x.count === 1).every((x) => x.visible) }
  console.log('HIT pieces drawn on own 11997:', bitsDrawn(11997), '11998:', bitsDrawn(11998), '11999:', bitsDrawn(11999), '12040:', bitsDrawn(12040))
  expect(bitsDrawn(FALL.hit.at + FALL.hit.hidden)).toBe(true)
  expect(bitsDrawn(FALL.hit.at + FALL.hit.hidden - 1)).toBe(false)
  expect(on).toBeGreaterThan(20)
  expect(near).toBeGreaterThan(64)
  expect(a).toBe(b)
})
