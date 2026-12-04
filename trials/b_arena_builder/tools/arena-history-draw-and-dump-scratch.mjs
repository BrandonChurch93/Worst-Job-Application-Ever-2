// node /tmp/probe/hist.mjs TREE TAG f1,f2,...  : one fresh session, the frames drawn in that order on the film's own lens (preview, draft);
// the last frame's picture goes to /tmp/p197-<last>-<TAG>.png and what the scene holds after it to /tmp/probe/dump-<last>-<TAG>.json
import fs from 'node:fs'
const [tree, tag, list] = process.argv.slice(2)
const frames = list.split(',').map(Number)
const { openSession, readCanvas } = await import(`${tree}/tools/lib/capture.mjs`)
const { sources } = await import(`${tree}/tools/lib/film-render.mjs`)
const session = await openSession({ format: 'preview', assets: 'full' })
let code = 0
try {
  await session.page.context().addInitScript(() => {
    window.__objs = []
    window.__mats = []
    for (const [key, name] of [['isObject3D', '__objs'], ['isMaterial', '__mats']]) {
      Object.defineProperty(Object.prototype, key, {
        configurable: true,
        get() { return undefined },
        set(v) { window[name].push(this); Object.defineProperty(this, key, { value: v, writable: true, configurable: true, enumerable: true }) }
      })
    }
  })
  await session.page.reload()
  await session.page.evaluate(() => window.showcase.ready)
  let png = null
  for (const f of frames) {
    await sources.film.draw(session.page, f, 'draft', 'beauty')
    png = await readCanvas(session.page)
    console.log(`hist ${tag}: drew ${f}`)
  }
  const last = frames[frames.length - 1]
  fs.writeFileSync(`/tmp/p197-${last}-${tag}.png`, png)
  const dump = await session.page.evaluate(() => {
    const r = (n) => Math.round(n * 1e5) / 1e5
    const h = (a, keep) => { let x = 0; for (let i = 0; i < a.length; i++) { if (keep && !keep(i)) continue; x = (Math.imul(x, 31) + Math.round(a[i] * 1000)) | 0 } return x }
    const num = (v) => typeof v === 'number' ? r(v) : typeof v === 'boolean' ? v : v === null ? null : v && v.isColor ? [r(v.r), r(v.g), r(v.b)] : v && v.isTexture ? undefined : v && typeof v.toArray === 'function' ? v.toArray().map(r) : Array.isArray(v) ? (v.every((x) => typeof x === 'number') ? v.map(r) : v.every((x) => x && typeof x.toArray === 'function' && !x.isTexture) ? v.map((x) => x.toArray().map(r)) : undefined) : undefined
    const out = {}
    const pathOf = (o) => { const p = []; for (let q = o; q; q = q.parent) p.unshift((q.name || q.type) + (q.parent ? '#' + q.parent.children.indexOf(q) : '')); return p.join('/') }
    const mats = window.__mats
    window.__objs.forEach((o, i) => {
      let vis = true
      for (let q = o; q; q = q.parent) if (!q.visible) { vis = false; break }
      const row = { v: vis, m: Array.from(o.matrixWorld.elements).map(r), auto: o.matrixAutoUpdate, order: o.renderOrder, casts: o.castShadow, culled: o.frustumCulled }
      if (o.isLight) {
        row.light = [r(o.intensity), r(o.color.r), r(o.color.g), r(o.color.b), o.distance === undefined ? null : r(o.distance)]
        if (o.shadow) row.shadow = [o.shadow.autoUpdate, o.shadow.needsUpdate, o.shadow.intensity === undefined ? null : r(o.shadow.intensity), r(o.shadow.radius), r(o.shadow.bias), r(o.shadow.normalBias), o.shadow.camera.far === undefined ? null : r(o.shadow.camera.far), Array.from(o.shadow.camera.projectionMatrix.elements).map(r), Array.from(o.shadow.camera.matrixWorld.elements).map(r)]
      }
      if (o.isCamera) row.proj = Array.from(o.projectionMatrix.elements).map(r)
      if (o.isInstancedMesh) {
        const a = o.instanceMatrix.array
        const shown = (k) => { for (let j = 0; j < 12; j++) if (a[k * 16 + j] !== 0) return true; return false }
        row.count = o.count
        row.im = h(a)
        row.ic = o.instanceColor ? h(o.instanceColor.array, (j) => shown(Math.floor(j / 3))) : null
        if (o.geometry) for (const [n, at] of Object.entries(o.geometry.attributes)) if (at.isInstancedBufferAttribute) row['ia.' + n] = h(at.array, (j) => shown(Math.floor(j / at.itemSize)))
      }
      if (o.geometry) {
        const g = o.geometry
        row.geo = [g.drawRange.start, g.drawRange.count === Infinity ? -1 : g.drawRange.count]
        for (const [n, at] of Object.entries(g.attributes)) if (!at.isInstancedBufferAttribute && at.array && at.array.length < 3e6) row['a.' + n] = h(at.array)
      }
      if (o.material) row.mat = (Array.isArray(o.material) ? o.material : [o.material]).map((m) => mats.indexOf(m))
      out[`o${i} ${pathOf(o)}`] = row
    })
    mats.forEach((mt, i) => {
      const q = {}
      for (const key of ['color', 'emissive', 'opacity', 'emissiveIntensity', 'metalness', 'roughness', 'envMapIntensity', 'visible', 'transparent', 'clearcoat', 'specularIntensity', 'depthWrite', 'depthTest', 'side', 'alphaTest', 'blending', 'toneMapped']) { const x = num(mt[key]); if (x !== undefined) q[key] = x }
      if (mt.uniforms) for (const [u, w] of Object.entries(mt.uniforms)) { const x = w ? num(w.value) : undefined; if (x !== undefined) q['u.' + u] = x }
      if (mt.userData) for (const [u, w] of Object.entries(mt.userData)) { const x = w && w.value !== undefined ? num(w.value) : num(w); if (x !== undefined) q['d.' + u] = x }
      out[`m${i} ${mt.name || mt.type}`] = q
    })
    return out
  })
  fs.writeFileSync(`/tmp/probe/dump-${last}-${tag}.json`, JSON.stringify(dump))
  console.log(`hist ${tag}: ${Object.keys(dump).length} rows; problems: ${[...new Set(session.problems)].slice(0, 3).join(' | ')}`)
} catch (e) {
  console.error(`hist ${tag}: ${String(e && e.stack ? e.stack : e).split('\n').slice(0, 4).join(' / ')}`)
  code = 1
} finally {
  await session.close()
}
process.exit(code)
