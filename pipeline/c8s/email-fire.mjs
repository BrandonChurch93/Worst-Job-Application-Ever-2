// The fire of the film's one-field step 1, frame by frame, from the logic alone (no browser, nothing drawn):
// where each gun's red light ends against where the arrow is, how many blasts are in the air, how long a blast lies over the word Enter, and how far the arrow is from each burst.
// node pipeline/c8s/email-fire.mjs [from to] [--frames]   (frames of the film; 1362 to 1925 if none are given; --frames prints every frame)
import { logic } from '../../tools/lib/logic.mjs'

const nums = process.argv.slice(2).filter((a) => /^\d+$/.test(a)).map(Number)
const [a, b] = nums.length === 2 ? nums : [1362, 1925]
const every = process.argv.includes('--frames')
const { load, close } = await logic()
const { soloForce, SOLO } = await load('/src/pages/step1/solo.ts')
soloForce('one')
const { Stage, ScriptDriver, wholeFilmFlow } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { stepHz } = await load('/src/config.ts')
const { seats } = await load('/src/pages/step1/keyboard.ts')
const stage = new Stage({ mode: 'film', flow: wholeFilmFlow(), pages, driver: new ScriptDriver(), film: { arrive: false, leave: false } })
// The arrow's middle from its tip, the px within which a light counts as on him, the box of the word Enter on the picture, half a burst's width
const BODY = { x: 14, y: 26 }
const ON = 45
const WORD = { x0: 1495, x1: 1545, y0: 885, y1: 900 }
const BURST = 47
const FLY = { head: 32, him: 40, clear: 60 }
const HATCH = [{ x: 228, y: 892 }, { x: 1692, y: 892 }]
const rows = []
for (let f = a; f <= b; f++) {
  stage.advance(f * (stepHz / 60) - stage.step)
  const out = []
  stage.page.draw(out)
  const p = stage.cursor.pose()
  const him = { x: p.x + BODY.x, y: p.y + BODY.y }
  const light = [0, 1].map((i) => {
    const t = out.find((o) => o.id === `turret-${i}`)
    const barrel = out.find((o) => o.id === `turret-${i}-barrel`)
    if (!t || !barrel || !t.v || !(t.v[11] > 0)) return null
    const x = HATCH[i].x + Math.cos(barrel.rot) * t.v[11]
    const y = HATCH[i].y + Math.sin(barrel.rot) * t.v[11]
    return { x, y, strong: t.v[12], off: Math.hypot(x - him.x, y - him.y) }
  })
  const bolts = out.filter((o) => /^bolt-\d+$/.test(o.id)).map((o) => ({ id: o.id, x: o.x + o.w / 2, y: o.y + o.h / 2, w: o.w, h: o.h }))
  const word = bolts.filter((q) => q.x + q.w / 2 > WORD.x0 && q.x - q.w / 2 < WORD.x1 && q.y + 21 > WORD.y0 && q.y - 21 < WORD.y1).length
  // A blast in flight beside him: the px between the head's edge and his body's edge (the head taken as a ball of FLY.head px, he as one of FLY.him px)
  const fly = bolts.map((q) => ({ id: q.id, gap: Math.hypot(q.x - him.x, q.y - him.y) - FLY.head - FLY.him })).filter((q) => q.gap < FLY.clear)
  rows.push({ f, him, light, air: bolts.length, word, acting: p.acting, fly })
  if (every) console.log(f, `him ${Math.round(him.x)},${Math.round(him.y)}`, light.map((l, i) => (l ? `${'LR'[i]} ${Math.round(l.x)},${Math.round(l.y)} off ${Math.round(l.off)} str ${l.strong.toFixed(2)}` : `${'LR'[i]} none`)).join('  '), `air ${bolts.length}`, word ? 'OVER THE WORD ENTER' : '')
}
const runs = (test) => {
  const got = []
  let from = -1
  for (const r of rows) {
    if (test(r)) { if (from < 0) from = r.f } else if (from >= 0) { got.push([from, r.f - 1]); from = -1 }
  }
  if (from >= 0) got.push([from, rows[rows.length - 1].f])
  return got
}
const say = (list) => list.map(([x, y]) => `${x} to ${y} (${y - x + 1})`).join(', ') || 'none'
const lit = rows.filter((r) => r.light[0] || r.light[1])
console.log(`email-fire: frames ${a} to ${b}; a light is drawn from ${lit[0]?.f} to ${lit[lit.length - 1]?.f}`)
// A light that is out (after its gun has fired) is off him as well
const away = (l) => l && (l.off > ON || l.strong < 0.05)
const both = runs((r) => away(r.light[0]) && away(r.light[1]))
console.log(`  BOTH lights off him (their ends over ${ON} px from his middle, or out): ${say(both)}`)
for (const i of [0, 1]) console.log(`  the ${['left', 'right'][i]} light off him: ${say(runs((r) => away(r.light[i])))}`)
console.log(`  most blasts in the air: ${Math.max(...rows.map((r) => r.air))}; three in the air: ${say(runs((r) => r.air >= 3))}`)
console.log(`  a blast over the word Enter: ${say(runs((r) => r.word > 0))}`)
// Each written burst: the gun, the place, how far his middle is from the burst's edge on its first frame, and the gap to the same gun's shot before it
const shots = SOLO.shots.map((q) => {
  const seat = typeof q.on === 'string' ? seats.find((k) => k.name === q.on) : null
  return { ...q, x: seat ? seat.cx : q.on[0], y: seat ? seat.cy : q.on[1] }
}).sort((p, q) => p.lands - q.lands)
let faults = 0
for (const q of shots) {
  const r = rows.find((x) => x.f === q.lands + 1140 + 1)
  if (!r) continue
  const d = Math.hypot(r.him.x - q.x, r.him.y - q.y) - BURST
  const near = !q.hit && d < 40
  if (near) faults++
  console.log(`  burst ${q.lands + 1140} from the ${q.from ? 'right' : 'left'} gun (fired ${q.fire + 1140}) on ${typeof q.on === 'string' ? q.on.toUpperCase() : q.on.join(',')}: ${q.hit ? 'THE HIT' : `his middle ${Math.round(d)} px from its edge${near ? '  FAULT: under 40' : ''}`}`)
}
// A blast in flight may not pass him: only the hit reaches him. For each blast that comes nearer than FLY.clear px: its frames and its nearest.
const passes = new Map()
for (const r of rows) for (const q of r.fly) passes.set(q.id, [...(passes.get(q.id) ?? []), { f: r.f, gap: q.gap }])
let crossing = 0
for (const [id, list] of passes) {
  const last = list[list.length - 1].f
  const hit = shots.some((q) => q.hit && Math.abs(q.lands + 1140 - last) <= 1)
  if (!hit) crossing++
  console.log(`  ${id} in flight within ${FLY.clear} px of him on ${list[0].f} to ${last}, nearest ${Math.round(Math.min(...list.map((x) => x.gap)))} px: ${hit ? 'THE HIT' : 'FAULT: a blast passes him'}`)
}
for (const i of [0, 1]) {
  const fires = shots.filter((q) => q.from === i).map((q) => q.fire + 1140).sort((x, y) => x - y)
  const gaps = fires.slice(1).map((x, k) => x - fires[k])
  console.log(`  the ${['left', 'right'][i]} gun fires on ${fires.join(', ')}; longest wait between two shots ${Math.max(...gaps)} frames, shortest ${Math.min(...gaps)}; its last shot ${fires[fires.length - 1]}`)
}
console.log(`email-fire: ${faults} bursts nearer than 40 px to him (the hit left out); ${crossing} blasts in flight within ${FLY.clear} px of him (the hit left out); ${both.reduce((n, [x, y]) => n + y - x + 1, 0)} frames with both lights off him`)
soloForce(null)
await close()
process.exit(0)
