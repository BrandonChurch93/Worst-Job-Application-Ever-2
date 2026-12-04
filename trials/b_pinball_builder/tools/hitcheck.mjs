const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { hitsOf } = await load('/src/pages/step3/hits.ts')
const list = (await load('/src/pages/step3/film-events.json')).default
const rows = list.events.filter((e) => e.kind === 'strike')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const from = Number(process.argv[3] ?? 5400), to = Number(process.argv[4] ?? 7030)
st.advance((from - 1 - 4758) * 4)
const of = new Map()
let none = 0, moved = 0, ahead = 0, seenRows = 0, frames = 0
for (let f = from; f <= to; f++) {
  const fr = st.frameAt((f - 4758 + 0.0001) / 60)
  const t = fr.time ?? (f - 4758) / 60
  const hits = hitsOf(fr.list, t)
  if (hits.length) frames++
  for (const h of hits) {
    seenRows++
    if (h.frame < 0 || h.ball < 0) { none++; continue }
    if (h.frame > f) ahead++
    const was = of.get(h.serial)
    if (was === undefined) of.set(h.serial, [h.frame, h.ball, f, Math.round(h.x), Math.round(h.y), h.hard, h.loot])
    else if (was[0] !== h.frame) { moved++; if (moved < 5) console.log('moved', h.serial, was, h.frame, 'at', f) }
  }
}
const used = new Set([...of.values()].map((v) => v[0] + ':' + v[1] + ':' + v[3] + ':' + v[4] + ':' + v[5] + ':' + v[6]))
const by = new Map(); for (const [k, v] of of) { const key = v[0] + ':' + v[1] + ':' + v[3] + ':' + v[4] + ':' + v[5] + ':' + v[6]; if (by.has(key)) console.log('shared', by.get(key), k, key); else by.set(key, k) }
const firsts = [...of.values()].map((v) => v[2] - v[0])
console.log('events used', used.size, 'of serials', of.size)
console.log('time on the frame', st.frameAt((to - 4758 + 0.0001) / 60).time, 'against', (to - 4758) / 60)
console.log('strike rows listed', rows.length, 'serials drawn', of.size, 'rows of a drawn frame', seenRows, 'frames with a strike', frames, 'no event', none, 'event changed in its life', moved, 'event later than the frame', ahead, 'first drawn frames after its event least', Math.min(...firsts), 'most', Math.max(...firsts))
for (const k of [199, 200, 201, 202, 203, 204]) console.log(k, JSON.stringify(of.get(k)))
await close()
