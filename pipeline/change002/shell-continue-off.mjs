// Change note 004 item 3, measured with no browser: what Continue on step 2 waits on with the sound on, muted, never allowed, and with the sound's clock stopped 0.5 s after crank-full (a made-up state). Run: node pipeline/change002/shell-continue-off.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { logic } from '../../tools/lib/logic.mjs'
import { visit } from '../../tools/lib/sound-visit.mjs'
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..') + path.sep
const c = JSON.parse(fs.readFileSync(R + 'config/showcase.json', 'utf8'))
const { load, close } = await logic()
const f = (x) => (x === undefined || x === null ? 'none' : x.toFixed(3))
for (const mode of ['on', 'muted', 'never allowed', 'clock stopped']) for (const bot of ['keen', 'clumsy']) {
  const owedLog = []
  let snd = null
  let stopAt = Infinity
  const wrap = async (file) => {
    const m = await load(file)
    if (file !== '/src/audio/index.ts') return m
    return { ...m, makeSound: (o) => {
      const s = m.makeSound(o)
      snd = s
      const owed = s.owed.bind(s)
      const unlock = s.unlock.bind(s)
      s.owed = (page) => { const v = owed(page); const last = owedLog[owedLog.length - 1]; if (!last || last.v !== v || last.page !== page) owedLog.push({ page, v, n: 0 }); owedLog[owedLog.length - 1].n++; return v }
      s.unlock = async () => {
        if (mode === 'never allowed') { new globalThis.window.AudioContext().createGain(); return }
        if (mode === 'clock stopped') {
          const Base = globalThis.window.AudioContext
          globalThis.window.AudioContext = class extends Base { constructor() { super(); let t = 0; Object.defineProperty(this, 'currentTime', { get: () => t, set: (v) => { t = Math.min(v, stopAt) } }) } }
        }
        await unlock()
        if (mode === 'muted') s.setMuted(true)
      }
      return s
    } }
  }
  const calls = []
  const orig = calls.push.bind(calls)
  calls.push = (x) => { if (mode === 'clock stopped' && x.event && x.event.name === 'crank-full') stopAt = x.at + 0.5; return orig(x) }
  const v = await visit(wrap, c, bot, c.seed, calls)
  const ev = calls.filter((x) => x.event && x.event.page === 'step2').map((x) => ({ at: x.at, name: x.event.name }))
  const at = (n, after = 0) => ev.find((e) => e.name === n && e.at >= after)?.at
  const full = at('crank-full')
  const done = ev.filter((e) => e.name === 'field-done').pop()?.at
  const b = v.log.find((e) => e.line === 'line.step2.crank.1' && e.what === 'spoken')
  const owedSteps = owedLog.filter((o) => o.page === 'step2' && o.v).reduce((a, o) => a + o.n, 0)
  console.log(`${mode}, ${bot}: state ${snd.state()}, muted ${snd.muted()}; lines booked in the visit ${v.log.filter((e) => e.what === 'spoken').length}; crank-full ${f(full)}; 4b starts ${f(b?.start)} ends ${f(b ? b.start + 1.11 : null)}; steps on which step 2 was held ${owedSteps} (${(owedSteps / 240).toFixed(3)} s); Continue pressable ${f(done)} (${f(done - full)} after crank-full); press ${f(at('button-press', full))}; step3 ${f(v.turns.find((t) => t.page === 'step3')?.at)}; finished ${v.finished} at ${v.seconds}`)
}
await close()
