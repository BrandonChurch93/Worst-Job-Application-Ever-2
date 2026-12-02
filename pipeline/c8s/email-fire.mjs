// The fire of the film's one-field step 1, frame by frame, from the logic alone (no browser, nothing drawn), as the film runs it (the film frame is set, so a thrown arrow is where the film draws it):
// every written shot with its gun, its key, its speed, how near it comes to the arrow in flight and at its burst; and every bound the Builder and the critic have set on the fire, each with PASS or FAULT.
// node pipeline/c8s/email-fire.mjs [from to] [--frames]   (frames of the film; 1362 to 1925 if none are given; --frames prints every frame)
// EXIT 0 only if no bound is broken; EXIT 1 with the count of faults otherwise.
import { logic } from '../../tools/lib/logic.mjs'
import { cutOfBuild } from '../../tools/lib/cut-build.mjs'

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
const cues = await load('/src/boss/film/cues.ts')
const { list } = await cutOfBuild(load)
const stage = new Stage({ mode: 'film', flow: wholeFilmFlow(), pages, driver: new ScriptDriver(), film: { arrive: false, leave: false } })
// The arrow's middle from its tip (standing, and lying on film frames LIE), the px within which a light counts as on him, half a burst's width
const BODY = { x: 14, y: 26 }
const LAIN = { x: 44, y: 9 }
const LIE = [1698, 1718]
const ON = 70
// (the word of M, Enter or Backspace as the film draws it, and the drop beside it as the film draws it, small and set aside: `SHOT.body.word` of the picture's own code. The drop's seen half size at its whole size: 34 px along its flight, 21 px across. Builder, December 2, 10:33 AM MT; the critic, 11:17 AM MT)
const { wordAway, SHOT } = await load('/src/pages/step1/real/turret-solo.ts')
const ease = (t) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u) }
const overWord = (hx, hy) => {
  const D = SHOT.body.word.drop
  const [far, wx, wy] = wordAway(hx, hy)
  const room = far - D.by
  const r = 21 / D.reach
  const small = D.thin + (1 - D.thin) * ease((room - r * D.thin * D.reach) / D.grow)
  const aside = Math.min(D.aside, Math.max(0, r * small * D.reach - room))
  return Math.abs(wx) < 34 * small && Math.abs(wy) + aside < 21 * small
}
// (the words Caps Lock, beside the left gun's hatch: the head of a blast may lie over them for 10 frames at most at the film's 900 px a second; Builder, December 2, 5:52 AM MT)
const CAPS = { x0: 383, x1: 469, y0: 885, y1: 900 }
const BURST = 47
const TOUCH = { key: 12, board: 24 }
// A blast as it is drawn: the middle of its head `back` px behind its front, a ball of `head` px; its tail `tail` px to each side of its line, as long as it has flown from the muzzle and `long` px at most. The arrow as a ball of `him` px.
const FLY = { back: 22, head: 32, tail: 14, long: 150, him: 42, barrel: 84, lead: 58 }
// The bounds (Builder, December 2, 12:53 to 4:58 AM MT; the critic, 3:55 AM MT)
const BOUND = { clear: 60, burst: 40, air: 3, word: 6, caps: 10, wordBefore: [1860, 1871], wait: 27, speed: [14.5, 15.5], still: 30, count: 16, pace: 61, swerve: 40, where: 45, window: 12 }
const HATCH = [{ x: 228, y: 892 }, { x: 1692, y: 892 }]
const seg = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay; const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - ax - dx * t, py - ay - dy * t) }
const rows = []
for (let f = a - 2; f <= b; f++) {
  cues.setFilmFrame(f)
  stage.advance(f * (stepHz / 60) - stage.step)
  const out = []
  stage.page.draw(out)
  const p = stage.cursor.pose()
  const lies = f >= LIE[0] && f < LIE[1]
  const him = lies ? { x: p.x + LAIN.x, y: p.y + LAIN.y } : { x: p.x + BODY.x, y: p.y + BODY.y }
  const light = [0, 1].map((i) => {
    const t = out.find((o) => o.id === `turret-${i}`)
    const barrel = out.find((o) => o.id === `turret-${i}-barrel`)
    if (!t || !barrel) return null
    const lit = t.v && t.v[11] > 0
    const x = lit ? HATCH[i].x + Math.cos(barrel.rot) * t.v[11] : 0
    const y = lit ? HATCH[i].y + Math.sin(barrel.rot) * t.v[11] : 0
    return { x, y, lit, rot: barrel.rot, strong: lit ? t.v[12] : 0, off: lit ? Math.hypot(x - him.x, y - him.y) : 1e9 }
  })
  const bolts = out.filter((o) => /^bolt-\d+$/.test(o.id)).map((o) => {
    const cx = o.x + o.w / 2, cy = o.y + o.h / 2, ux = Math.cos(o.rot), uy = Math.sin(o.rot)
    const fx = cx + ux * o.w / 2, fy = cy + uy * o.w / 2
    const gun = Math.abs(Math.atan2(fy - HATCH[0].y, fx - HATCH[0].x) - o.rot) < 0.02 ? 0 : 1
    const gone = Math.hypot(fx - HATCH[gun].x, fy - HATCH[gun].y) - FLY.barrel
    const hx = fx - ux * FLY.back, hy = fy - uy * FLY.back
    const long = Math.max(0, Math.min(FLY.long, gone))
    const gap = Math.min(Math.hypot(him.x - hx, him.y - hy) - FLY.head - FLY.him, seg(him.x, him.y, hx, hy, hx - ux * long, hy - uy * long) - FLY.tail - FLY.him)
    return { id: o.id, gun, x: hx, y: hy, gap, word: overWord(hx, hy), caps: hx + 34 > CAPS.x0 && hx - 34 < CAPS.x1 && hy + 21 > CAPS.y0 && hy - 21 < CAPS.y1 }
  })
  if (f < a) { rows.pre = [...(rows.pre ?? []), { f, him }]; continue }
  rows.push({ f, him, light, bolts, air: bolts.length, word: bolts.filter((q) => q.word).length, caps: bolts.filter((q) => q.caps).length, acting: p.acting })
  if (every) console.log(f, `him ${Math.round(him.x)},${Math.round(him.y)}`, light.map((l, i) => (l && l.lit ? `${'LR'[i]} ${Math.round(l.x)},${Math.round(l.y)} off ${Math.round(l.off)} str ${l.strong.toFixed(2)} rot ${l.rot.toFixed(3)}` : `${'LR'[i]} ${l ? 'no light, rot ' + l.rot.toFixed(3) : 'none'}`)).join('  '), `air ${bolts.length}`, bolts.map((q) => `${q.id.slice(5)}:${Math.round(q.gap)}`).join(' '), bolts.some((q) => q.word) ? 'OVER THE WORD ENTER' : '')
}
cues.setFilmFrame(null)
const at = (f) => rows.find((r) => r.f === f) ?? (rows.pre ?? []).find((r) => r.f === f)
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
let faults = 0
const bound = (ok, text) => { if (!ok) faults++; console.log(`  ${ok ? 'PASS ' : 'FAULT'} ${text}`) }
const lit = rows.filter((r) => r.light.some((l) => l && l.lit))
console.log(`email-fire: frames ${a} to ${b}; a light is drawn from ${lit[0]?.f} to ${lit[lit.length - 1]?.f}`)
// The written shots, in the order they land
const keyOf = (x, y) => seats.find((k) => x >= k.x && x <= k.x + k.w && y >= k.y && y <= k.y + k.h)?.name ?? null
const presses = list.events.filter((e) => e.name === 'key-press' && e.frame >= 1300 && e.frame <= 1925).map((e) => ({ f: e.frame, key: keyOf(e.x, e.y) }))
const shots = SOLO.shots.map((q) => {
  const seat = typeof q.on === 'string' ? seats.find((k) => k.name === q.on) : null
  const x = seat ? seat.cx : q.on[0], y = seat ? seat.cy : q.on[1]
  const far = Math.hypot(x - HATCH[q.from].x, y - HATCH[q.from].y)
  return { ...q, x, y, F: q.fire + 1140, L: q.lands + 1140, key: typeof q.on === 'string' ? q.on.toUpperCase() : `${keyOf(x, y)?.toUpperCase() ?? 'the deck'} at ${q.on.join(',')}`, speed: (far - FLY.barrel - FLY.lead) / (q.lands - q.fire) }
}).sort((p, q) => p.L - q.L)
// Each blast seen in flight belongs to the written shot of its gun that lands as it is last seen
const flights = new Map()
for (const r of rows) for (const q of r.bolts) flights.set(q.id, [...(flights.get(q.id) ?? []), { f: r.f, gap: q.gap, gun: q.gun, x: q.x, y: q.y }])
for (const q of shots) q.flight = [...flights.values()].find((fl) => fl[0].gun === q.from && Math.abs(fl[fl.length - 1].f + 1 - q.L) <= 1) ?? null
console.log('  THE SHOTS (lands, gun, key, fired, px a frame, nearest to him in flight with its frame, his middle from the burst\'s edge):')
for (const q of shots) {
  const near = q.flight ? q.flight.reduce((m, x) => (x.gap < m.gap ? x : m)) : null
  const r = at(q.L + 1)
  q.near = near
  q.burst = r ? Math.hypot(r.him.x - q.x, r.him.y - q.y) - BURST : null
  console.log(`    ${q.L} ${q.from ? 'R' : 'L'} ${q.key}: fired ${q.F}, ${q.speed.toFixed(1)} px a frame, ${near ? `nearest ${Math.round(near.gap)} px on ${near.f}` : 'NOT SEEN IN FLIGHT'}, ${q.hit ? 'THE HIT' : `burst ${q.burst === null ? 'outside the frames' : Math.round(q.burst) + ' px'}`}${q.dodge !== undefined ? '  (a drawn dodge)' : ''}`)
}
console.log('  THE BOUNDS:')
bound(shots.length >= BOUND.count, `the number of shots: ${shots.length}, ${BOUND.count} or more (sixteen at 900: Builder, December 2, 8:00 AM MT)`)
bound(shots.filter((q) => q.hit).length === 1 && shots.find((q) => q.hit).L === 1672, `one hit, on 1672`)
const slow = shots.filter((q) => q.speed < BOUND.speed[0] || q.speed > BOUND.speed[1])
bound(slow.length === 0, `every shot flies at 15 px a frame (the film's 900 px a second), within half a px: ${slow.length ? slow.map((q) => `${q.L} ${q.speed.toFixed(1)}`).join(', ') : 'all'}`)
const unseen = shots.filter((q) => !q.flight)
bound(unseen.length === 0, `every written shot is seen in flight: ${unseen.length ? unseen.map((q) => q.L).join(', ') + ' not seen' : 'all'}`)
const plain = shots.filter((q) => !q.hit && q.dodge === undefined && q.near)
const pass = plain.filter((q) => q.near.gap < BOUND.clear)
bound(pass.length === 0, `no blast in flight within ${BOUND.clear} px of him (head, glow and tail to his body's edge), the hit and the drawn dodges left out: ${pass.length ? pass.map((q) => `${q.L} ${Math.round(q.near.gap)} px on ${q.near.f}`).join(', ') : `the nearest ${Math.round(Math.min(...plain.map((q) => q.near.gap)))} px`}`)
for (const q of shots.filter((x) => x.dodge !== undefined && x.flight)) {
  // The drawn dodge: `dodge` is the frame he leaves his line (or his place). His line: through where he was the frame before, the way he was going; if he stood, the place itself.
  const D = q.dodge + 1140
  const p1 = at(D - 1)?.him, p0 = at(D - 2)?.him
  const step = Math.hypot(p1.x - p0.x, p1.y - p0.y)
  const off = (x, y) => (step < 1 ? Math.hypot(x - p1.x, y - p1.y) : Math.abs((x - p1.x) * (p1.y - p0.y) - (y - p1.y) * (p1.x - p0.x)) / step)
  const three = at(D + 2)?.him
  const swerve = off(three.x, three.y)
  const inWindow = q.flight.filter((x) => x.f >= D && x.f <= D + BOUND.window)
  const where = inWindow.length ? inWindow.reduce((m, x) => (off(x.x, x.y) < m.d ? { d: off(x.x, x.y), f: x.f } : m), { d: 1e9, f: 0 }) : { d: 1e9, f: 0 }
  bound(q.near.gap >= 0, `the drawn dodge of the shot that lands ${q.L}: no part of the blast over him (nearest ${Math.round(q.near.gap)} px on ${q.near.f})`)
  bound(swerve >= BOUND.swerve, `the drawn dodge ${q.L}: he leaves his ${step < 1 ? 'place' : 'line'} on ${D} and is ${Math.round(swerve)} px off it three frames on (${D + 2}); ${BOUND.swerve} px or more`)
  bound(where.d <= BOUND.where, `the drawn dodge ${q.L}: the blast's head passes ${Math.round(where.d)} px from ${step < 1 ? 'where he stood' : 'the line he was on'} (on ${where.f}); within ${BOUND.where} px`)
}
const close1 = shots.filter((q) => !q.hit && q.burst !== null && q.burst < BOUND.burst)
bound(close1.length === 0, `no burst nearer than ${BOUND.burst} px to him but the hit: ${close1.length ? close1.map((q) => `${q.L} ${Math.round(q.burst)} px`).join(', ') : `the nearest ${Math.round(Math.min(...shots.filter((q) => !q.hit && q.burst !== null).map((q) => q.burst)))} px`}`)
const most = Math.max(...rows.map((r) => r.air))
bound(most <= BOUND.air, `at most ${BOUND.air} blasts in the air: the most is ${most}; three in the air on ${say(runs((r) => r.air >= 3))}`)
const word = runs((r) => r.word > 0)
bound(word.every(([x, y]) => y - x + 1 <= BOUND.word) && !word.some(([x, y]) => y >= BOUND.wordBefore[0] && x <= BOUND.wordBefore[1]), `a blast's drop over the word of M, Enter or Backspace (word and drop as drawn) for ${BOUND.word} frames at most and never on ${BOUND.wordBefore[0]} to ${BOUND.wordBefore[1]}: ${say(word)}`)
const capsRuns = runs((r) => r.caps > 0)
bound(capsRuns.every(([x, y]) => y - x + 1 <= BOUND.caps), `a blast's head over the words Caps Lock for ${BOUND.caps} frames at most: ${say(capsRuns)}`)
// (on the frames of the hit the blast that strikes him is the only one in the air; Builder, December 2, 5:52 AM MT)
const lone = rows.filter((r) => r.f >= 1670 && r.f <= 1675 && r.air > 1)
bound(lone.length === 0, `one blast at most in the air on 1670 to 1675: ${lone.length ? lone.map((r) => `${r.f}: ${r.air}`).join(', ') : 'so it is'}`)
for (const i of [0, 1]) {
  const fires = shots.filter((q) => q.from === i).map((q) => q.F).sort((x, y) => x - y)
  const gaps = fires.slice(1).map((x, k) => x - fires[k])
  bound(Math.min(...gaps) >= BOUND.wait, `the ${['left', 'right'][i]} gun has ${BOUND.wait} frames or more between its shots (its aim, two blinks, the shot): it fires on ${fires.join(', ')}; shortest wait ${Math.min(...gaps)}, longest ${Math.max(...gaps)}`)
}
const before = shots.filter((q) => q.L <= 1672).map((q) => q.L)
const beats = before.slice(1).map((x, k) => x - before[k])
bound(beats.every((x, k) => k === 0 || x < beats[k - 1]), `the landings quicken toward the hit: ${before.join(', ')}; gaps ${beats.join(', ')}`)
console.log(`    (all the landings: ${shots.map((q) => q.L).join(', ')}; gaps ${shots.slice(1).map((q, k) => q.L - shots[k].L).join(', ')})`)
// (Builder, December 2, 6:53 AM MT: no burst on M, Enter or Backspace, nor on any key or part of the board that touches one of them, whatever its kind. A key touches when its cap lies within TOUCH.key px of one of the three caps (the gap between caps is 8); bare board when it lies within TOUCH.board px of one.)
const three = ['m', 'enter', 'backspace'].map((n) => seats.find((k) => k.name === n))
const nearCap = (k, x0, y0, x1, y1, by) => x1 >= k.x - by && x0 <= k.x + k.w + by && y1 >= k.y - by && y0 <= k.y + k.h + by
const kept = seats.filter((k) => three.some((t) => nearCap(t, k.x, k.y, k.x + k.w, k.y + k.h, TOUCH.key)))
const onKept = shots.filter((q) => !q.hit && (kept.some((k) => q.x >= k.x && q.x <= k.x + k.w && q.y >= k.y && q.y <= k.y + k.h) || three.some((t) => nearCap(t, q.x, q.y, q.x, q.y, TOUCH.board))))
bound(onKept.length === 0, `no burst on M, Enter or Backspace, nor on a key or bare board that touches one of them (${kept.map((k) => k.name).join(', ')}; bare board within ${TOUCH.board} px): ${onKept.length ? onKept.map((q) => `${q.L} ${q.key}`).join(', ') : 'none'}`)
const burned = shots.filter((q) => typeof q.on === 'string' && !q.hit && presses.some((p) => p.key === q.on && p.f > q.L))
bound(burned.length === 0, `no key is burned that he has still to press: ${burned.length ? burned.map((q) => `${q.key} burned ${q.L}, pressed ${presses.filter((p) => p.key === q.on && p.f > q.L).map((p) => p.f).join(', ')}`).join('; ') : 'none'}`)
// A gun is never a still gun for long: from the frame its light is first drawn to its last shot, the frames in a row in which its barrel neither turns (under a thousandth of a radian a frame) nor fires
// (a shot ends a still run: the gun that fires along the line it already points on, as the left gun does at him thrown along its own line, is not a dead gun)
for (const i of [0, 1]) {
  const mine = rows.filter((r) => r.light[i])
  const first = mine.find((r) => r.light[i].lit)?.f ?? 0
  const last = Math.max(...shots.filter((q) => q.from === i).map((q) => q.F))
  let run = 0, longest = [0, 0, 0], from = 0
  for (let k = 1; k < mine.length; k++) {
    const r = mine[k]
    if (r.f < first || r.f > last) continue
    if (Math.abs(r.light[i].rot - mine[k - 1].light[i].rot) < 0.001 && !shots.some((q) => q.from === i && q.F === r.f)) { if (run++ === 0) from = r.f; if (run > longest[0]) longest = [run, from, r.f] } else run = 0
  }
  bound(longest[0] <= BOUND.still, `the ${['left', 'right'][i]} gun's barrel is never still for more than ${BOUND.still} frames (turning or firing, ${first} to ${last}): the longest ${longest[0]} frames, ${longest[1]} to ${longest[2]}`)
}
// For the eye, no bound of their own: the lights and the silences
const away = (l) => !l || !l.lit || l.off > ON || l.strong < 0.05
const both = runs((r) => away(r.light[0]) && away(r.light[1]))
console.log('  NOTES:')
console.log(`    both lights off him (their ends over ${ON} px from his middle, or out): ${say(both)}`)
for (const i of [0, 1]) console.log(`    the ${['left', 'right'][i]} light off him: ${say(runs((r) => away(r.light[i])))}`)
console.log(`    no blast in the air (from the first shot to Enter): ${say(runs((r) => r.air === 0 && r.f >= Math.min(...shots.map((q) => q.F)) && r.f <= 1872))}`)
console.log(`    the keys he presses: ${presses.map((p) => `${p.key} ${p.f}`).join(', ')}`)
console.log(`email-fire: ${shots.length} shots, ${faults} faults`)
soloForce(null)
await close()
process.exit(faults ? 1 : 0)
