import sys
root = sys.argv[1]
def sub(path, pairs):
    p = root + '/' + path; s = open(p).read()
    for a, b in pairs:
        if s.count(a) != 1: raise SystemExit('NOT ONCE (%d) in %s: %s' % (s.count(a), path, a[:90]))
        s = s.replace(a, b)
    open(p, 'w').write(s)

# ---------------- plan.ts ----------------
P = []
# Wedge: settle, whole
P.append(("back?: readonly [number, number, number]; heave?: boolean; quick?: number }",
          "back?: readonly [number, number, number]; heave?: boolean; quick?: number; settle?: readonly [number, number, number]; whole?: boolean }\n"
          "// (Wedge.settle: a piece the slam's wall heaves and leaves tilted: [held, down, kept]: it begins to sink `held` seconds after `from`, takes `down` seconds, and keeps the\n"
          "// share `kept` of its tip. Wedge.whole: drawn heaved whole, as a lip of the wall is: a dark broken face under its low end, low.ts HEAVE.under.)"))
# the net's lines: a zigzag on the near ground
P.append(("      return { x: SLAM_AT.x + Math.cos(a) * r - Math.sin(a) * o, y: SLAM_AT.y + Math.sin(a) * r + Math.cos(a) * o }\n    }\n    lines.push({ a, r0, r1, at, knots })",
          "      const bx = SLAM_AT.x + Math.cos(a) * r - Math.sin(a) * o, by = SLAM_AT.y + Math.sin(a) * r + Math.cos(a) * o\n"
          "      // (on the near ground of the slam's low lens the line is torn, not ruled: NEAR_CUT)\n"
          "      const z = nearZig(i, r, bx, by, NEAR_CUT.every, NEAR_CUT.off)\n"
          "      return { x: bx - Math.sin(a) * z, y: by + Math.cos(a) * z }\n    }\n    lines.push({ a, r0, r1, at, knots })"))
# NEAR_CUT + helpers before slamFan comment
P.append(("// The fan the net lies in, as seen from the feet: its two outer mains' angles and his landing's distance.\n",
"""// The near ground of the slam's low lens (the sheet critic on sheet 82u, 8:18 AM MT, December 2: "dark ruled strokes: a long X and one line across the foot, like marker
// pen, even in width"; asked: "The cracks are the gaps left between them: 2 to 8 px wide and changing along their length, dark inside, a lit lip on the far side; no straight
// stroke longer than 80 px"). NEAR_CUT: from: within this many page px of that lens's eye a crack of the net is torn so; ramp: the px over which that sets in; every, off:
// a main turns every `every` px along its way by up to `off` px to a side; linkEvery, linkOff: the same for a cross crack, toward and from the feet; px: the least and most
// width in px of the film at 960 that a crack shows there; thin: how far that width falls and rises along it; thinEvery: every how many of its places; high: how high that
// eye stands over the floor (MEASURED on the slam tree: 44 px), by which a cross crack is seen foreshortened.
export const NEAR_CUT = { from: 260, ramp: 70, every: 9, off: 3.2, linkEvery: 8, linkOff: 5, px: [2, 8], thin: [0.35, 1], thinEvery: 4, high: 44 } as const
// How far a place on the floor lies from the eye of the slam's low lens, where that lens shows it 12 frames after the blow; null where it does not.
let nearLens: { eye: readonly number[] } | null | undefined
export function nearSeen(x: number, y: number): number | null {
  if (nearLens === undefined) { const l = filmLens(SLAM_AT.frame + 12); nearLens = l && l.eye[2]! <= WAY.lens ? { eye: l.eye } : null }
  if (!nearLens) return null
  const q = filmPx(SLAM_AT.frame + 12, x, y, 0)
  if (!q || q[0] < -60 || q[0] > 1020 || q[1] < 0 || q[1] > 600) return null
  return Math.hypot(x - nearLens.eye[0]!, y - nearLens.eye[1]!)
}
function nearZig(i: number, s: number, x: number, y: number, every: number, off: number): number {
  const d = nearSeen(x, y)
  if (d === null || d >= NEAR_CUT.from) return 0
  const k = s / every, j = Math.floor(k), t = k - j
  return ((h(i, j, 421) - 0.5) * (1 - t) + (h(i, j + 1, 421) - 0.5) * t) * 2 * off * Math.min(1, (NEAR_CUT.from - d) / NEAR_CUT.ramp)
}
// The fan the net lies in, as seen from the feet: its two outer mains' angles and his landing's distance.
"""))
# close(): the near widths
P.append(("    if (pts.length < 3) return\n    const w = pts.map((p) => p.w)\n    if (pts.length >= 6 && Math.max(...w) / Math.min(...w) <= 1.7)",
"""    if (pts.length < 3) return
    // (on the near ground of the slam's low lens: 2 to 8 px of the film wide, falling and rising along its length: NEAR_CUT)
    const id = out.length
    pts.forEach((p, n) => {
      const d = nearSeen(p.x, p.y)
      if (d === null || d >= NEAR_CUT.from) return
      const k = n / NEAR_CUT.thinEvery, j = Math.floor(k), t = k - j
      const m = NEAR_CUT.thin[0] + (NEAR_CUT.thin[1] - NEAR_CUT.thin[0]) * (h(id, j, 422) * (1 - t) + h(id, j + 1, 422) * t)
      // (a main runs toward the lens and shows its width in full; a cross crack lies across and shows it foreshortened by the eye's height over its distance)
      const one = main ? d / SEEN.px : (d * d) / (NEAR_CUT.high * SEEN.px)
      p.w = Math.max(0.25, Math.min(main ? NET.most : N.hairMost, Math.max(NEAR_CUT.px[0] * one, Math.min(p.w, NEAR_CUT.px[1] * one) * m)))
    })
    const w = pts.map((p) => p.w)
    if (pts.length >= 6 && Math.max(...w) / Math.min(...w) <= 1.7)"""))
