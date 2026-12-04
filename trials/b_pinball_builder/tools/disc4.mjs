const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const F = +process.argv[3]
st.advance((F - 4758) * 4)
const fr = st.frameAt((F - 4758 + 0.0001) / 60)
const by = {}
for (const s of fr.list) { const k = s.part + ' ' + s.kind + ' ' + s.id.replace(/[0-9]+/g, '#'); (by[k] ??= []).push(s) }
for (const [k, l] of Object.entries(by)) if (l.length < 40 && /ball|sphere|orb|bead|stud|dome|bulb|pearl/.test(k + l[0].kind)) console.log(k, l.length, l.slice(0, 8).map((s) => `${Math.round(s.x)},${Math.round(s.y)},z${Math.round(s.z0 ?? 0)}..${Math.round(s.z1 ?? 0)},w${Math.round(s.w ?? 0)}`).join(' '))
console.log(Object.keys(by).length, 'kinds:', [...new Set(fr.list.map((s) => s.kind))].join(','), 'parts:', [...new Set(fr.list.map((s) => s.part))].join(','))
await close()
