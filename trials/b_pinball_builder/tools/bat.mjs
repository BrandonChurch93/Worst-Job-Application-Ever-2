import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const L = await load('/src/table/layout.ts')
console.log('MID', L.MID, 'Y2', L.TIER_Y[2], 'FLIP', JSON.stringify(L.FLIP), 'floor', L.floorZ(2), 'TH', L.TH)
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
for (let f = 4758; f <= 6918; f++) {
  const fr = st.frameAt((f - 4758) / 60 + 0.0001)
  if (![6906, 6908, 6912, 6916].includes(f)) continue
  const m = st.save().page.m
  console.log(f, 'keys', Object.keys(m).join(','))
  console.log('  balls', m.balls.map((b) => [b.mode, +(b.x - L.MID).toFixed(2), +(b.y - L.TIER_Y[2]).toFixed(2), +b.z.toFixed(2)].join(' ')).join(' | '))
  console.log('  flips', JSON.stringify(m.flips ?? m.flippers ?? m.bats ?? null).slice(0, 300))
  for (const s of fr.list.filter((x) => /flipper/.test(x.id)).slice(0, 6)) console.log('  ', s.id, s.kind, (s.x / 96 - L.MID).toFixed(2), (s.y / 96 - L.TIER_Y[2]).toFixed(2), (s.w / 96).toFixed(2), (s.h / 96).toFixed(2), 'z', ((s.z0 ?? 0) / 96).toFixed(2), ((s.z1 ?? 0) / 96).toFixed(2), 'turn', s.turn ?? s.angle ?? '', JSON.stringify(s.v ?? null))
}
await close()
