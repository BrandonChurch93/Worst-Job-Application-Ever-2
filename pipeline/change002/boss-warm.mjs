// node pipeline/change002/boss-warm.mjs --level low [--format preview] [--bot keen] [--seed 1] [--from 3.2] [--seconds 15] [--pace 0] [--out /tmp/warm-low.json]
// The boss page of the live build on the real clock, played by a bot at one fixed level of the live picture: stepped without a picture to `--from` seconds, then drawn.
// The time from one frame of the browser to the next is kept with the second of the page it fell in, the count of shader programs the renderer holds, and the names of the things whose materials are shown for the first time in it.
// `--pace n`: for the page's first n seconds its clock is given a sixtieth of a second a frame, as on a machine that keeps sixty frames a second; after that the real clock. Without it a slow renderer steps the page a tenth of a second a frame.
// `--profile file`: the browser's own record of where the script time went is kept in that file (build with `npx vite build --minify false` first to read the names). With `--pace` the clock still runs within a frame, so that work kept to a time budget sees its time pass.
// `--depth`: each thing in whose shadow a program was made is told with the second, the lamp and the program (with `--stop`).
// `--stop n`: the run ends at second n of the page; the rows that made a program are told and every program is kept with its cache key, and no stretch is told.
// With `--from` before the tick of the box a third stretch is told first, the seat (`--from` to `checkbox`), and the forming starts at `checkbox`. Each row also keeps the names of the programs made in it and how many stand-ins of the warm-up are in the scene, the ms the page spent putting the frame up, the ms of that spent in the renderer's own draw, the count of the lamps on show (sun, sun with shadow, point, point with shadow), and last the ms of script of the whole frame: the page's own callback of the frame from its start to the end of the work it leaves to be done right after it (the making in parts is done there).
// Told for two stretches: the forming (`--from` to `boss-formed`) and the fight (`boss-formed` and `--seconds` more): the frames, the median, the frames over 33.3 ms, the longest, the frames over twice the median with their seconds, and the programs made.
// `--stretch finish` plays the finish in place of the forming and the fight: stepped without a picture to 0.6 s before `--arms` (the second of `finish-arms` of that bot), drawn to 1 s after `boss-gone`, and told from `finish-arms` on.
// `--warmed` (with `--stretch finish`): the forming is drawn from `--from` until the warm-up says it is done (or `--limit` seconds of wall clock, 840), then the page is stepped without a picture to 0.6 s before `--arms`; what the warm-up had done is told.
// Needs one line added to src/main.ts for the run only and never committed, after `let stage = makeStage()`:
//   ;(window as unknown as { __live: unknown }).__live = { stage: () => stage, app, level: () => size.level(), warm: () => import('./pages/step4/real').then((m) => m.warm) }
import fs from 'node:fs'
import os from 'node:os'
import { args } from '../../tools/lib/paths.mjs'
import { openSession } from '../../tools/lib/capture.mjs'

