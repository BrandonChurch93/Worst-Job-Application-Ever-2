import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { STORM_RUN } = await load('/src/pages/step3/storm.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const want = process.argv.slice(2).map(Number)
for (let f = 6100; f <= Math.max(...want); f++) {
  const t = (f - 4758) / 60 + 1e-4
  const fr = st.frameAt(t)
  if (!want.includes(f)) continue
  const sv = st.save(); const s = sv.page.s; const b = sv.page.m.balls[0]
  const tr = fr.list.find((x) => x.id === 'show.trail')
  const p = []
  for (let i = 0; tr && i < tr.v.length; i += 3) p.push(`${(tr.v[i] / 96 - 10).toFixed(2)},${(tr.v[i + 1] / 96 - 26.5).toFixed(2)}`)
  const r = s.runs[0]
  console.log('  ball', (b.x-10).toFixed(3), (b.y-26.5).toFixed(3), 'drawn hero', ((fr.list.find((x)=>x.id==='fx.hero')?.x??0)/96-10).toFixed(3), 'ring', (s.fx??[]).slice(-7).map((x)=>+x.toFixed(3)).join(','))
  console.log(f, 't', s.t.toFixed(4), 'run', JSON.stringify(r.map((x) => +x.toFixed(4))), 'v', b.vx.toFixed(1), b.vy.toFixed(1), 'stops', [r[0] - 2, r[0] - 1, r[0]].map((j) => j >= 0 && j < 1e5 ? STORM_RUN[j].slice(0, 2).join(',') : '-').join(' | '), 'trail', p.join(' > '))
}
await close()
