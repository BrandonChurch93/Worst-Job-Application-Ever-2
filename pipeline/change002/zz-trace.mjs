import fs from 'node:fs'
import path from 'node:path'
import { args } from '../../tools/lib/paths.mjs'
import { openSession, renderJob } from '../../tools/lib/capture.mjs'

const a = args()
const out = String(a.out ?? '/tmp/trace')
fs.mkdirSync(out, { recursive: true })
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
const frame = Number(a.frames)
const tag = String(frame).padStart(6, '0')
const draw = async (name) => { fs.writeFileSync(path.join(out, `${name}-f${tag}.png`), await renderJob(session, { kind: 'film', frame, tier: 'draft' })); console.log(`drawn ${name}`) }
const ev = (fn, arg) => session.page.evaluate(fn, arg)
try {
  await draw('none')
  const info = await ev(() => {
    const lights = [], coats = []
    const seen = new Set()
    for (const sc of globalThis.__scenes ?? []) sc.traverse((o) => {
      if (o.isLight) { let p = o.parent, chain = []; while (p) { if (p.name) chain.push(p.name); p = p.parent } lights.push({ i: lights.length, type: o.type, name: o.name, chain: chain.join('<'), intensity: o.intensity, colour: o.color.toArray().map((v) => +v.toFixed(3)), visible: o.visible }) }
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []
      for (const m of ms) if (m.clearcoat > 0 && !seen.has(m.uuid)) { seen.add(m.uuid); coats.push({ name: m.name, colour: m.color.toArray().map((v) => +v.toFixed(3)), emissive: m.emissive?.toArray().map((v) => +v.toFixed(3)), emissiveIntensity: m.emissiveIntensity, clearcoat: m.clearcoat, coatRough: m.clearcoatRoughness, env: m.envMapIntensity, rough: m.roughness, metal: m.metalness, on: o.name, map: !!m.map, emissiveMap: !!m.emissiveMap }) }
    })
    const sc = (globalThis.__scenes ?? [])[0]
    return { lights, coats, envIntensity: sc?.environmentIntensity, hasEnv: !!sc?.environment, fog: !!sc?.fog, background: !!sc?.background }
  })
  console.log(JSON.stringify(info))
  const hide = (name, on) => ev(([name, on]) => {
    let n = 0
    for (const sc of globalThis.__scenes ?? []) sc.traverse((o) => {
      if (o.name !== name) return
      o.traverse((c) => { n++; if (on) { c.userData.zzL = c.layers.mask; c.layers.set(31) } else if (c.userData.zzL !== undefined) { c.layers.mask = c.userData.zzL; delete c.userData.zzL } })
    })
    return n
  }, [name, on])
  for (const name of a.off ? String(a.off).split(',') : []) {
    const n = await hide(name, true)
    await draw(`off-${name}`)
    await hide(name, false)
    console.log(`off ${name} objects ${n}`)
  }
  const light = (i, on) => ev(([i, on]) => {
    let k = 0
    for (const sc of globalThis.__scenes ?? []) sc.traverse((o) => { if (!o.isLight) return; if (k++ === i) { if (on) { o.userData.zzL = o.layers.mask; o.layers.set(31) } else { o.layers.mask = o.userData.zzL; delete o.userData.zzL } } })
  }, [i, on])
  if (a.lights) for (const l of info.lights) {
    if (!(l.intensity > 0) || !l.visible) { console.log(`light ${l.i} ${l.type} ${l.name} is at ${l.intensity}, not drawn`); continue }
    await light(l.i, true)
    await draw(`light-${l.i}`)
    await light(l.i, false)
  }
  if (a.children) {
    const kids = await ev((name) => {
      const out = []
      for (const sc of globalThis.__scenes ?? []) sc.traverse((o) => { if (o.name !== name) return; o.children.forEach((c, i) => { let n = 0; c.traverse(() => n++); const m = c.material; out.push({ i, type: c.type, name: c.name, n, visible: c.visible, order: c.renderOrder, z: +c.position.z.toFixed(1), geo: c.geometry?.type, blend: m?.blending, depthTest: m?.depthTest, uniforms: m?.uniforms ? Object.keys(m.uniforms).slice(0, 14).join(' ') : '' }) }) })
      return out
    }, String(a.children))
    console.log(JSON.stringify(kids))
    const kid = (i, on) => ev(([name, i, on]) => {
      for (const sc of globalThis.__scenes ?? []) sc.traverse((o) => { if (o.name !== name) return; o.children[i].traverse((c) => { if (on) { c.userData.zzL = c.layers.mask; c.layers.set(31) } else if (c.userData.zzL !== undefined) { c.layers.mask = c.userData.zzL; delete c.userData.zzL } }) })
    }, [String(a.children), i, on])
    for (const c of kids) {
      if (a.order !== undefined && c.order !== Number(a.order)) continue
      if (!c.visible) { console.log(`child ${c.i} is not visible, not drawn`); continue }
      await kid(c.i, true)
      await draw(`child-${c.i}`)
      await kid(c.i, false)
    }
  }
  if (a.env) {
    await ev(() => { const sc = globalThis.__scenes[0]; globalThis.__zzEnv = sc.environmentIntensity; Object.defineProperty(sc, 'environmentIntensity', { configurable: true, get: () => 0, set: () => {} }) })
    await draw('env-0')
    await ev(() => { const sc = globalThis.__scenes[0]; delete sc.environmentIntensity; sc.environmentIntensity = globalThis.__zzEnv })
  }
  if (a.coat) {
    await ev(() => { for (const sc of globalThis.__scenes) sc.traverse((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) if (m.clearcoat > 0) { m.userData.zzC = m.clearcoat; m.clearcoat = 0; m.needsUpdate = true } }) })
    await draw('coat-0')
    await ev(() => { for (const sc of globalThis.__scenes) sc.traverse((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) if (m.userData.zzC !== undefined) { m.clearcoat = m.userData.zzC; delete m.userData.zzC; m.needsUpdate = true } }) })
  }
} finally {
  await session.close()
}