const a = args()
const level = String(a.level ?? 'low')
const finish = String(a.stretch ?? '') === 'finish'
const seconds = finish ? 1 : Number(a.seconds ?? 15)
const warmed = finish && !!a.warmed
const jump = Number(a.arms ?? 50.879) - 0.6
const from = finish && !warmed ? jump : Number(a.from ?? 3.2)
const pace = Number(a.pace ?? 0)
const stop = Number(a.stop ?? 0)
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'web', mode: 'live', query: `&bot=${String(a.bot ?? 'keen')}&seed=${Number(a.seed ?? 1)}&step=4&quality=${level}` })
const cdp = a.profile ? await session.page.context().newCDPSession(session.page) : null
if (cdp) {
  await cdp.send('Profiler.enable')
  await cdp.send('Profiler.setSamplingInterval', { interval: 200 })
  await cdp.send('Profiler.start')
}
try {
  const card = await session.page.evaluate(() => {
    const gl = window.__live.app.engine.renderer.getContext()
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const c = document.getElementById('stage')
    return { renderer: String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER)), canvas: [c.width, c.height], ratio: window.devicePixelRatio, level: window.__live.level() }
  })
  await session.page.evaluate(({ from, seconds: span, until, pace, stop, depth, warmed, jump, limit }) => {
    const live = window.__live
    const hz = 240
    let warm = null
    if (live.warm) live.warm().then((w) => { warm = w })
    const rows = []
    let last = -1
    const seen = (name) => { const e = live.stage().events.find((x) => x.name === name); return e ? e.step / hz : -1 }
    const s0 = live.stage()
    const n = Math.round((from - s0.time) * hz)
    if (n > 0) s0.advance(n)
    const known = new Set()
    const real = performance.now.bind(performance)
    let putMs = 0
    const put = live.app.put.bind(live.app)
    live.app.put = (...x) => { const t0 = real(); const r = put(...x); putMs += real() - t0; return r }
    let drawMs = 0
    const engine = live.app.engine.renderer
    const draw = engine.render.bind(engine)
    const asked = []
    const hooked = new WeakSet()
    const pathOf = (o) => { const path = []; for (let p = o; p; p = p.parent) if (p.name || p.userData.part) path.unshift(p.name || p.userData.part); return path.slice(-4).join('>') }
    const hook = (scene) => scene.traverse((o) => {
      if (hooked.has(o) || !(o.isMesh || o.isLine || o.isPoints)) return
      hooked.add(o)
      const before = o.onBeforeShadow, after = o.onAfterShadow
      let held = 0
      o.onBeforeShadow = function (...x) { held = engine.info.programs.length; return before.apply(this, x) }
      o.onAfterShadow = function (...x) {
        const r = after.apply(this, x)
        const made = engine.info.programs.slice(held)
        if (made.length) {
          const m = Array.isArray(o.material) ? o.material[0] : o.material
          let lamp = ''
          scene.traverse((l) => { if (l.isLight && l.shadow && l.shadow.camera === x[3]) lamp = `${l.type}${l.name ? ':' + l.name : ''}` })
          asked.push([Math.round(live.stage().time * 1000) / 1000, pathOf(o), o.isInstancedMesh ? 'instanced' : o.isSkinnedMesh ? 'skinned' : 'single', `${m.type}${m.name ? ':' + m.name : ''}`, ['front', 'back', 'double'][m.side], m.map && m.alphaTest > 0 ? 'map and alpha test' : m.alphaMap && m.alphaTest > 0 ? 'alpha map and alpha test' : m.alphaTest > 0 ? 'alpha test' : '', lamp, made.map((p) => `${p.type}#${p.id}`).join(' '), made.map((p) => p.cacheKey).join(' || ')])
        }
        return r
      }
    })
    engine.render = (...x) => { if (depth && x[0] && x[0].isScene) hook(x[0]); const t0 = real(); const r = draw(...x); drawMs += real() - t0; return r }
    const lamps = () => {
      const n = [0, 0, 0, 0]
      live.app.view.scene.traverseVisible((o) => { if (o.isDirectionalLight) n[o.castShadow ? 1 : 0]++; else if (o.isPointLight) n[o.castShadow ? 3 : 2]++ })
      return n.join('.')
    }
    let clock = performance.now()
    let base = real()
    let stamp = -1
    let frameMs = 0
    let own = null
    const raf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (f) => raf((t) => {
      if (pace > 0 && t !== stamp) { stamp = t; base = real() }
      if (f === own) return f(t)
      const t0 = real()
      f(t)
      queueMicrotask(() => { frameMs += real() - t0 })
    })
    if (pace > 0) performance.now = () => clock + (real() - base)
    const mats = new Set()
    let first = true
    const fresh = () => {
      const info = live.app.engine.renderer.info
      let made = 0
      const names = []
      for (const p of info.programs || []) if (!known.has(p.id)) { known.add(p.id); if (!first) { made++; names.push(`${p.type}${p.name ? ':' + p.name : ''}#${p.id}`) } }
      const shown = []
      live.app.view.scene.traverseVisible((o) => {
        if (!o.material) return
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
          if (mats.has(m.uuid)) continue
          mats.add(m.uuid)
          if (first) continue
          let named = o
          while (named && !named.name) named = named.parent
          shown.push(`${o.userData.part ?? ''}/${named ? named.name : ''}:${m.type}${m.name ? ':' + m.name : ''}`)
        }
      })
      if (made > 0) {
        const props = live.app.engine.renderer.properties
        const users = new Map()
        live.app.view.scene.traverse((o) => {
          if (!o.material) return
          for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
            if (!props.has(m)) continue
            const held = props.get(m)
            if (!held.programs) continue
            for (const p of held.programs.values()) {
              let named = o
              const path = []
              while (named) { if (named.name) path.unshift(named.name); named = named.parent }
              const k = `${p.type}#${p.id}`
              if (!users.has(k)) users.set(k, `${path.slice(-3).join('>')}${o.visible ? '' : ' (hidden)'}`)
            }
          }
        })
        for (let i = 0; i < names.length; i++) { const k = names[i].replace(/:[^#]*#/, '#'); if (users.has(k)) names[i] += ` on ${users.get(k)}` }
      }
      first = false
      return [made, shown, names]
    }
    let jumped = !warmed
    const began = real()
    const tick = (t) => {
      const s = live.stage()
      if (!jumped && ((warm && warm.state().done) || real() - began > limit * 1000 || s.time >= jump)) {
        jumped = true
        const w = warm ? warm.state() : null
        window.__warm.jump = [Math.round(s.time * 1000) / 1000, Math.round((real() - began) / 1000), w ? [w.frames, w.queued, w.waiting, w.asked, w.shown, w.done ? 1 : 0] : null, live.app.engine.renderer.info.programs.length]
        const n = Math.round((jump - s.time) * hz)
        if (n > 0) s.advance(n)
      }
      const info = live.app.engine.renderer.info
      const news = fresh()
      const hall = live.app.view.scene.getObjectByName('warm-up')
      if (last >= 0) rows.push([Math.round((t - last) * 100) / 100, Math.round(s.time * 1000) / 1000, info.programs ? info.programs.length : -1, news[0], news[1], news[2], hall ? hall.children.length : -1, warm ? ((w) => [w.frames, w.queued, w.waiting, w.asked, w.shown, w.done ? 1 : 0])(warm.state()) : null, Math.round(putMs * 10) / 10, Math.round(drawMs * 10) / 10, lamps(), Math.round(frameMs * 10) / 10])
      putMs = 0
      drawMs = 0
      frameMs = 0
      if (pace > 0) clock += s.time < pace || last < 0 ? 1000 / 60 : t - last
      last = t
      const formed = seen(until)
      if (!(formed >= 0 && s.time >= formed + span + 0.15) && !(stop > 0 && s.time >= stop) && s.page.id === 'step4') requestAnimationFrame(tick)
      else window.__warm.done = true
    }
    window.__warm = { rows, asked, done: false, jump: null }
    own = tick
    requestAnimationFrame(tick)
  }, { from, seconds, until: finish ? 'boss-gone' : 'boss-formed', pace, stop, depth: !!a.depth, warmed, jump, limit: Number(a.limit ?? 840) })
  let state = null
  for (;;) {
    await new Promise((r) => setTimeout(r, 10000))
    state = await session.page.evaluate(() => ({ done: window.__warm.done, n: window.__warm.rows.length, time: window.__live.stage().time }))
    console.log(`frames ${state.n} second ${state.time.toFixed(2)}`)
    if (state.done) break
  }
  const got = await session.page.evaluate(() => ({ jump: window.__warm.jump, asked: window.__warm.asked, rows: window.__warm.rows, events: window.__live.stage().events.map((e) => [e.name, e.step]), level: window.__live.level() }))
  if (cdp) fs.writeFileSync(String(a.profile), JSON.stringify((await cdp.send('Profiler.stop')).profile))
  if (stop > 0) {
    const programs = await session.page.evaluate(() => window.__live.app.engine.renderer.info.programs.map((p) => [p.id, p.type, p.name, p.cacheKey]))
    const casters = await session.page.evaluate(() => {
      const out = []
      window.__live.app.view.scene.traverseVisible((o) => {
        if (!o.castShadow || !o.material) return
        const m = Array.isArray(o.material) ? o.material[0] : o.material
        const path = []
        for (let p = o; p; p = p.parent) if (p.name || p.userData.part) path.unshift(p.name || p.userData.part)
        out.push([path.slice(-3).join('>'), m.type, o.isInstancedMesh ? 'instanced' : 'single', ['front', 'back', 'double'][m.side], m.map && m.alphaTest > 0 ? 'map and alpha test' : m.alphaMap && m.alphaTest > 0 ? 'alpha map and alpha test' : '', o.customDepthMaterial ? 'own depth' : ''])
      })
      return out
    })
    for (const c of casters) console.log(`  throws a shadow at the end: ${c.join(' | ')}`)
    for (const c of got.asked) console.log(`  asked in a shadow's drawing: ${c.slice(0, 8).join(' | ')}`)
    fs.writeFileSync(String(a.out ?? `/tmp/warm-${level}.json`), JSON.stringify({ level, pace, stop, rows: got.rows, events: got.events, programs, casters, asked: got.asked }))
    for (const r of got.rows) if (r[3] > 0) console.log(`  ${r[1]} s (${Math.round(r[0])} ms): ${r[3]} programs: ${r[5].join(', ')}; first shown: ${r[4].join(', ')}`)
    await session.close()
    process.exit(0)
  }
  const hz = 240
  const events = got.events.filter((e, i, all) => all.findIndex((x) => x[0] === e[0]) === i).map((e) => [e[0], e[1] / hz])
  const at = (name) => events.find((e) => e[0] === name)[1]
  const told = (finish ? [{ name: 'finish', from: at('finish-arms'), to: at('boss-gone') + 1 }] : [...(from < at('checkbox') ? [{ name: 'seat', from, to: at('checkbox') }] : []), { name: 'forming', from: Math.max(from, at('checkbox')), to: at('boss-formed') }, { name: 'fight', from: at('boss-formed'), to: at('boss-formed') + seconds }]).map((s) => {
    const rows = got.rows.filter((r) => r[1] >= s.from && r[1] < s.to)
    const ms = rows.map((r) => r[0]).sort((x, y) => x - y)
    const median = ms.length ? ms[Math.floor(ms.length / 2)] : -1
    const long = rows.filter((r) => r[0] > 2 * median)
    return { ...s, frames: ms.length, wall: Math.round(ms.reduce((x, y) => x + y, 0)) / 1000, median, over33: ms.filter((v) => v > 33.3).length, longest: ms.at(-1) ?? -1, long: long.map((r) => [r[1], r[0]]), programs: rows.reduce((x, r) => x + r[3], 0), most: rows.reduce((x, r) => Math.max(x, r[3]), 0), made: rows.filter((r) => r[3] > 0).map((r) => [r[1], r[3], r[4], r[5], r[0]]) }
  })
  const cpu = os.cpus()
  fs.writeFileSync(String(a.out ?? `/tmp/warm-${level}.json`), JSON.stringify({ level, pace, levelAtEnd: got.level, machine: { cores: cpu.length, cpu: cpu[0] ? cpu[0].model : 'unknown', browser: session.version }, card, stretches: told, events, rows: got.rows }))
  console.log(JSON.stringify({ level, levelAtEnd: got.level, card }))
  if (warmed) console.log(`warmed: left the forming at second ${got.jump?.[0]} after ${got.jump?.[1]} s of wall clock, warm-up [frames, queued, waiting, asked, shown, done] ${JSON.stringify(got.jump?.[2])}, programs held ${got.jump?.[3]}`)
  for (const s of told) {
    console.log(`${level} ${s.name}: second ${s.from.toFixed(3)} to ${s.to.toFixed(3)}, frames ${s.frames}, wall ${s.wall} s, median ${s.median} ms, over 33.3 ms ${s.over33}, longest ${s.longest} ms, over twice the median ${s.long.length}, programs made ${s.programs}, the most in one frame ${s.most}`)
    console.log(`  long at ${s.long.map((r) => `${r[0]} s (${Math.round(r[1])} ms)`).join(', ')}`)
    for (const m of s.made) console.log(`  ${m[0]} s (${Math.round(m[4])} ms): ${m[1]} programs: ${m[3].join(', ')}; first shown: ${m[2].join(', ')}`)
  }
  if (session.problems.length) console.log('problems', session.problems.slice(0, 5).join(' | '))
} finally {
  await session.close()
}
