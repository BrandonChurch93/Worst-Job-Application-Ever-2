import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const frames = process.argv[2].split(',').map(Number)
const tally = {}
for (const f of frames) {
  for (const h of [0, 1]) {
    const n = (f - 4758) * 4 + h
    const a = st.frameAt(n / 240), m = st.frameAt((n + 0.5) / 240), b = st.frameAt((n + 1) / 240)
    const A = new Map(a.list.map((s) => [s.id, s])), M = new Map(m.list.map((s) => [s.id, s]))
    for (const s of b.list) {
      const p = A.get(s.id), q = M.get(s.id)
      const key = s.id.replace(/\d+/g, '#')
      if (!p) { (tally[key + ' NEW'] ??= new Set()).add(f); continue }
      for (const k of Object.keys(s)) {
        if (typeof s[k] === 'number' && typeof p[k] === 'number' && s[k] !== p[k] && (q[k] === s[k] || q[k] === p[k])) (tally[key + ' ' + k] ??= new Set()).add(f)
      }
      if (s.v && p.v) {
        if (s.v.length !== p.v.length) (tally[key + ' v.length'] ??= new Set()).add(f)
        else s.v.forEach((v, i) => { if (v !== p.v[i] && (q.v[i] === v || q.v[i] === p.v[i])) (tally[key + ' v' + i] ??= new Set()).add(f) })
      }
      if (JSON.stringify(s.tone) !== JSON.stringify(p.tone)) (tally[key + ' tone'] ??= new Set()).add(f)
    }
    const c = (x) => JSON.stringify(x)
    for (const k of Object.keys(b.cursor)) if (c(b.cursor[k]) !== c(a.cursor[k]) && (c(m.cursor[k]) === c(b.cursor[k]) || c(m.cursor[k]) === c(a.cursor[k]))) (tally['CURSOR ' + k] ??= new Set()).add(f)
  }
}
for (const [k, v] of Object.entries(tally).sort((x, y) => y[1].size - x[1].size).slice(0, 60)) console.log('STEPPED ' + k + ': ' + v.size + ' of ' + frames.length + ' frames, e.g. ' + [...v].slice(0, 4).join(' '))
await close()
