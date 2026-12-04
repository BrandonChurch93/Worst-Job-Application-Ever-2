import fs from 'node:fs'
import path from 'node:path'
import { openSession, renderJob } from '../../tools/lib/capture.mjs'
const out = process.argv[2]
const jobs = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'))
fs.mkdirSync(out, { recursive: true })
const session = await openSession({ format: process.env.ZZ_FORMAT ?? 'hd', assets: 'full' })
try {
  for (const [frame, name, set, tier] of jobs) {
    await session.page.evaluate(([s]) => { window.__hide = s.hide ?? []; window.__pool = s.pool ?? null; window.__list = s.list ?? 0; window.__names = []; window.__sw = s.sw ?? null }, [set])
    if (!process.env.ZZ_KEEP) await session.page.evaluate(() => { for (const st of window.showcase?.films?.values?.() ?? []) st.frames?.clear?.() })
    const png = await renderJob(session, { kind: 'film', frame, tier })
    fs.writeFileSync(path.join(out, `f${frame}-${name}.png`), png)
    if (set.list) fs.writeFileSync(path.join(out, `names-${frame}.txt`), (await session.page.evaluate(() => window.__names ?? [])).join('\n'))
    if (set.sw?.cams) fs.writeFileSync(path.join(out, `cams-${frame}-${name}.txt`), (await session.page.evaluate(() => { const c = window.__cams ?? []; window.__cams = []; return c })).join('\n'))
    if (set.dump) fs.writeFileSync(path.join(out, `dump-${frame}-${name}.json`), JSON.stringify(await session.page.evaluate(() => {
      const out = {}, r = (n) => Math.round(n * 1e4) / 1e4
      const num = (v) => typeof v === 'number' ? r(v) : v && v.isColor ? [r(v.r), r(v.g), r(v.b)] : v && typeof v.toArray === 'function' && !v.isTexture ? v.toArray().map(r) : Array.isArray(v) && v.every((x) => typeof x === 'number') ? v.map(r) : undefined
      const walk = (o, at, seen) => {
        const vis = seen && o.visible, row = { n: o.name || o.type, v: vis ? 1 : 0, m: Array.from(o.matrixWorld.elements).map(r) }
        if (o.isLight) row.l = [r(o.intensity), r(o.color.r), r(o.color.g), r(o.color.b)]
        const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []
        mats.forEach((mt, k) => {
          const q = { name: mt.name || mt.type }
          for (const key of ['color', 'emissive', 'opacity', 'emissiveIntensity', 'metalness', 'roughness', 'envMapIntensity', 'visible', 'transparent', 'clearcoat', 'specularIntensity', 'depthWrite', 'depthTest', 'side', 'alphaTest']) { const x = mt[key]; if (x !== undefined) q[key] = typeof x === 'boolean' ? x : num(x) }
          if (mt.uniforms) for (const [u, w] of Object.entries(mt.uniforms)) { const x = num(w.value); if (x !== undefined) q['u.' + u] = x }
          if (mt.userData) for (const [u, w] of Object.entries(mt.userData)) { const x = w && w.value !== undefined ? num(w.value) : num(w); if (x !== undefined) q['d.' + u] = x }
          row['mat' + k] = q
        })
        if (o.geometry) { const g = o.geometry; row.g = [g.attributes.position ? g.attributes.position.count : 0, g.drawRange.start, g.drawRange.count === Infinity ? -1 : g.drawRange.count, o.count ?? -1]; if (g.attributes.position && g.attributes.position.count < 400000) { let h = 0; const a = g.attributes.position.array; for (let i = 0; i < a.length; i++) h = (h * 31 + Math.round(a[i] * 100)) | 0; row.h = h } if (o.instanceMatrix) { let h = 0; const a = o.instanceMatrix.array, n = (o.count ?? 0) * 16; for (let i = 0; i < n; i++) h = (h * 31 + Math.round(a[i] * 100)) | 0; row.im = h } if (o.instanceColor) { let h = 0; const a = o.instanceColor.array, n = (o.count ?? 0) * 3; for (let i = 0; i < n; i++) h = (h * 31 + Math.round(a[i] * 1000)) | 0; row.ic = h } }
        out[at] = row
        o.children.forEach((c, i) => walk(c, at + '.' + i, vis))
      }
      let top = window.__root
      while (top.parent) top = top.parent
      walk(top, '0', true)
      return out
    })))
    if (set.inst) fs.writeFileSync(path.join(out, `inst-${frame}-${name}.json`), JSON.stringify(await session.page.evaluate((names) => {
      let top = window.__root; while (top.parent) top = top.parent
      const out = {}
      top.traverse((o) => { if (!names.includes(o.name)) return; o.children.forEach((c, k) => { if (!c.instanceMatrix) return; const a = c.instanceMatrix.array, rows = []; for (let i = 0; i < (c.count ?? 0); i++) rows.push(Array.from(a.slice(i * 16, i * 16 + 16)).map((x) => Math.round(x * 1000) / 1000)); out[`${o.name}.${k}`] = { visible: c.visible, count: c.count, rows } }) })
      return out
    }, set.inst)))
    console.log(`frame ${frame} ${name}`)
  }
} finally {
  await session.close()
}
