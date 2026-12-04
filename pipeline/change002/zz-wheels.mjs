import { openSession, renderJob } from '../../tools/lib/capture.mjs'
const session = await openSession({ format: 'hd', assets: 'full' })
try {
  for (const frame of [9843]) {
  await renderJob(session, { kind: 'film', frame, tier: 'draft' })
  const out = await session.page.evaluate(() => {
    const cam = globalThis.__cam
    const v = { scene: globalThis.__scene }
    if (!cam || !v.scene) return ['no hook']
    const rows = []
    const B = cam.position.constructor
    v.scene.traverse((o) => {
      if (!o.isMesh || !o.geometry) return
      let vis = true
      for (let p = o; p; p = p.parent) if (!p.visible) vis = false
      if (!vis) return
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere()
      const c = o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld)
      const d = c.distanceTo(cam.getWorldPosition(new B()))
      const p = c.clone().project(cam)
      const [x, y] = [(p.x + 1) * 960, (1 - p.y) * 540]
      const chain = []
      for (let q = o; q; q = q.parent) chain.push(`${q.name || q.type}${q.userData && Object.keys(q.userData).length ? '{' + Object.entries(q.userData).map(([k, w]) => k + (typeof w === 'string' || typeof w === 'number' ? ':' + w : '')).join(',').slice(0, 90) + '}' : ''}`)
      if (!/boss-look1/.test(chain.join(' ')) || p.z > 1 || x < 1000 || x > 1920 || y < 300 || y > 1000 || d > 420) return
      rows.push(`${Math.round(x)},${Math.round(y)} d ${Math.round(d)} r ${Math.round(o.geometry.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis())} world ${c.toArray().map((n) => Math.round(n)).join(',')} | ${chain.slice(0, 5).join(' < ')}`)
    })
    return rows
  })
  console.log(frame + '\n' + out.join('\n'))
  }
} finally { await session.close() }
