const root = process.argv[2]; const a = Number(process.argv[3]); const b = Number(process.argv[4])
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1 - 4758) * 4)
for (let f = a; f <= b; f++) {
  const fr = st.frameAt((f - 4758 + 0.0001) / 60)
  if (f === a) console.log(Object.keys(fr).join(','))
  const c = fr.cursor; const cam = fr.camera
  const h = fr.list.find((s) => s.id === 'fx.hero')
  if (f === a) console.log('view', JSON.stringify(fr.view).slice(0, 600))
  const v = h?.v ?? []
  const dx = v[0] - h.x, dy = v[1] - h.y, dz = v[2] - h.z0
  const el = Math.atan2(dz, Math.hypot(dx, dy)) * 180 / Math.PI, az = Math.atan2(dy, dx) * 180 / Math.PI
  console.log(f, 'lens', v.slice(0, 3).map((x) => x.toFixed(0)).join(' '), 'far', Math.hypot(dx, dy, dz).toFixed(0), 'above floor deg', el.toFixed(1), 'round deg', az.toFixed(1), 'ball', c.x.toFixed(0), c.y.toFixed(0), c.z.toFixed(0), 'hero', h ? [h.x, h.y, h.z0].map((v) => v.toFixed(0)).join(' ') : '-', 'face', JSON.stringify(c.face).slice(0, 140), 'lean', c.lean?.toFixed(2), 'spin', c.spin?.toFixed(2))
  st.advance(4)
}
await close()
