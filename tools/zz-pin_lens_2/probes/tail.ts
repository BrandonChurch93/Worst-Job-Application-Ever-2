import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/index'
import { seen, sub, unit, dot, type V3, type View } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
import { kickToClick2, K } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/click'
import { TIER_Y, floorZ, table, FLIP, FLIP_REACH, COS25, SIN25, BALL } from '/home/user/workspace/wjae/src/table/layout'
const G2 = floorZ(2)
const click = take.frameOf('click1'), wire = take.frameOf('slingWire'), cut = take.frameOf('shot4.1')
const f = table.flippers.find((q) => q.id === 'street.flipper.right')!
const sl = table.slings.find((s) => s.id === 'street.sling.left')!
const R = FLIP.radius
// the raised flipper: its pivot's round end and its tip, on the floor and at its top (taken as one ball high)
const up: [number, number] = [f.pivot[0] - FLIP_REACH * COS25, f.pivot[1] - FLIP_REACH * SIN25]
const flipPts: V3[] = []
for (const z of [G2, G2 + 0.6]) { for (const a of [0, 90, 180, 270]) flipPts.push([f.pivot[0] + R * Math.cos(a * Math.PI / 180), f.pivot[1] + R * Math.sin(a * Math.PI / 180), z]); flipPts.push([up[0], up[1], z]) }
const slPts: V3[] = [sl.a, sl.b, sl.c].flatMap((c) => [[c[0], c[1], G2] as V3, [c[0], c[1], G2 + 50 / BALL] as V3])
const inF = (v: View, p: V3, m = 0): boolean => { const s = seen(v, p); return s.ahead && s.x > m && s.x < 1 - m && s.y > m && s.y < 1 - m }
const ballAt = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
export function run(set?: any) {
  if (set) { if (set.late != null) (K as any).late = set.late; const w = K.keys[K.keys.length - 1]!; if (set.fov != null) w.fov = set.fov; if (set.sx != null) w.spot[0] = set.sx; if (set.sy != null) w.spot[1] = set.sy; if (set.out != null) (K as any).out = set.out; if (set.cf != null) K.keys[K.keys.length - 2]!.fov = set.cf }
  const rows: any[] = []
  let prev: V3 | null = null
  for (let n = click; n < cut; n++) {
    const v = kickToClick2(take, n)
    const d = unit(sub(v.at, v.eye))
    const turn = prev ? Math.acos(Math.min(1, dot(d, prev))) * 180 / Math.PI : 0
    prev = d
    const w = seen(v, ballAt(n))
    const r = w.ball / 2
    const himWhole = w.ahead && w.x - r * 9 / 16 > 0 && w.x + r * 9 / 16 < 1 && w.y - r > 0 && w.y + r < 1
    rows.push({ n, fov: v.fov, turn, x: w.x, y: w.y, ball: w.ball, himWhole, flip: flipPts.every((p) => inF(v, p, 0.02)), sling: slPts.every((p) => inF(v, p, 0.02)) })
  }
  return rows
}
const show = (rows: any[]) => { for (const r of rows) console.log(`${r.n} fov ${r.fov.toFixed(1)} turn ${r.turn.toFixed(2)} he ${r.x.toFixed(2)}/${r.y.toFixed(2)} ${r.ball.toFixed(3)} ${r.himWhole ? 'whole' : 'CUT'} flipper ${r.flip ? 'whole' : 'no'} slingshot ${r.sling ? 'whole' : 'no'}`) }
if (process.argv[2] === 'scan') {
  const out: any[] = []
  for (const late of [1, 1.1, 1.2, 1.3, 1.4, 1.6]) for (const fov of [59, 60, 61, 62, 63]) for (const cf of [56]) for (const sx of [0.08, 0.09, 0.1, 0.11, 0.12, 0.14]) for (const sy of [0.3, 0.35, 0.4, 0.45, 0.5]) for (const o of [48, 50, 52, 54, 56]) {
    const rows = run({ late, fov, sx, sy, cf, out: o })
    const flipRun = (() => { let n = click; while (n < cut && rows[n - click].flip) n++; return n - 1 })()
    const sl = [0, 1, 2, 3].every((i) => rows[wire - click + i].sling)
    const least = Math.min(...rows.map((r) => r.ball)), most = Math.max(...rows.map((r) => r.turn)), him = rows.every((r) => r.himWhole)
    const edge = Math.min(...rows.map((r) => Math.min(r.x, 1 - r.x)))
    const top = Math.min(...rows.map((r) => r.y - r.ball / 2))
    const jerk = Math.max(...rows.slice(2).map((r, i) => Math.abs(r.turn - rows[i + 1].turn)))
    out.push({ late, fov, cf, sx, sy, out: o, flipRun, sl, least, most, him, edge, jerk, top })
  }
  const near = out.filter((o) => o.him && o.least >= 0.125 && o.sl && o.flipRun >= 626).sort((a, b) => a.most - b.most)
  console.log('flipper to 626 or later, him and slingshot held:', near.length); for (const o of near.slice(0, 6)) console.log(JSON.stringify(o, (k, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v)))
  const ok = out.filter((o) => o.him && o.least >= 0.125 && o.most <= 4 && o.sl)
  const ok2 = ok.filter((o) => o.flipRun >= 626 && o.top >= 0.06); console.log('all three:', ok2.length); ok2.sort((a, b) => b.least - a.least); for (const o of ok2.slice(0, 12)) console.log(JSON.stringify(o, (k, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v)));
  ok.sort((a, b) => b.flipRun - a.flipRun || b.least - a.least)
  console.log(ok.length, 'of', out.length, 'hold him, the slingshot and 4 degrees')
  for (const o of ok.slice(0, 25)) console.log(JSON.stringify(o, (k, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v)))
} else show(run(process.argv[2] ? JSON.parse(process.argv[2]) : undefined))
