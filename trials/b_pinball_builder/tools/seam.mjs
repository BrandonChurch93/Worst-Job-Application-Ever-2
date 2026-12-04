const root = process.argv[2]; const pre = process.argv[3] ? process.argv[3].split(',').map(Number) : []; const cam = process.argv[4] !== 'nocam'
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const fs = await import('node:fs')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const draw = (f) => { const t = (f - 4758) / 60; st.seek(t); st.page.frameStart?.(); const fr = st.frameAt(t); const c = cam ? st.page.camera('film', st.pageTimeAt(t)) : null; return { fr, c } }
for (const f of pre) draw(f)
const out = draw(6798)
const shapes = out.fr.shapes ?? out.fr.list ?? out.fr
fs.writeFileSync(process.argv[5], JSON.stringify({ keys: Object.keys(out.fr), cam: out.c, fr: out.fr }, (k, v) => (v instanceof Map ? [...v] : ArrayBuffer.isView(v) ? [...v] : v)))
console.log('wrote', process.argv[5], Object.keys(out.fr).join(','))
await close()
