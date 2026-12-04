import { openSession, renderJob } from '../../tools/lib/capture.mjs'
const session = await openSession({ format: 'hd', assets: 'full' })
try {
  await renderJob(session, { kind: 'film', frame: 4520, tier: 'draft' })
  const out = await session.page.evaluate(() => {
    const { app, THREE } = window.__h
    const r = app.engine.renderer
    const W = app.format.width, H = app.format.height
    const t = new THREE.WebGLRenderTarget(W, H, { depthBuffer: true })
    const scene = app.view.scene, cam = app.camera
    scene.updateMatrixWorld(true)
    const res = {}
    const buf = new Uint8Array(W * H * 4)
    const drawn = (o) => o.isMesh || o.isPoints || o.isLine || o.isSprite
    const was = { back: scene.background, world: scene.matrixWorldAutoUpdate, auto: r.autoClear }
    scene.background = null
    scene.matrixWorldAutoUpdate = false
    r.autoClear = false
    for (const [name, pick] of [['G', (o) => o.userData.part === 'type' && o.userData.shape !== undefined], ['sheet', (o) => o.userData.part === 'type' && o.userData.shape === undefined], ['sign', (o) => o.userData.shape === 'crank-sign']]) {
      const kept = []
      scene.traverse((o) => { if (drawn(o)) { kept.push([o, o.visible]); o.visible = o.visible && pick(o) } })
      r.setRenderTarget(t)
      r.setClearColor(0x000000, 0)
      r.clear(true, true, true)
      r.render(scene, cam)
      r.readRenderTargetPixels(t, 0, 0, W, H, buf)
      let a = 0, c = 0, x0 = W, x1 = -1, y0 = H, y1 = -1
      for (let i = 0; i < W * H; i++) {
        if (buf[i * 4 + 3] > 0) a++
        if (buf[i * 4] > 40 || buf[i * 4 + 1] > 40 || buf[i * 4 + 2] > 40 || buf[i * 4 + 3] >= 64) {
          const x = i % W, y = H - 1 - ((i / W) | 0)
          if (x > 880 && x < 1480 && y > 450 && y < 650) { c++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
        }
      }
      res[name] = { n: kept.filter(([o, v]) => v && pick(o)).length, alpha: a, inSign: c, box: [x0, y0, x1, y1] }
      for (const [o, v] of kept) o.visible = v
    }
    const info = []
    scene.traverse((o) => { if (drawn(o) && o.userData.part === 'type') { const m = Array.isArray(o.material) ? o.material[0] : o.material; info.push(`${o.userData.shape ?? 'sheet'} ${m.type} transparent ${m.transparent} blending ${m.blending} depthWrite ${m.depthWrite} colorWrite ${m.colorWrite} opacity ${m.opacity} premult ${m.premultipliedAlpha} layers ${o.layers.mask} order ${o.renderOrder} frustum ${o.frustumCulled}`) } })
    scene.background = was.back
    scene.matrixWorldAutoUpdate = was.world
    r.autoClear = was.auto
    r.setRenderTarget(null)
    return { res, info: info.slice(0, 20) }
  })
  console.log(JSON.stringify(out.res))
  console.log(out.info.join('\n'))
} finally { await session.close() }
