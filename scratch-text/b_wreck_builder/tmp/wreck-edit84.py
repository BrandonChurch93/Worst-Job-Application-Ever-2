import sys
root=sys.argv[1]
def edit(path, reps):
    p=root+'/'+path; s=open(p).read()
    for a,b in reps:
        assert s.count(a)==1, (path, s.count(a), a[:100]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/arena/wounds/plan.ts', [
("import { ARROW, FINISH, arrowHalts,","import { ARROW, BOXES, FINISH, arrowHalts,"),
("""  const plate = (cx: number, cy: number, a: number, long: number, wide: number, rise: number, n: number, late = 0, quick: number = TIPPED.quick): Wedge => {
    const tip = Math.asin(Math.min(0.9, rise / long)), run = long * Math.cos(tip)
    // (x, y: its low end, toward the feet; `out` points from its raised end to its low end)
    const x = cx - (Math.cos(a) * run) / 2, y = cy - (Math.sin(a) * run) / 2
    return { hole, x, y, out: a + Math.PI, long,""","""  const plate = (cx: number, cy: number, a: number, long: number, wide: number, rise: number, n: number, late = 0, quick: number = TIPPED.quick, flip = false): Wedge => {
    const tip = Math.asin(Math.min(0.9, rise / long)), run = long * Math.cos(tip)
    // (x, y: its low end, toward the feet; `out` points from its raised end to its low end)
    // (flip: a lip of the wall, the other way round. The wall comes from the feet and kicks up the end it reaches first; the piece's top then faces down the wall's way, to
    // the slam's low lens, and its low end lies on the side of the lens. The sheet critic on sheet 82t, 7:47 AM MT, December 2: "Each lip a piece of floor tipping: top face
    // in the floor's own colour, lit, 8 to 20 px high at film size, at most about 60 px long, a dark gap under it; the hot edge thin and in the gap, not a stroke along the top.")
    const sgn = flip ? -1 : 1
    const x = cx - (sgn * Math.cos(a) * run) / 2, y = cy - (sgn * Math.sin(a) * run) / 2
    if (flip) return { hole, x, y, out: a, long, wide, thick: 1, tip, turn: 0.16 * (h(n, 1, 405) - 0.5), shade: 0.9 + 0.08 * h(n, 2, 405), slab: slabOf(cx + PAGE.w / 2, PAGE.h / 2 - cy), cold: true, low: true, heave: true, sink: 0, quick, from: wallAt(Math.hypot(cx - (Math.cos(a) * run) / 2 - SLAM_AT.x, cy - (Math.sin(a) * run) / 2 - SLAM_AT.y)) + late, seed: 4050 + n }
    return { hole, x, y, out: a + Math.PI, long,"""),
("    const w = plate(cx, cy, a, long, wide, rise, 20 + j)\n","    const w = plate(cx, cy, a, long, wide, rise, 20 + j, 0, TIPPED.quick, true)\n"),
("""// The chips a lip throws forward as it breaks (the sheet critic on sheet 81s:""","""// The dark gap under a lip of the wall: the crack it broke off along, open at its low end, on the side of the slam's low lens; and, thin and inside that gap, the hot edge of
// the floor beneath (the sheet critic, 7:47 AM MT, December 2: "a dark gap under it; the hot edge thin and in the gap, not a stroke along the top"; "no hot edge of yours
// within 60 px of its box and none in the 10 px ring", the Submit button's box as a lens of the slam shows it, in film px at 960). LIP_GAP: the gap's width at its middle and
// the hot edge's, page px; off: how far before the low end it lies; cool: seconds the hot edge takes to go out; button: film px at 960 kept free of it round the button's box.
export const LIP_GAP = { wide: 1.3, hot: 0.4, off: 0.7, cool: 0.5, button: 60, high: 30 } as const
function filmPx(f: number, x: number, y: number, z: number): [number, number] | null {
  const l = filmLens(f)
  if (!l) return null
  const fw = [l.target[0]! - l.eye[0]!, l.target[1]! - l.eye[1]!, l.target[2]! - l.eye[2]!], fl = Math.hypot(fw[0]!, fw[1]!, fw[2]!) || 1
  fw[0]! /= fl; fw[1]! /= fl; fw[2]! /= fl
  let rt = [fw[1]! * l.up[2]! - fw[2]! * l.up[1]!, fw[2]! * l.up[0]! - fw[0]! * l.up[2]!, fw[0]! * l.up[1]! - fw[1]! * l.up[0]!]
  const rl = Math.hypot(rt[0]!, rt[1]!, rt[2]!) || 1
  rt = [rt[0]! / rl, rt[1]! / rl, rt[2]! / rl]
  const up = [rt[1]! * fw[2]! - rt[2]! * fw[1]!, rt[2]! * fw[0]! - rt[0]! * fw[2]!, rt[0]! * fw[1]! - rt[1]! * fw[0]!]
  const d = [x - l.eye[0]!, y - l.eye[1]!, z - l.eye[2]!], w = d[0]! * fw[0]! + d[1]! * fw[1]! + d[2]! * fw[2]!
  if (w <= 1) return null
  const t = Math.tan((l.fov * Math.PI) / 360)
  return [480 + ((d[0]! * rt[0]! + d[1]! * rt[1]! + d[2]! * rt[2]!) / w / t) * 270, 270 - ((d[0]! * up[0]! + d[1]! * up[1]! + d[2]! * up[2]!) / w / t) * 270]
}
// How far, in film px at 960, a place on the floor lies from the Submit button's box in the picture of film frame f; Infinity where there is no lens or the button is behind it.
export function offButtonSeen(f: number, x: number, y: number): number {
  const p = filmPx(f, x, y, 0)
  if (!p) return Infinity
  const B = BOXES.button
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const [bx, by] of [[B[0], B[1]], [B[2], B[1]], [B[2], B[3]], [B[0], B[3]]]) for (const z of [0, LIP_GAP.high]) {
    const q = filmPx(f, lx(bx!), ly(by!), z)
    if (!q) return Infinity
    x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1])
  }
  return Math.hypot(Math.max(x0 - p[0], 0, p[0] - x1), Math.max(y0 - p[1], 0, p[1] - y1))
}
export function lipGap(w: Wedge): Crack[] {
  const ux = Math.cos(w.out), uy = Math.sin(w.out), c = Math.cos(w.out + w.turn), s = Math.sin(w.out + w.turn), id = Math.round(w.x * 7 + w.y * 13)
  const born = Math.ceil(w.from ?? SLAM_AT.frame)
  const at = (k: number): { x: number; y: number } => ({ x: w.x + ux * LIP_GAP.off - s * w.wide * k, y: w.y + uy * LIP_GAP.off + c * w.wide * k })
  const gap: Crack = { pts: [-0.46, -0.24, 0, 0.22, 0.44].map((k, i) => ({ ...at(k + 0.04 * (h(id, i, 417) - 0.5)), w: LIP_GAP.wide * (i === 0 || i === 4 ? 0.35 : 0.75 + 0.25 * h(id, i, 418)) })), born, hot: 0, cool: 1, kept: 0, glow: 0, torn: true }
  let free = true
  for (let f = born; f <= born + Math.ceil(LIP_GAP.cool * fps) + 2 && free; f += 2) if (offButtonSeen(f, w.x, w.y) < LIP_GAP.button + w.wide) free = false
  if (!free) return [gap]
  return [gap, { pts: [-0.3, 0, 0.28].map((k, i) => ({ ...at(k), w: LIP_GAP.hot * (i === 1 ? 1 : 0.6) })), born, hot: 1, cool: LIP_GAP.cool, kept: 0, glow: 0 }]
}
// The chips a lip throws forward as it breaks (the sheet critic on sheet 81s:"""),
])
edit('src/arena/wounds/index.ts', [
("      if (w.back || w.heave) { raft.wedges.push(w); continue }","      if (w.back) for (const c of lipGap(w)) crack(raft, c)\n      if (w.back || w.heave) { raft.wedges.push(w); continue }"),
("slamTipped, waveAt,","slamTipped, lipGap, waveAt,"),
("      if (raft.wedges.some((w) => w.heave && w.back)) {","      // (the lit edge along the top of a lip: OFF. The sheet critic, 7:47 AM MT: \"the hot edge thin and in the gap, not a stroke along the top\"; the gap is plan.ts lipGap.)\n      if (HEAVE.edge && raft.wedges.some((w) => w.heave && w.back)) {"),
])
edit('src/arena/wounds/low.ts', [
("top: [1, 0.9], hot: [1, 0.42, 0.13] } as const","top: [1, 0.9], hot: [1, 0.42, 0.13], edge: false as boolean } as const"),
])
