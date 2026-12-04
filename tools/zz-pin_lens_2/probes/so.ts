// so.ts: reckons the way past the sign (K.sign of the lens file) frame by frame and tries small shifts of its places, keeping what scores better.
// Score: places on him and on the steel ball crossed by the Street's things (./cover.ts), the lens's turn and travel, his size and place in the
// picture, the sign whole and near its face on its stand, the slingshot's plate, the steel ball and the flipper in the picture on their blows.
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import { take, viewAt } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { K } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click'
import { between, cover, flipperLine } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { seen, sub, unit, dot, len, type V3, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { table } from '/home/user/workspace/green/src/table/layout'
import { SIGN, steelAt } from '/tmp/sglib.ts'
const o = JSON.parse(process.argv[2] ?? '{}')
const f = (name: string) => take.frameOf(name as never)
const bank = f('bank.1'), sign = f('signHit'), out = f('steelOut'), back = f('kickBack'), bat = f('steelHit'), on = f('flipperOn'), tk = f('click2'), end = f('shot4.5')
const sling = table.slings.find((s) => s.id === 'street.sling.right')!
const fl = flipperLine('street.flipper.right')
const signPts: V3[] = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([i, j]) => [SIGN.mid[0] + i! * SIGN.hw, SIGN.mid[1], SIGN.mid[2] + j! * SIGN.hh])
const inside = (q: { x: number; y: number; ahead: boolean }, mx: number, my: number): number => (q.ahead ? Math.max(0, mx - q.x, q.x - (1 - mx), my - q.y, q.y - (1 - my)) : 1)
type Row = { n: number; cost: number; note: string; line: string }
const reckon = (verbose: boolean): { cost: number; rows: Row[] } => {
  let pv: View | null = null, total = 0, run = 0, pw = 0
  const blows = [sign, back, bat, on, tk]
  const rows: Row[] = []
  for (let n = bank + 1; n < (o.upto ? f(o.upto) + (o.plus ?? 0) : end); n++) {
    const v = viewAt(take, n)!, b = take.ballAt(n), he: V3 = [b.x, b.y, b.z + 0.5], s = seen(v, he)
    let c = 0
    const notes: string[] = []
    const add = (x: number, why: string) => { if (x > 0) { c += x; notes.push(`${why} ${x.toFixed(1)}`) } }
    const ch = cover(v.eye, he)
    add((ch.solid * 17 * 30 + ch.wire * 17 * (n % 2 === 0 ? 4 : 2.5)) * (o.wire ?? 1), 'he covered')
    run = ch.solid + ch.wire > 0 ? run + 1 : 0
    add(run > 2 ? 12 : 0, 'covered run')
    const st = steelAt(n)
    let stl = ''
    if (st) {
      const q = seen(v, st)
      if (n <= bat + 3) {
        const cs = cover(v.eye, st)
        add((cs.solid * 17 * 6 + cs.wire * 17 * 2) * (n % 2 === 0 ? 1 : 0.5), 'steel covered')
        add(inside(q, 0.5 * q.ball * 9 / 16 + 0.01, 0.5 * q.ball + 0.01) * 300, 'steel out of picture')
        add(Math.max(0, q.ball / s.ball - 1.05) * 40, 'steel larger')
        stl = ` steel ${q.x.toFixed(2)},${q.y.toFixed(2)} ${q.ball.toFixed(2)} cov ${Math.round(cs.solid * 17)}/${Math.round(cs.wire * 17)}`
      }
    }
    add(Math.max(0, 0.215 - s.ball) * 3000, 'small')
    add(Math.max(0, s.ball - 0.40) * 300, 'large')
    add(inside(s, 0.14, 0.2) * 400, 'he near the edge')
    let turn = 0, went = 0
    if (pv) {
      turn = (Math.acos(Math.min(1, dot(unit(sub(v.at, v.eye)), unit(sub(pv.at, pv.eye))))) * 180) / Math.PI
      went = len(sub(v.eye, pv.eye))
      add(Math.max(0, turn - 3.3) ** 2 * 60 + Math.max(0, turn - 2.6) * 3, 'turn')
      add(Math.max(0, went - 0.42) * 200 + Math.max(0, 0.1 - went) * 300, 'travel')
      if (pw > 0) add(Math.max(0, Math.abs(went - pw) - 0.05) * 150 + (blows.includes(n) || blows.includes(n - 1) ? Math.max(0, pw - went - 0.015) * 600 : 0), 'brakes')
      pw = went
      const pb = take.ballAt(n - 1), ph: V3 = [pb.x, pb.y, pb.z + 0.5]
      add(Math.max(0, len(sub(ph, pv.eye)) - len(sub(he, v.eye)) - len(sub(he, ph)) - 0.02) * 300, 'closes')
      add(Math.abs(v.fov - pv.fov) > 1.2 ? (Math.abs(v.fov - pv.fov) - 1.2) * 50 : 0, 'glass')
    }
    let sg = ''
    if (!o.nosign && n >= sign && n <= sign + (o.stand ?? 2)) {
      const cs = signPts.map((p) => seen(v, p))
      add(cs.reduce((a, q) => a + inside(q, 0.03, 0.04), 0) * 600, 'sign cut')
      const to = unit(sub(SIGN.mid, v.eye)), off = (Math.acos(Math.min(1, Math.abs(to[1]))) * 180) / Math.PI
      add(Math.max(0, off - 18) * 2, 'sign off face')
      add(signPts.filter((p) => between(v.eye, [p[0], p[1] + 0.05, p[2]], 0.08).some((t) => !t.id.startsWith('street.firehouse'))).length * 30, 'sign barred')
      const w = Math.hypot(cs[1]!.x - cs[0]!.x, ((cs[1]!.y - cs[0]!.y) * 9) / 16)
      sg = ` sign ${((cs[0]!.x + cs[2]!.x) / 2).toFixed(2)},${((cs[0]!.y + cs[2]!.y) / 2).toFixed(2)} wide ${w.toFixed(2)} off ${off.toFixed(0)}`
    }
    if (n >= out && n <= out + 5) { const m = seen(v, [5.05, 42.05, -2.5]); add(inside(m, 0.05, 0.06) * 300, 'mouth out'); const cm = cover(v.eye, [5.05, 42.05, -2.5]); add((cm.solid + cm.wire) * 17 * 2, 'mouth covered') }
    if (n >= back - 1 && n <= back + 2) for (const p of [sling.a, sling.b, sling.c]) add(inside(seen(v, [p[0], p[1], b.z + 0.4]), 0.03, 0.04) * 300, 'plate cut')
    if (n >= on && n < end) {
      const p = seen(v, [fl.pivot[0], fl.pivot[1], b.z + 0.3]), t = seen(v, [fl.tip[0], fl.tip[1], b.z + 0.3])
      add((inside(p, 0.16, 0.06) + inside(t, 0.05, 0.06)) * 400, 'flipper cut')
    }
    total += c
    if (verbose) rows.push({ n, cost: c, note: notes.join('; '), line: `${n} he ${s.x.toFixed(2)},${s.y.toFixed(2)} ${s.ball.toFixed(3)} cov ${Math.round(ch.solid * 17)}/${Math.round(ch.wire * 17)} turn ${turn.toFixed(2)} went ${went.toFixed(2)} glass ${v.fov.toFixed(1)} eye ${[v.eye[0], v.eye[1] - 37.75, v.eye[2] + 3].map((x) => x.toFixed(2)).join(',')}${sg}${stl}` })
    pv = v
  }
  return { cost: total, rows }
}
const S = K.sign as unknown as { way: { eye: V3 }[]; keys: { fov: number; spot: [number, number] }[] }
if (o.load && existsSync(o.load)) { const L = JSON.parse(readFileSync(o.load, 'utf8')); L.way.forEach((e: V3, i: number) => (S.way[i]!.eye = e)); L.keys.forEach((k: number[], i: number) => { S.keys[i]!.fov = k[0]!; S.keys[i]!.spot = [k[1]!, k[2]!] }) }
let best = reckon(false).cost
console.log('start', best.toFixed(1))
let seed = o.seed ?? 7
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 }
const t0 = Date.now()
for (let it = 0; it < (o.tries ?? 0) && Date.now() - t0 < (o.seconds ?? 200) * 1000; it++) {
  const big = rnd() < 0.3 ? 2 : 1
  if (rnd() < 0.72) {
    const i = Math.floor(rnd() * S.way.length), k = Math.floor(rnd() * 3), old = S.way[i]!.eye[k]!
    let x = old + (rnd() - 0.5) * (k === 2 ? 0.5 : 0.8) * big
    if (k === 1) x = Math.min(12.65, x)
    if (k === 2) x = Math.max(0.9, Math.min(o.top ?? 5.5, x))
    S.way[i]!.eye = S.way[i]!.eye.map((q, j) => (j === k ? x : q)) as V3
    const c = reckon(false).cost
    if (c < best) best = c
    else S.way[i]!.eye = S.way[i]!.eye.map((q, j) => (j === k ? old : q)) as V3
  } else {
    const i = Math.floor(rnd() * S.keys.length), k = Math.floor(rnd() * 3), key = S.keys[i]!
    const old: [number, number, number] = [key.fov, key.spot[0], key.spot[1]]
    const nw = [...old] as [number, number, number]
    nw[k] = k === 0 ? Math.max(28, Math.min(46, old[0] + (rnd() - 0.5) * 4 * big)) : Math.max(0.2, Math.min(0.8, old[k]! + (rnd() - 0.5) * 0.1 * big))
    key.fov = nw[0]; key.spot = [nw[1], nw[2]]
    const c = reckon(false).cost
    if (c < best) best = c
    else { key.fov = old[0]; key.spot = [old[1], old[2]] }
  }
  if (it % 25 === 24) console.log('try', it + 1, 'best', best.toFixed(1), 'seconds', ((Date.now() - t0) / 1000).toFixed(0))
}
const r = reckon(true)
console.log('cost', r.cost.toFixed(1))
for (const q of r.rows) console.log(q.line, q.cost > 0 ? `| ${q.cost.toFixed(1)}: ${q.note}` : '')
const res = { way: S.way.map((w) => w.eye.map((x) => Math.round(x * 1000) / 1000)), keys: S.keys.map((k) => [k.fov, k.spot[0], k.spot[1]].map((x) => Math.round(x * 1000) / 1000)), cost: r.cost }
if (o.save) writeFileSync(o.save, JSON.stringify(res))
console.log(JSON.stringify(res))
throw new Error('DONE')
