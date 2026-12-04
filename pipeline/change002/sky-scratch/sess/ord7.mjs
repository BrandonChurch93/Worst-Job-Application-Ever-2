const R = process.env.R ?? '/tmp/p18/'
const { openSession, renderJob } = await import(R + 'tools/lib/capture.mjs')
const fs = await import('node:fs')
const tag = process.argv[2]
const s = await openSession({ format: 'preview', assets: 'full' })
const draw = async (name, f) => { fs.writeFileSync(`/tmp/sess/K/${tag}${name}-f${f}.png`, await renderJob(s, { kind: 'film', frame: f, tier: 'draft' })); console.log('FRAME', tag + name, f) }
const dump = () => s.page.evaluate(() => {
  const l = []; globalThis.__root.traverse((o) => { if (o.isMesh && o.renderOrder === -1000000) l.push(o) })
  const val = (v, d = 0) => {
    if (v == null) return null
    if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') return v
    if (v.isColor) return ['c', v.r, v.g, v.b]
    if (v.isVector2 || v.isVector3 || v.isVector4 || v.isQuaternion) return v.toArray()
    if (v.isMatrix4 || v.isMatrix3) return Array.from(v.elements).map((x) => Math.round(x * 1e4) / 1e4)
    if (v.isTexture) return 'tex:' + v.uuid.slice(0, 6) + ':' + (v.image?.width || 0) + ':v' + v.version
    if (Array.isArray(v) || ArrayBuffer.isView(v)) return d > 2 || v.length > 64 ? 'arr' + v.length : Array.from(v).map((x) => val(x, d + 1))
    if (typeof v === 'object' && d < 3) { const o = {}; for (const k of Object.keys(v).slice(0, 40)) o[k] = val(v[k], d + 1); return o }
    return typeof v
  }
  const out = {}
  const m = l[3], mat = m.material
  out.name = [m.name, m.parent?.name, m.geometry.uuid.slice(0, 6), mat.uuid.slice(0, 6), mat.name, mat.version]
  for (const k of Object.keys(mat)) out['mat.' + k] = val(mat[k])
  const p = globalThis.__r.properties.get(mat)
  out['p.keys'] = Object.keys(p).join(',')
  if (p.uniforms) for (const [k, u] of Object.entries(p.uniforms)) out['u.' + k] = val(u.value)
  out['p.lightsStateVersion'] = p.lightsStateVersion
  out['p.envMap'] = val(p.envMap); out['p.environment'] = val(p.environment)
  for (const [k, a] of Object.entries(m.geometry.attributes)) out['attr.' + k] = [a.count, a.version, a.itemSize]
  out.group = [m.geometry.groups.length, m.geometry.drawRange.start, m.geometry.drawRange.count]
  out.shadow = [m.castShadow, m.receiveShadow, m.layers.mask]
  return out
})
await draw('a', 7279); const A = await dump()
await draw('x', 9562)
await draw('b', 7279); const B = await dump()
fs.writeFileSync(`/tmp/sess/ord-${tag}.json`, JSON.stringify([A, B]))
let n = 0
for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { const a = JSON.stringify(A[k]), b = JSON.stringify(B[k]); if (a !== b) { n++; console.log('DIFF', k, '::', String(a).slice(0, 400), '->', String(b).slice(0, 400)) } }
console.log('KEYS', Object.keys(A).length, Object.keys(B).length, 'diff', n, 'NAME', JSON.stringify(A.name))
await s.close()
process.exit(0)
