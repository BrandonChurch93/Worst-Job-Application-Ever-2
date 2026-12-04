const R = process.env.R ?? '/tmp/p18/'
const { openSession, renderJob } = await import(R + 'tools/lib/capture.mjs')
const fs = await import('node:fs')
const tag = process.argv[2], seq = process.argv.slice(3).map(Number)
const s = await openSession({ format: 'preview', assets: 'full' })
const snap = () => s.page.evaluate(() => {
  let r = globalThis.__root
  if (!r) return { none: 1 }
  while (r.parent) r = r.parent
  const out = {}
  const val = (v) => {
    if (v == null) return null
    if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') return v
    if (v.isColor) return [v.r, v.g, v.b]
    if (v.isVector2) return [v.x, v.y]
    if (v.isVector3) return [v.x, v.y, v.z]
    if (v.isVector4 || v.isQuaternion) return [v.x, v.y, v.z, v.w]
    if (v.isMatrix4 || v.isMatrix3) return Array.from(v.elements)
    if (Array.isArray(v) && v.length <= 64) { const a = v.map(val); return a.every((x) => x !== undefined) ? a : undefined }
    if (v.isTexture) return 'tex:' + (v.name || '') + ':' + (v.image?.width || 0) + ':' + v.uuid.slice(0, 6)
    return undefined
  }
  const seen = {}
  const walk = (o, path, vis) => {
    const v2 = vis && o.visible
    if (!v2) return
    const tag = (o.name || o.type)
    const p0 = path + '/' + tag
    seen[p0] = (seen[p0] || 0) + 1
    const p = p0 + '~' + seen[p0]
    if (o.isLight) out[p + '#light'] = [o.intensity, o.color.r, o.color.g, o.color.b, ...o.position.toArray(), o.castShadow, o.shadow ? o.shadow.bias : 0, o.shadow ? o.shadow.radius : 0, o.shadow && o.shadow.camera ? [o.shadow.camera.left, o.shadow.camera.right, o.shadow.camera.top, o.shadow.camera.bottom, o.shadow.camera.near, o.shadow.camera.far] : 0]
    if (o.isMesh || o.isPoints || o.isLine || o.isSprite) {
      o.updateWorldMatrix(true, false)
      out[p + '#w'] = Array.from(o.matrixWorld.elements).map((x) => Math.round(x * 1e4) / 1e4)
      out[p + '#order'] = [o.renderOrder, o.castShadow, o.receiveShadow, o.layers.mask, o.count ?? -1]
      if (o.geometry?.drawRange) out[p + '#range'] = [o.geometry.drawRange.start, o.geometry.drawRange.count === Infinity ? -1 : o.geometry.drawRange.count]
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []
      ms.forEach((m, i) => {
        const k = p + '#mat' + i + ':' + m.type
        for (const f of ['color', 'emissive', 'emissiveIntensity', 'opacity', 'roughness', 'metalness', 'envMapIntensity', 'visible', 'transparent', 'depthWrite', 'depthTest', 'side', 'blending', 'alphaTest', 'colorWrite', 'map', 'emissiveMap', 'envMap', 'lightMap', 'lightMapIntensity', 'aoMapIntensity', 'clearcoat', 'sheen', 'transmission', 'specularIntensity', 'specularColor', 'toneMapped', 'fog']) { const v = val(m[f]); if (v !== undefined) out[k + '.' + f] = v }
        if (m.uniforms) for (const [n, u] of Object.entries(m.uniforms)) { const v = val(u.value); if (v !== undefined) out[k + '.u.' + n] = v }
        if (m.userData) for (const [n, u] of Object.entries(m.userData)) { const v = val(u); if (v !== undefined) out[k + '.ud.' + n] = v }
      })
    }
    o.children.forEach((c) => walk(c, p0, v2))
  }
  walk(r, '', true)
  out['scene.env'] = val(r.environment)
  out['scene.bg'] = val(r.background)
  out['scene.envI'] = r.environmentIntensity
  out['scene.bgI'] = r.backgroundIntensity
  out['scene.fog'] = r.fog ? [r.fog.near, r.fog.far, r.fog.density, r.fog.color.r, r.fog.color.g, r.fog.color.b] : null
  return out
})
const snaps = []
for (const [i, f] of seq.entries()) {
  const png = await renderJob(s, { kind: 'film', frame: f, tier: 'draft' })
  fs.writeFileSync(`/tmp/sess/K/${tag}${i}-f${f}.png`, png)
  snaps.push([f, await snap()])
  console.log('FRAME', tag + i, f, Object.keys(snaps[i][1]).length)
}
fs.writeFileSync(`/tmp/sess/ord-${tag}-snaps.json`, JSON.stringify(snaps))
const first = snaps[0], last = snaps[snaps.length - 1]
const keys = new Set([...Object.keys(first[1]), ...Object.keys(last[1])])
let n = 0
const lines = []
for (const k of keys) { const a = JSON.stringify(first[1][k]), b = JSON.stringify(last[1][k]); if (a !== b) { n++; lines.push(`${k} :: ${a} -> ${b}`) } }
fs.writeFileSync(`/tmp/sess/ord-${tag}.txt`, lines.join('\n'))
console.log('DIFF keys', n, 'of', keys.size)
await s.close()
process.exit(0)