# links: zigzag
P.append(("        pts.push({ x: from.x + (to.x - from.x) * u, y: from.y + (to.y - from.y) * u, w: cap((0.9 + 0.8 * h(i, 60 + j, 404)) * (0.6 + 0.8 * h(i * 7 + j + 1, 70 + k, 404))) })",
"""        const bx = from.x + (to.x - from.x) * u, by = from.y + (to.y - from.y) * u
        // (torn on the near ground of the slam's low lens, toward and from the feet, its two ends where they were: NEAR_CUT)
        const z = nearZig(40 + i * 5 + j, t * long, bx, by, NEAR_CUT.linkEvery, NEAR_CUT.linkOff) * Math.min(1, 4 * t, 4 * (1 - t))
        pts.push({ x: bx + Math.cos(p.a) * z, y: by + Math.sin(p.a) * z, w: cap((0.9 + 0.8 * h(i, 60 + j, 404)) * (0.6 + 0.8 * h(i * 7 + j + 1, 70 + k, 404))) })"""))
# TIPPED.under: four unlike pieces
old_under = "under: { long: 86, wide: 84, row: 0.44, quick: 0.02, parts: [[0.22, 0.4, 5.48, 0, 0], [0.17, 0.3, 4.2, 0.5, 0], [0.24, 0.44, 5.2, 0.2, 0], [0.19, 0.34, 3.6, 0.5, 0], [0.18, 0.44, 4.8, 0.3, 0], [0.27, 0.42, 3.4, 0.4, 1], [0.23, 0.36, 2.6, 1, 1], [0.26, 0.46, 3.8, 0.7, 1], [0.24, 0.4, 3, 1.3, 1]] }"
new_under = "under: { long: 86, wide: 84, quick: 0.02, gap: 1.8, crack: [1.2, 2.2], parts: [[-22.5, -19, 41, 46, 2.83, 5.2, 0, 0.14], [-18.5, 24, 49, 36, 1.87, 4.4, 0.3, -0.2], [21.5, -24, 43, 36, -1.17, 5.48, 0.6, 0.16], [25.5, 19, 35, 46, 0.35, 3.8, 1, -0.12]] }"
P.append((old_under, new_under))
P.append(("// under: the slab he lay on, broken in two rows of pieces: its length along the wall's way and its width, page px (it was 66 by 60, as wide as he: he hid it); parts: each\n",
"""// (The sheet critic on sheet 82u, 8:18 AM MT, December 2: "The slab under him: a stack of low grey steps, like contour lines"; asked: "three or four unlike pieces tipped
// different ways, 20 to 30 px past his outline, dark gaps of 3 to 6 px between". It was nine pieces in two rows, all tipped one way: parts [[0.22, 0.4, 5.48, 0, 0],
// [0.17, 0.3, 4.2, 0.5, 0], [0.24, 0.44, 5.2, 0.2, 0], [0.19, 0.34, 3.6, 0.5, 0], [0.18, 0.44, 4.8, 0.3, 0], [0.27, 0.42, 3.4, 0.4, 1], [0.23, 0.36, 2.6, 1, 1],
// [0.26, 0.46, 3.8, 0.7, 1], [0.24, 0.4, 3, 1.3, 1]], row 0.44.) Now four: parts: each piece's middle along the wall's way and across it from where he lay, its size along
// and across, the way its raised end points as a turn from the wall's way (rad), its rise in page px (never over WAY.low less under6), how many frames after the wall it
// breaks, and its turn; gap: page px kept between two; crack: the least and most width of the dry cracks between them (slabGaps).
// under (as it was written for the rows): the slab he lay on, its length along the wall's way and its width, page px (it was 66 by 60, as wide as he: he hid it); parts: each
"""))
P.append(("""    const side = [-U.wide / 2, -U.wide / 2]
    U.parts.forEach(([share, long, rise, late, row], n) => {
      const wide = U.wide * share, off = side[row]! + wide / 2, l = U.long * long
      side[row]! += wide
      // (each piece's broken end on the slab's own broken edge, or a row behind it)
      const lead = U.long / 2 - row * U.row * U.long - l / 2
      const cx = lay.x + Math.cos(a) * lead - Math.sin(a) * off, cy = lay.y + Math.sin(a) * lead + Math.cos(a) * off
      out.push(plate(cx, cy, a, l, wide - 1.5, Math.min(most, rise), n, late, U.quick))
    })
""",
"""    U.parts.forEach(([s, t, along, across, dir, rise, late, turn], n) => {
      const cx = lay.x + Math.cos(a) * s - Math.sin(a) * t, cy = lay.y + Math.sin(a) * s + Math.cos(a) * t
      // (a piece whose raised end points across the wall's way is long across it)
      const side = Math.abs(Math.sin(dir)) > 0.7, long = (side ? across : along) - U.gap, wide = (side ? along : across) - U.gap
      out.push({ ...plate(cx, cy, a + dir, long, wide, Math.min(most, rise), n, late, U.quick), turn })
    })
"""))
# slabGaps + slamHeaved after slamTipped: insert before the lipGap comment block
P.append(("// The dark gap under a lip of the wall: the crack it broke off along, open at its low end, on the side of the slam's low lens; and, thin and inside that gap, the hot edge of\n",
"""// The dry cracks between the pieces of the slab he lay on: one across the wall's way and one along it, each with a step where they meet, torn, open from the frame the wall
// is at him (the sheet critic on sheet 82u: "dark gaps of 3 to 6 px between"; through the slam's low lens a page px there shows as about 2.7 px of the film).
export function slabGaps(): Crack[] {
  const lay = slamLay(), k = skid(), U = TIPPED.under
  if (!lay || !k || Math.hypot(lay.x - k.x1, lay.y - k.y1) < BARE.r + Math.max(U.long, U.wide) / 2) return []
  const a = Math.atan2(lay.y - SLAM_AT.y, lay.x - SLAM_AT.x), born = Math.ceil(wallAt(Math.hypot(lay.x - SLAM_AT.x, lay.y - SLAM_AT.y)))
  const at = (s: number, t: number): { x: number; y: number } => ({ x: lay.x + Math.cos(a) * s - Math.sin(a) * t, y: lay.y + Math.sin(a) * s + Math.cos(a) * t })
  const line = (id: number, ends: readonly (readonly [number, number])[]): Crack => {
    const pts: Crack['pts'] = []
    for (let i = 0; i + 1 < ends.length; i++) {
      const [s0, t0] = ends[i]!, [s1, t1] = ends[i + 1]!, n = Math.max(2, Math.round(Math.hypot(s1 - s0, t1 - t0) / 6))
      for (let j = i ? 1 : 0; j <= n; j++) {
        const u = j / n, end = (i === 0 && j === 0) || (i + 2 === ends.length && j === n)
        pts.push({ ...at(s0 + (s1 - s0) * u + 1.4 * (h(id, i * 20 + j, 423) - 0.5), t0 + (t1 - t0) * u + 1.4 * (h(id, i * 20 + j, 424) - 0.5)), w: end ? 0.5 : span(U.crack, h(id, i * 20 + j, 425)) })
      }
    }
    return { pts, born, hot: 0, cool: 1, kept: 0, glow: 0, torn: true }
  }
  return [line(1, [[-1, -U.wide / 2], [-1, -5], [7, 5], [7, U.wide / 2]]), line(2, [[-U.long / 2, 5], [0, 4], [6, -4], [U.long / 2, -5]])]
}
// The pieces of floor the wall heaves on the near ground of the slam's low lens (the sheet critic on sheet 82u, 8:18 AM MT, December 2: "The near ground, more than half the
// picture, is an empty flat grey field"; asked: "where the wall passes, three to five pieces of floor heave up within one frame, 15 to 30 px high in this lens, none over 60 px
// long, a lit top face and a dark gap under; they sink back tilted. The cracks are the gaps left between them"). Each lies on the far bank of a crack of the net, as the eye of
// that lens sees it: some with the raised end at the crack (its dark broken face and lit lip toward the lens), the others with the low end at it (the lit top toward the lens,
// a dark face under: Wedge.whole). The camera's bound holds: none rises over WAY.low less under6 page px, for all that ground is the lens's way; none on his bare floor,
// none on a line from a lens to him, none by the arrow.
// NEAR_HEAVE: count; eye: the least and most page px from that eye; highPx, widePx: its rise and width in px of the film at 960; steep: its length as a multiple of its rise;
// off: page px from the crack; apart: px of the film between two; whole: the share with the low end at the crack; quick: seconds to come up; settle: held, down, and the least
// and most share of the tip it keeps.
export const NEAR_HEAVE = { count: 5, eye: [100, 240], highPx: [17, 28], widePx: [34, 56], steep: 2.2, off: 0.8, apart: 120, whole: 0.6, quick: 1 / 60, settle: [0.04, 0.16, 0.34, 0.55] } as const
export function slamHeaved(hole: number): Wedge[] {
  const lens = filmLens(SLAM_AT.frame + 12)
  if (!lens || lens.eye[2]! > WAY.lens || !slamLay()) return []
  const N = NEAR_HEAVE, most = WAY.low - TIPPED.under6, f = SLAM_AT.frame + 12, stays = slamTipped(hole).filter((w) => !w.back)
  const cands: { x: number; y: number; d: number; q: [number, number]; k: number }[] = []
  slamNet().forEach((c, i) => c.pts.forEach((p, j) => {
    if (j === 0 || j === c.pts.length - 1) return
    const d = nearSeen(p.x, p.y), q = filmPx(f, p.x, p.y, 0)
    if (d === null || !q || d < N.eye[0] || d > N.eye[1] || q[0] < 40 || q[0] > 920 || q[1] > 520) return
    cands.push({ x: p.x, y: p.y, d, q, k: h(i, j, 426) })
  }))
  cands.sort((a, b) => a.k - b.k)
  const out: Wedge[] = [], seen: [number, number][] = []
  for (const c of cands) {
    if (out.length >= N.count) break
    const n = out.length, id = Math.round(c.k * 9973)
    const ux = (c.x - lens.eye[0]!) / c.d, uy = (c.y - lens.eye[1]!) / c.d
    const rise = Math.min(most, (span(N.highPx, h(id, 1, 427)) * c.d) / SEEN.px), wide = (span(N.widePx, h(id, 2, 427)) * c.d) / SEEN.px, long = rise * N.steep
    const tip = Math.asin(Math.min(0.9, rise / long)), run = long * Math.cos(tip), half = Math.max(long, wide) / 2
    const cx = c.x + ux * (run / 2 + N.off), cy = c.y + uy * (run / 2 + N.off), px = cx + PAGE.w / 2, py = PAGE.h / 2 - cy
    if (seen.some((q) => Math.hypot(q[0] - c.q[0], q[1] - c.q[1]) < N.apart)) continue
    if (!inPage(cx, cy, half + 8) || inBare(cx, cy, half) || onSight(cx, cy, half) || onLay(cx, cy, half + 6) || overBar(px, py, 40)) continue
    if (stays.some((o) => Math.hypot(o.x - cx, o.y - cy) < half + Math.max(o.long, o.wide) + 6)) continue
    const whole = h(id, 3, 427) < N.whole, toEye = Math.atan2(-uy, -ux)
    // (whole: its low end at the crack, on the lens's side; else its raised end there)
    const x = whole ? cx + (Math.cos(toEye) * run) / 2 : cx - (Math.cos(toEye) * run) / 2, y = whole ? cy + (Math.sin(toEye) * run) / 2 : cy - (Math.sin(toEye) * run) / 2
    const from = wallAt(Math.hypot(c.x - SLAM_AT.x, c.y - SLAM_AT.y))
    if (nearArrow(px, py, Math.floor(from), half + 6, CUE.TURN)) continue
    seen.push(c.q)
    out.push({ hole, x, y, out: whole ? toEye : toEye + Math.PI, long, wide, thick: 1, tip, turn: 0.3 * (h(id, 4, 427) - 0.5), shade: 0.9 + 0.08 * h(id, 5, 427), slab: slabOf(px, py), cold: true, low: true, heave: true, sink: 0, quick: N.quick, from, seed: 4270 + n, settle: [N.settle[0], N.settle[1], span([N.settle[2], N.settle[3]], h(id, 6, 427))], ...(whole ? { whole: true } : {}) })
  }
  return out
}
// The dark gap under a lip of the wall: the crack it broke off along, open at its low end, on the side of the slam's low lens; and, thin and inside that gap, the hot edge of
"""))
sub('src/arena/wounds/plan.ts', P)

