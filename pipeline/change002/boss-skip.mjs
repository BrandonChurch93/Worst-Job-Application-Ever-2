// node pipeline/change002/boss-skip.mjs [--level low] [--seed 1] [--format preview] [--stay 2] [--out /tmp/skip.json]
// The live build from the careers page on, played by the bot that takes every skip link as soon as it is offered, on the real clock, to `--stay` seconds into the boss page.
// Told for each page at its first frame and at the end: the second, the programs the renderer holds, and for each instanced thing of the arrow's effects whether its material has a program yet; and the frames of each page in which the puffs were on show.
// Needs one line added to src/main.ts for the run only and never committed, after `let stage = makeStage()`:
//   ;(window as unknown as { __live: unknown }).__live = { stage: () => stage, app, level: () => size.level(), warm: () => import('./pages/step4/real').then((m) => m.warm) }
import fs from 'node:fs'
import { args } from '../../tools/lib/paths.mjs'
import { openSession } from '../../tools/lib/capture.mjs'

const a = args()
const level = String(a.level ?? 'low')
const stay = Number(a.stay ?? 2)
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'web', mode: 'live', query: `&bot=skipper&seed=${Number(a.seed ?? 1)}&quality=${level}` })
try {
  await session.page.evaluate(({ stay }) => {
    const live = window.__live
    const told = []
    const shown = {}
    const frames = {}
    let page = ''
    let last = -1
    const effects = () => {
      const props = live.app.engine.renderer.properties
      const out = []
      live.app.view.scene.traverse((o) => {
        if (!o.isInstancedMesh) return
        let p = o
        while (p && p.userData.part === undefined) p = p.parent
        if (!p || !String(p.userData.part).startsWith('cursor')) return
        const m = o.material
        const held = props.has(m) ? props.get(m) : null
        out.push({ type: m.type, places: o.instanceMatrix.count, count: o.count, visible: o.visible, programs: held && held.programs ? held.programs.size : 0 })
      })
      return out
    }
    const note = (why) => { const s = live.stage(); told.push({ why, page: s.page.id, second: Math.round(s.time * 1000) / 1000, pageSecond: Math.round(s.pageTime * 1000) / 1000, held: (live.app.engine.renderer.info.programs || []).length, effects: effects() }) }
    const tick = (t) => {
      const s = live.stage()
      if (s.page.id !== page) { page = s.page.id; note('first frame') }
      frames[page] = (frames[page] ?? 0) + 1
      const fx = effects()
      for (const e of fx) if (e.visible && e.count > 0) { const k = `${page} ${e.type} ${e.places}`; shown[k] = (shown[k] ?? 0) + 1 }
      last = t
      if (page === 'step4' && s.pageTime >= stay) { note('end'); window.__skip.done = true } else requestAnimationFrame(tick)
    }
    window.__skip = { told, shown, frames, done: false }
    requestAnimationFrame(tick)
  }, { stay })
  let state = null
  for (;;) {
    await new Promise((r) => setTimeout(r, 15000))
    state = await session.page.evaluate(() => ({ done: window.__skip.done, page: window.__live.stage().page.id, time: window.__live.stage().time }))
    console.log(`page ${state.page} second ${state.time.toFixed(1)}`)
    if (state.done) break
  }
  const got = await session.page.evaluate(() => ({ told: window.__skip.told, shown: window.__skip.shown, frames: window.__skip.frames, events: window.__live.stage().events.filter((e) => e.name === 'skip' || e.name === 'page-turn').map((e) => [e.name, e.step / 240]), level: window.__live.level() }))
  fs.writeFileSync(String(a.out ?? '/tmp/skip.json'), JSON.stringify({ level, levelAtEnd: got.level, browser: session.version, ...got }))
  console.log(JSON.stringify({ level, levelAtEnd: got.level, frames: got.frames, events: got.events }))
  for (const t of got.told) console.log(`${t.why} of ${t.page}: second ${t.second} (page ${t.pageSecond}), programs held ${t.held}; ${t.effects.map((e) => `${e.type} of ${e.places} places: programs ${e.programs}, on show ${e.visible && e.count > 0}`).join('; ')}`)
  console.log(`frames with a thing of the effects on show: ${JSON.stringify(got.shown)}`)
  if (session.problems.length) console.log('problems', session.problems.slice(0, 5).join(' | '))
} finally {
  await session.close()
}
