// scratch, unread (order 715): would replace src/scenes/pinball/kit/lens/click.probe.ts (md5 9c6401c9f64a638afe1a123c02d6a97d at head 2b52a3d7). As it lay on pin_lens_2's machine: /home/user/workspace/green/src/scenes/pinball/kit/lens/click.probe.ts, md5 63ba8cf471e2e495ec2f63523cd91a6d before this line. The probe as used on the scratch tree.
// PROBE of the low view from the kick (kickToClick2): numbers, no picture. Imported by nothing; not a test; it is run by hand:
//   npx rolldown src/scenes/pinball/kit/lens/click.probe.ts --file /tmp/click.mjs --format esm --platform node && node /tmp/click.mjs new|old [-q]
// It prints for every frame of the view: where he stands in the picture and how tall, what lies between the lens and him (cover.ts),
// whether each struck thing is whole on its blow and the three frames after, the lens's travel and turn, and the last frame's view.
import { take } from './index'
import { NAMES } from './take'
import { seen, sub, unit, dot, len, type V3, type View } from './math'
import { kickToClick2, K } from './click'
import { has } from '../../clock'
import { kickToClick } from './views'
import { cover, between, flipperLine } from './cover'
import { TIER_Y, floorZ, APRON_Y, table, BALL } from '../../../../table/layout'
const Y2 = TIER_Y[2]!, G2 = floorZ(2)
const which = process.argv[2] === 'old' ? kickToClick : kickToClick2
if (process.env.KSET) { const o = JSON.parse(process.env.KSET); for (const k of Object.keys(o)) { if (k === 'keys') { for (const i of Object.keys(o.keys)) Object.assign((K.keys as any)[i], o.keys[i]) } else (K as any)[k] = o[k] } }
const quiet = process.argv.includes('-q')
const F = (name: string): number => take.frameOf(name)
const kick = F(NAMES.kick), sling = F('slingHazard'), wall = F('wallTop'), land = F(NAMES.try3Land), click = F(NAMES.click1)
// the names that may leave are asked for first: the cut is the first cut after the click the take has; the slingshot's kick the first of slingWire and bank.1
const firstAfter = (names: string[]): number => Math.min(...names.filter((q) => has(q)).map(F).filter((f) => f > click))
const cut = firstAfter(['shot4.1', 'shot4.4']), slow = -1
const fl = flipperLine('street.flipper.right')
const inFrame = (v: View, p: V3, m = 0): boolean => { const q = seen(v, p); return q.ahead && q.x >= m && q.x <= 1 - m && q.y >= m && q.y <= 1 - m }
// the sign: its words' middle, half width and half height (balls), tilted back 30 degrees on the roof's front edge (src/pages/step3/index.ts SIGN; block('inter-600', "You're Fired", 32) is 186.2 by 23.3 pixels)
const fh = table.models.find((m) => m.id === 'street.firehouse')!
const SW = 186.234375 / BALL / 2, SH = 23.28125 / BALL / 2
const sc: V3 = [fh.box[0] + fh.box[2] / 2, fh.box[1] + fh.box[3] - 8 / BALL - SH * 0.8660254, G2 + fh.h + 6 / BALL + SH * 0.5]
const upv: V3 = [0, -0.8660254, 0.5]
const signPts = (): V3[] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [sc[0] + a! * SW, sc[1] + b! * SH * upv[1], sc[2] + b! * SH * upv[2]] as V3)
const signRead = (v: View): { whole: boolean; cap: number; lean: number; clear: boolean } => {
  const P = signPts().map((p) => seen(v, p))
  const whole = signPts().every((p) => inFrame(v, p, 0.01))
  const px = (q: { x: number; y: number }): [number, number] => [q.x * 1920, q.y * 1080]
  const bl = px(P[3]!), br = px(P[2]!), tl = px(P[0]!)
  const base = [br[0] - bl[0], br[1] - bl[1]], up = [tl[0] - bl[0], tl[1] - bl[1]]
  const cap = Math.abs(base[0]! * up[1]! - base[1]! * up[0]!) / Math.hypot(base[0]!, base[1]!)
  const clear = [...signPts(), sc].every((p) => between(v.eye, p, 0.05).filter((t) => t.id !== 'street.firehouse').length === 0)
  return { whole, cap, lean: Math.atan2(base[1]!, base[0]!) * 180 / Math.PI, clear }
}
const drop = table.targets.find((t) => t.id === 'street.bank.drop.2')!
const sl = table.slings.find((s) => s.id === 'street.sling.right')!
const sl2 = table.slings.find((s) => s.id === 'street.sling.left')!
const wire = firstAfter(K.names.bank)
// the names of the new way, asked for first: a take without them puts them on the cut (their lines then read the cut's frame and mean nothing)
const lipN = K.names.lip.some((q) => has(q) && F(q) > click) ? firstAfter(K.names.lip) : cut, signN = has('signHit') ? F('signHit') : cut
const MID = 10
const boxPts = (x0: number, y0: number, w: number, h: number, z1: number): V3[] => [[x0, y0], [x0 + w, y0], [x0, y0 + h], [x0 + w, y0 + h]].flatMap(([x, y]) => [[x!, y!, G2] as V3, [x!, y!, G2 + z1] as V3])
const STRUCK: { name: string; n: number; pts: (n: number) => V3[] }[] = [
  { name: 'door (the mouth)', n: kick, pts: () => boxPts(4.4, Y2 + 3.8 - 0.05, 1.3, 0.05, 103 / BALL) },
  { name: 'Student Loans', n: kick, pts: () => boxPts(drop.box[0], drop.box[1], drop.box[2], drop.box[3], 44 / BALL) },
  { name: 'right slingshot', n: sling, pts: () => [sl.a, sl.b, sl.c].flatMap((c) => [[c[0], c[1], G2] as V3, [c[0], c[1], G2 + 50 / BALL] as V3]) },
  { name: 'top wall (1 ball each side)', n: wall, pts: (n) => { const b = take.ballAt(n); return boxPts(b.x - 1, Y2 + 0.3, 2, 0, 60 / BALL) } },
  { name: 'right flipper (land)', n: land, pts: () => [fl.pivot, fl.tip].flatMap((c) => [[c[0], c[1], G2] as V3, [c[0], c[1], G2 + 56 / BALL] as V3]) },
  { name: 'right flipper (click)', n: click, pts: () => [fl.pivot, fl.tip].flatMap((c) => [[c[0], c[1], G2] as V3, [c[0], c[1], G2 + 56 / BALL] as V3]) }
  ,{ name: 'lip of the chute mouth (both lips, 1 ball up)', n: lipN, pts: () => [[MID - 0.75, Y2 + 0.3, G2], [MID + 0.75, Y2 + 0.3, G2], [MID - 0.75, Y2 + 0.3, G2 + 1], [MID + 0.75, Y2 + 0.3, G2 + 1]] as V3[] }
  ,{ name: "sign You're Fired (its four corners)", n: signN, pts: () => signPts() }
  ,{ name: 'left slingshot (its kick)', n: wire, pts: () => [sl2.a, sl2.b, sl2.c].flatMap((c) => [[c[0], c[1], G2] as V3, [c[0], c[1], G2 + 50 / BALL] as V3]) }
]
const PLATE: V3[] = [[8.8, APRON_Y + 0.5, G2], [10, APRON_Y + 0.5, G2], [11.2, APRON_Y + 0.5, G2]]
// the line of his point on the flipper, RECKONED: square to the flipper, toward it, flat on the table
const fdir = unit([fl.tip[0] - fl.pivot[0], fl.tip[1] - fl.pivot[1], 0])
const point: V3 = [-fdir[1], fdir[0], 0].map((q) => q * (fdir[0] < 0 ? -1 : 1)) as V3
const dirOf = (v: View): V3 => unit(sub(v.at, v.eye))
let prev: View | null = null
const rows: any[] = []
for (let n = kick; n < cut + 5; n++) {
  const v = which(take, n)
  const b = take.ballAt(n)
  const him: V3 = [b.x, b.y, b.z + 0.5]
  const w = seen(v, him)
  const c = cover(v.eye, him, b.st === 'rail' ? ['street.flipper.right', 'highway'] : ['street.flipper.right'])
  const s = signRead(v)
  const travel = prev ? len(sub(v.eye, prev.eye)) : 0
  const turn = prev ? Math.acos(Math.min(1, dot(dirOf(v), dirOf(prev)))) * 180 / Math.PI : 0
  const toLens = unit(sub(v.eye, him))
  const off = Math.acos(Math.min(1, Math.abs(dot(toLens, point)))) * 180 / Math.PI
  const plate = PLATE.filter((p) => inFrame(v, p)).length
  const flip = [fl.tip, [(fl.tip[0] + fl.pivot[0]) / 2, (fl.tip[1] + fl.pivot[1]) / 2] as [number, number], fl.pivot].map((c2) => inFrame(v, [c2[0], c2[1], G2 + 0.3]))
  rows.push({ n, v, w, c, s, travel, turn, off, plate, flip, fov: v.fov })
  prev = v
}
const name = (n: number): string => (n === lipN ? 'LIP' : n === signN ? 'SIGN' : n === kick ? 'KICK' : n === sling ? 'SLING' : n === wall ? 'WALL' : n === slow ? 'slowFull' : n === land ? 'LAND' : n === click ? 'CLICK' : n === wire ? 'BANK' : n === cut ? 'cut' : '')
if (!quiet) for (const r of rows) {
  console.log(`${r.n} ${name(r.n).padEnd(8)} he ${r.w.x.toFixed(2)}/${r.w.y.toFixed(2)} ${(r.w.ball).toFixed(3)} cover s${Math.round(r.c.solid * 100)} w${Math.round(r.c.wire * 100)} own${Math.round(r.c.own * 100)} ${r.c.by.join(',').slice(0, 44).padEnd(44)} sign ${r.s.whole ? 'IN ' : 'out'} ${r.s.cap.toFixed(1)}px ${r.s.clear ? '' : 'COVERED'} | plate ${r.plate}/3 flip ${r.flip.map((q: boolean) => (q ? 'y' : 'n')).join('')} | fov ${r.fov.toFixed(1)} travel ${r.travel.toFixed(3)} turn ${r.turn.toFixed(2)} off ${r.off.toFixed(0)} eye ${r.v.eye[0].toFixed(2)},${(r.v.eye[1] - Y2).toFixed(2)},${(r.v.eye[2] - G2).toFixed(2)}`)
}
// THE SUMS
const view = rows.filter((r) => r.n < cut)
const least = view.reduce((a, r) => (r.w.ball < a.w.ball ? r : a))
const outOf = view.filter((r) => !(r.w.ahead && r.w.x > 0.04 && r.w.x < 0.96 && r.w.y > 0.06 && r.w.y < 0.94))
const run = (test: (r: any) => boolean): { most: number; at: number; all: number } => { let most = 0, cur = 0, at2 = 0, all = 0; for (const r of view) { if (test(r)) { cur++; all++; if (cur > most) { most = cur; at2 = r.n - cur + 1 } } else cur = 0 } return { most, at: at2, all } }
const barred = run((r) => r.c.wire >= 3 / 17)
const hidden = run((r) => r.c.solid > 1 / 3)
const half = run((r) => r.c.solid + r.c.wire > 0.5)
const signRun = (floor: number) => run((r) => r.s.whole && r.s.clear && r.s.cap >= floor)
console.log(`\nSUMS (${process.argv[2] === 'old' ? 'OLD view 09 kickToClick' : 'kickToClick2'}), frames ${kick} to ${cut - 1}:`)
console.log(`least height: ${least.w.ball.toFixed(3)} on ${least.n}; under an eighth on ${view.filter((r) => r.w.ball < 0.125).length} frames; on kick ${rows[0].w.ball.toFixed(3)}, sling ${rows[sling - kick].w.ball.toFixed(3)}, wall ${rows[wall - kick].w.ball.toFixed(3)}, land ${rows[land - kick].w.ball.toFixed(3)}, click ${rows[click - kick].w.ball.toFixed(3)}`)
console.log(`out of the picture (or within 4/6 hundredths of its edge): ${outOf.length} frames ${outOf.map((r) => r.n).join(',')}`)
console.log(`barred by a rail, wire or cage (3 of 17 places or more): ${barred.all} frames, most running ${barred.most} from ${barred.at}`)
console.log(`over a third hidden by a solid (the flipper he lies on apart): ${hidden.all} frames, most running ${hidden.most} from ${hidden.at}; over half covered by anything: ${half.all}, most running ${half.most} from ${half.at}`)
console.log(`hidden by the flipper he lies on, land to click: ${Math.round(Math.min(...view.filter((r) => r.n >= land && r.n <= click).map((r) => r.c.own)) * 100)} to ${Math.round(Math.max(...view.filter((r) => r.n >= land && r.n <= click).map((r) => r.c.own)) * 100)} hundredths of him`)
for (const fl2 of [16, 20, 24, 28, 32]) { const s = signRun(fl2); console.log(`sign whole, uncovered, capitals ${fl2} pixels of 1080 or more: ${s.all} frames, most running ${s.most} from ${s.at}`) }
const capBest = view.filter((r) => r.s.whole && r.s.clear).reduce((a, r) => Math.max(a, r.s.cap), 0)
console.log(`sign's capitals at best ${capBest.toFixed(1)} pixels of 1080; on the kick ${rows[0].s.cap.toFixed(1)}, lean ${rows[0].s.lean.toFixed(1)} degrees`)
for (const s of STRUCK) { const res = [0, 1, 2, 3].map((i) => { const r = rows[s.n - kick + i]; if (!r) return false; return s.pts(s.n).every((p) => inFrame(r.v, p)) && r.w.ahead && r.w.x > 0 && r.w.x < 1 && r.w.y > 0 && r.w.y < 1 }); console.log(`struck: ${s.name} whole in the picture with him on ${s.n} and the 3 after: ${res.map((q) => (q ? 'yes' : 'NO')).join(' ')}`) }
const plateFirst = view.find((r) => r.plate === 3)
const plateRun = run((r) => r.plate >= 2 && r.n <= click)
console.log(`plate Unemployment Office: all 3 places in from ${plateFirst ? plateFirst.n : 'never'}; 2 of 3 or more in on ${plateRun.all} frames to the click, the last run ${view.filter((r) => r.n <= click && r.plate >= 2).length ? '' : 'none'}; on click ${rows[click - kick].plate}/3; frames before click with 2+: ${view.filter((r) => r.n < click && r.plate >= 2).length}`)
console.log(`flipper in the picture on the kick (tip, middle, pivot): ${rows[0].flip.map((q: boolean) => (q ? 'yes' : 'no')).join(' ')}; from land to click all three on ${view.filter((r) => r.n >= land && r.n <= click && r.flip.every(Boolean)).length} of ${click - land + 1}; on click+1..+4 tip in: ${[1, 2, 3, 4].map((i) => (rows[click - kick + i].flip[0] ? 'yes' : 'NO')).join(' ')}`)
const mv = view.slice(1)
const leastMove = mv.reduce((a, r) => (r.travel < a.travel ? r : a))
const leastTurn = mv.reduce((a, r) => (r.turn < a.turn ? r : a))
const mostTurn = mv.reduce((a, r) => (r.turn > a.turn ? r : a))
console.log(`lens never at rest: least travel ${leastMove.travel.toFixed(3)} balls a frame (on ${leastMove.n}), least turn ${leastTurn.turn.toFixed(2)} degrees (on ${leastTurn.n}), most turn ${mostTurn.turn.toFixed(2)} (on ${mostTurn.n})`)
for (const [nm, n] of [['sling', sling], ['wall', wall], ['land', land], ['click', click], ['bank', wire], ['lip', lipN], ['sign', signN]] as [string, number][]) { const r = rows[n - kick], p = rows[n - kick - 1], q = rows[n - kick + 1]; console.log(`no brake on ${nm} ${n}: travel ${p.travel.toFixed(3)} > ${r.travel.toFixed(3)} > ${q.travel.toFixed(3)}; turn ${p.turn.toFixed(2)}, ${r.turn.toFixed(2)}, ${q.turn.toFixed(2)}`) }
const offs = view.filter((r) => r.n >= land && r.n <= click).map((r) => r.off)
console.log(`off the line of his point (RECKONED square to the flipper), land to click: ${Math.min(...offs).toFixed(1)} to ${Math.max(...offs).toFixed(1)} degrees; on click ${rows[click - kick].off.toFixed(1)}`)
const after = rows.filter((r) => r.n > click && r.n < cut)
const after0 = (): any[] => after
const hw = rows.filter((r) => r.n > click && r.n < cut && r.n % 2 === 0 && r.c.wire >= 3 / 17)
const anyWire = rows.filter((r) => r.n > click && r.n < cut && r.c.wire > 0)
console.log(`after the click, a wire of the highway or another rail crosses him (1 of 17 places or more) on ${anyWire.length} frames: ${anyWire.map((r) => r.n + ':' + Math.round(r.c.wire * 17)).join(' ')}`)
console.log(`after the click, on the film's pictures (even frames): barred by a rail or wire on ${hw.map((r) => r.n).join(',') || 'none'}; most turn after the click ${Math.max(...after0().map((r) => r.turn)).toFixed(2)} degrees a frame; height on bank ${rows[wire - kick].w.ball.toFixed(3)}, lip ${rows[lipN - kick]?.w.ball.toFixed(3)}, sign ${rows[signN - kick]?.w.ball.toFixed(3)}`)
console.log(`after the click, ${after.length} frames to the cut: he out of the picture on ${after.filter((r) => !(r.w.x > 0 && r.w.x < 1 && r.w.y > 0 && r.w.y < 1)).length}; least height ${Math.min(...after.map((r) => r.w.ball)).toFixed(3)}`)
// ruling T103 b: his place across the picture from one film picture (even frame) to the next, as a share of the picture's width
const evens = rows.filter((r) => r.n % 2 === 0 && r.n < cut)
const stepOf = (list: any[]): { most: number; on: number; over: number[] } => {
  let most = 0, on = 0
  const over: number[] = []
  for (let i = 1; i < list.length; i++) { const d = Math.abs(list[i].w.x - list[i - 1].w.x); if (d > most) { most = d; on = list[i].n } if (d > 0.1) over.push(list[i].n) }
  return { most, on, over }
}
const sA = stepOf(evens.filter((r) => r.n >= click)), sB = stepOf(evens.filter((r) => r.n <= click))
console.log(`his place across the picture, film picture to film picture: after the click at most ${sA.most.toFixed(3)} of the width (to ${sA.on}), over a tenth on ${sA.over.join(',') || 'none'}; before the click at most ${sB.most.toFixed(3)} (to ${sB.on}), over a tenth on ${sB.over.join(',') || 'none'}`)
const anyEven = anyWire.filter((r) => r.n % 2 === 0)
console.log(`after the click, film pictures (even frames) with ANY wire over him (1 of 17 places or more): ${anyEven.map((r) => r.n).join(',') || 'none'} (${anyEven.length}); solid over him (4 of 17 or more) on ${rows.filter((r) => r.n > click && r.n < cut && r.c.solid >= 4 / 17).map((r) => r.n).join(',') || 'none'}`)
const last = rows[cut - 1 - kick]
console.log(`last frame ${cut - 1}: eye ${last.v.eye.map((q: number) => q.toFixed(3)).join(', ')} at ${last.v.at.map((q: number) => q.toFixed(3)).join(', ')} fov ${last.v.fov.toFixed(2)}; he ${last.w.x.toFixed(2)}/${last.w.y.toFixed(2)} ${last.w.ball.toFixed(3)}`)
void K