# ---------------- index.ts ----------------
I = []
I.append(("slamTipped, lipGap,", "slamTipped, slamHeaved, slabGaps, lipGap,"))
I.append(("""    for (const w of slamTipped(foot)) {
      const raft = rafts[w.slab]!
""", """    // (the dry cracks between the pieces of the slab he lay on; and the pieces the wall heaves on the near ground of the slam's low lens, which sink back tilted)
    for (const c of slabGaps()) crack(rafts[slabOf(c.pts[0]!.x + PAGE.w / 2, PAGE.h / 2 - c.pts[0]!.y)]!, c)
    for (const w of slamHeaved(foot)) rafts[w.slab]!.wedges.push(w)
    for (const w of slamTipped(foot)) {
      const raft = rafts[w.slab]!
"""))
I.append(("      if (fan) for (let r = WAVE_DUST.from, row = 0;", "      if (fan && WAVE_DUST.on) for (let r = WAVE_DUST.from, row = 0;"))
I.append(("      if (raft.wedges.some((w) => w.heave && w.back)) {", "      if (raft.wedges.some((w) => w.heave && (w.back || w.whole))) {"))
I.append(("          const into = w.heave && w.back && raft.lips ? raft.lips :", "          const into = w.heave && (w.back || w.whole) && raft.lips ? raft.lips :"))
I.append((": w.tip * Math.min(1, age / (w.quick ?? WOUND.wedge.rise)) ** 0.6 * stands\n",
          ": w.tip * Math.min(1, age / (w.quick ?? WOUND.wedge.rise)) ** 0.6 * stands * (w.settle ? 1 - (1 - w.settle[2]) * Math.min(1, Math.max(0, (age - w.settle[0]) / w.settle[1])) ** 2 : 1)\n"))
sub('src/arena/wounds/index.ts', I)

# ---------------- stuff.ts ----------------
S = []
S.append(("export const WAVE_DUST = { life: 0.05,", "// (on: false. The sheet critic on sheet 82u, 8:18 AM MT, December 2: \"The dust: not a streak. A soft dark smear ... which reads as blur\"; \"seen or out ... If it cannot be\n// that, take it out and say so.\" A puff has a soft edge and cannot show a ragged top 6 to 10 px high: the wall's dust is out, behind this switch; nothing is deleted.)\nexport const WAVE_DUST = { on: false, life: 0.05,"))
sub('src/arena/wounds/stuff.ts', S)
print('OK', root)
