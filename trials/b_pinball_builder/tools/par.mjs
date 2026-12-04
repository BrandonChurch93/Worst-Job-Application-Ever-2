const root = process.argv[2]; const frames = process.argv.slice(3).map(Number)
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { groupsOf } = await load('/src/table/real/lights/groups.ts')
const { zones } = await load('/src/table/real/zone.ts'); const { BALL } = await load('/src/table/layout.ts')
const z = zones.find((x) => x.id === 'street')
const src = groupsOf(z).find((g) => g.name === 'blue').sources[0]
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
let at = 4758
for (const f of frames) {
  st.advance((f - at) * 4); at = f
  const fr = st.frameAt((f - 4758 + 0.0001) / 60)
  const h = fr.list.find((s) => s.id === 'fx.hero')
  const ball = [h.x - h.v[0], h.y - h.v[1], (h.z0 ?? 0) - h.v[2]]
  const lamp = [src.x + 960 - h.v[0], z.top + z.height / 2 - src.y - h.v[1], src.z + z.floor - h.v[2]]
  const far = Math.hypot(...ball), further = Math.hypot(...lamp)
  const between = Math.acos((ball[0] * lamp[0] + ball[1] * lamp[1] + ball[2] * lamp[2]) / (far * further))
  const rad = Math.asin(BALL / 2 / far)
  const need = (k) => (k * rad - between) / (1 / far - 1 / further)
  console.log(f, 'ball', far.toFixed(0), 'px from the lens, beacon', further.toFixed(0), 'between', (between * 57.3).toFixed(2), 'deg, ball radius', (rad * 57.3).toFixed(2), 'deg; lens shift for the beacon at 1.0 radii', need(1).toFixed(0), 'px, at 1.3', need(1.3).toFixed(0), 'px, at 2', need(2).toFixed(0), 'px; BALL', BALL)
}
await close()
