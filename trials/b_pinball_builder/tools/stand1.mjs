const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((6912 - 4758) * 4)
const out = []
const r = (a) => a?.map((x) => +x.toFixed(4)).join(',')
for (let f = 6912; f <= 6920; f++) {
  for (const s of [0, 0.25, 0.5]) {
    const t = (f - 4758 + s) / 60 + 0.0001 / 60
    const fr = st.frameAt(t)
    if (f === 6912 && s === 0) out.push('keys ' + Object.keys(fr).join(' ') + ' cam ' + JSON.stringify(fr.camera ?? fr.cam ?? null)?.slice(0, 300))
    const fx = []
    out.push([f, s, 'cam', JSON.stringify(fr.view, (k, x) => (typeof x === "number" ? +x.toFixed(3) : x))?.slice(0, 600)].join(' '))
    for (const q of fx) out.push('   ' + q.id + ' x' + q.x?.toFixed(2) + ' y' + q.y?.toFixed(2) + ' z' + (q.z ?? 0).toFixed?.(2) + ' v ' + r(q.v))
  }
  st.advance(4)
}
console.log(out.join('\n'))
await close()
