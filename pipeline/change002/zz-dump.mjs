import fs from 'node:fs'
import path from 'node:path'
import { args } from '../../tools/lib/paths.mjs'
import { openSession, renderJob } from '../../tools/lib/capture.mjs'

const a = args()
const out = String(a.out)
fs.mkdirSync(out, { recursive: true })
const order = String(a.frames).split(',').map(Number)
const session = await openSession({ format: String(a.format ?? 'hd'), assets: 'full' })
try {
  await session.page.evaluate(() => {
    const h = (arr) => {
      if (!arr) return 'none'
      const b = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength)
      let x = 0x811c9dc5
      for (let i = 0; i < b.length; i++) { x ^= b[i]; x = Math.imul(x, 0x01000193) }
      return (x >>> 0).toString(16) + ':' + arr.length
    }
    const f32 = (list) => h(new Float32Array(list))
    const val = (v) => {
      if (v === null || v === undefined) return String(v)
      if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') return String(v)
      if (v.isTexture) return 'tex' + (v.image && v.image.data ? '=' + h(v.image.data) : (v.image ? (v.image.width + 'x' + v.image.height) : ''))
      if (v.elements) return 'm' + f32(v.elements)
      if (v.isColor) return 'c' + [v.r, v.g, v.b].join(',')
      if (v.isVector4 || v.isQuaternion) return [v.x, v.y, v.z, v.w].join(',')
      if (v.isVector3) return [v.x, v.y, v.z].join(',')
      if (v.isVector2) return [v.x, v.y].join(',')
      if (ArrayBuffer.isView(v)) return h(v)
      if (Array.isArray(v)) return '[' + v.map(val).join(';') + ']'
      if (typeof v === 'object') { try { return '{' + Object.keys(v).sort().slice(0, 40).map((k) => k + '=' + val(v[k])).join(';') + '}' } catch { return 'obj' } }
      return typeof v
    }
    const pathOf = (o) => { const p = []; for (let n = o; n; n = n.parent) p.push((n.name || n.type) + '#' + (n.parent ? n.parent.children.indexOf(n) : 0)); return p.reverse().join('/') }
    window.__zzJobs = []
    window.__zzNew = () => { window.__zzJobs.push([]) }
    window.__zz = (scene, camera, r, s, self) => {
      const d = {}
      d['self.bounds'] = val(self.bounds); d['self.rect'] = val(self.rect); d['self.turn'] = val(self.turn)
      d['sample'] = val(s)
      d['camera.world'] = val(camera.matrixWorld); d['camera.proj'] = val(camera.projectionMatrix); d['camera.near'] = camera.near + ',' + camera.far
      d['scene.env'] = val(scene.environment) + ' ' + val(scene.environmentRotation) + ' ' + scene.environmentIntensity + ' fog ' + val(scene.fog)
      d['r'] = [r.toneMapping, r.toneMappingExposure, r.shadowMap.enabled, r.shadowMap.type, r.shadowMap.autoUpdate, r.sortObjects].join(',')
      const seen = new Set()
      scene.traverse((o) => {
        if (o.isLight) {
          const k = 'light ' + pathOf(o)
          d[k] = [o.visible, o.intensity, val(o.color), val(o.matrixWorld), o.distance, o.decay, o.castShadow].join(' ')
          if (o.shadow) d[k + ' shadow'] = [o.shadow.autoUpdate, o.shadow.needsUpdate, o.shadow.intensity, o.shadow.bias, o.shadow.normalBias, o.shadow.radius, val(o.shadow.mapSize), o.shadow.camera.near, o.shadow.camera.far, val(o.shadow.camera.projectionMatrix), val(o.shadow.camera.matrixWorld), val(o.shadow.matrix), o.shadow.map ? 'map' : 'nomap', o.target ? val(o.target.matrixWorld) : ''].join(' ')
        }
      })
      const lists = r.renderLists.get(scene, 0)
      for (const which of ['opaque', 'transmissive', 'transparent']) {
        const items = lists[which]
        d['list ' + which] = items.map((it) => pathOf(it.object).split('/').slice(-3).join('/')).join(' | ')
        items.forEach((it, n) => {
          const o = it.object, m = it.material, g = it.geometry
          const k = which + ' ' + pathOf(o) + ' g' + (it.group ? it.group.materialIndex : '')
          d[k + ' item'] = [n, it.groupOrder, it.renderOrder, it.z].join(' ')
          d[k + ' object'] = [val(o.matrixWorld), o.renderOrder, o.frustumCulled, o.castShadow, o.receiveShadow, o.count ?? '', o.instanceMatrix ? h(o.instanceMatrix.array) : '', o.instanceColor ? h(o.instanceColor.array) : '', o.boundingSphere ? val(o.boundingSphere.center) + 'r' + o.boundingSphere.radius : 'nob'].join(' ')
          if (!seen.has(g.id)) {
            seen.add(g.id)
            for (const name of Object.keys(g.attributes)) { const at = g.attributes[name]; d['geom ' + k + ' ' + name] = h(at.array) + ' n' + at.count }
            d['geom ' + k + ' index'] = g.index ? h(g.index.array) : 'none'
            d['geom ' + k + ' range'] = g.drawRange.start + ',' + g.drawRange.count + ' ' + (g.boundingSphere ? val(g.boundingSphere.center) + 'r' + g.boundingSphere.radius : 'nob')
          }
          const mk = 'mat ' + k + ' ' + m.type
          if (!seen.has('m' + m.id)) {
            seen.add('m' + m.id)
            d[mk + ' flags'] = [m.side, m.transparent, m.opacity, m.depthTest, m.depthWrite, m.depthFunc, m.blending, m.polygonOffset, m.polygonOffsetFactor, m.polygonOffsetUnits, m.alphaTest, m.visible, m.colorWrite, m.premultipliedAlpha, m.toneMapped, m.fog, m.customProgramCacheKey ? m.customProgramCacheKey() : ''].join(',')
            for (const key of ['color', 'roughness', 'metalness', 'emissive', 'emissiveIntensity', 'envMapIntensity', 'map', 'normalMap', 'normalScale', 'roughnessMap', 'clearcoat', 'clearcoatRoughness', 'sheen', 'specularIntensity', 'specularColor', 'ior', 'transmission', 'bumpMap', 'bumpScale', 'aoMap', 'envMap', 'alphaMap']) if (m[key] !== undefined) d[mk + ' ' + key] = val(m[key])
            const pr = r.properties.get(m)
            const u = m.uniforms || (pr && pr.uniforms)
            if (u) for (const key of Object.keys(u)) { try { d[mk + ' u.' + key] = val(u[key].value) } catch { d[mk + ' u.' + key] = 'err' } }
            d[mk + ' matorder'] = String(items.filter((x) => x.material.id < m.id).length)
          }
        })
      }
      window.__zzJobs[window.__zzJobs.length - 1].push(d)
    }
    window.__zzDiff = (i, j) => {
      const A = window.__zzJobs[i], B = window.__zzJobs[j]
      const res = { samples: [A.length, B.length], diffs: [] }
      for (let s = 0; s < Math.min(A.length, B.length); s++) {
        const keys = new Set([...Object.keys(A[s]), ...Object.keys(B[s])])
        for (const k of keys) if (A[s][k] !== B[s][k]) res.diffs.push({ s, k, a: A[s][k] === undefined ? 'MISSING' : A[s][k].slice(0, 600), b: B[s][k] === undefined ? 'MISSING' : B[s][k].slice(0, 600) })
      }
      return res
    }
    window.__zzKeys = (i, s) => window.__zzJobs[i][s]
  })
  for (let i = 0; i < order.length; i++) {
    await session.page.evaluate(() => window.__zzNew())
    const png = await renderJob(session, { kind: 'film', frame: order[i], tier: String(a.tier ?? 'final') })
    fs.writeFileSync(path.join(out, `${i}-f${order[i]}.png`), png)
    console.log(`frame ${order[i]}`)
  }
  const pairs = String(a.pairs ?? '').split(',').filter(Boolean).map((p) => p.split(':').map(Number))
  for (const [i, j] of pairs) {
    const res = await session.page.evaluate(([x, y]) => window.__zzDiff(x, y), [i, j])
    fs.writeFileSync(path.join(out, `diff-${i}-${j}.json`), JSON.stringify(res, null, 1))
    console.log(`pair ${i} ${j}: samples ${res.samples}, differing entries ${res.diffs.length}`)
  }
  const first = await session.page.evaluate(() => window.__zzKeys(0, 0))
  fs.writeFileSync(path.join(out, 'dump-0-0.json'), JSON.stringify(first, null, 1))
} finally {
  await session.close()
}
