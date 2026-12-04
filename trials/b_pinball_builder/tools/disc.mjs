const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((6905 - 4758) * 4)
for (let f = 6905; f <= 6919; f++) {
  const t = (f - 4758) / 60
  const fr = st.frameAt(t)
  const v = fr.view ?? st.page.camera('film', t)
  if (f === 6905) console.log(Object.keys(fr), JSON.stringify(fr.view).slice(0,300))
  if (f >= 6916) {
    const near = []
    for (const s of fr.list) {
      const p = projectPage(v, s.x + (s.w ?? 0) / 2, s.y + (s.h ?? 0) / 2, (s.z0 ?? 0))
      if (p && Math.hypot(p.x - 955, p.y - 268) < 90) near.push(`${s.id} ${s.kind} ${Math.round(p.x)},${Math.round(p.y)} w${Math.round((s.w ?? 0) * p.pxPerUnit)} v=${(s.v ?? []).slice(0, 6).map((n) => +n.toFixed(2))}`)
    }
    console.log('F' + f, 'eye', v.eye.map((n) => +n.toFixed(1)), 'fov', v.fov, '\n  ' + near.join('\n  '))
  }
  const st2 = fr.list.filter((s) => /strik|burst|fx\./.test(String(s.id)))
  console.log('F' + f, 'strikes', st2.map((s) => `${s.id}:${(s.v ?? []).slice(0, 4).map((n) => +n.toFixed(3))}`).join(' | ').slice(0, 600))
  st.advance(4)
}
await close()
