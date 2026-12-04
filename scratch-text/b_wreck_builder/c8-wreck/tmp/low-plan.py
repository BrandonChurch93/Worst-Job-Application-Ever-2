p='src/arena/wounds/plan.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (a[:70], s.count(a))
    s=s.replace(a,b)
# constants
rep("near: { chips: 26, far: [68, 260], size: [6, 19], hair: 7, hairFrom: [70, 110], hairLong: [110, 280], hairWide: 3.2 }, front: { plates: 5, tries: 160, far: [100, 175], long: [42, 64], wide: [60, 98], thick: [12, 17], tip: [0.16, 0.36], apart: 82, fan: 3.1416 } }",
    "near: { chips: 26, far: [116, 270], size: [6, 19], hop: [5, 16], air: [0.1, 0.2], hair: 7, hairFrom: [114, 150], hairLong: [90, 230], hairWide: 2.6, hairStep: 5, hairThin: 0.7 }, front: { plates: 5, tries: 260, far: [118, 196], long: [38, 58], wide: [50, 84], thick: [2.6, 4], rise: [1.8, 3.6], apart: 82, fan: 3.1416 } }")
# types
rep("slab: number; cold?: boolean; from?: number;", "slab: number; cold?: boolean; low?: boolean; from?: number;")
rep("glow: number; lip?: boolean; fork?: boolean }", "glow: number; lip?: boolean; fork?: boolean; torn?: boolean; dim?: number }")
rep("lava?: boolean; face?:", "lava?: boolean; floor?: boolean; face?:")
# hair cracks
old = s[s.index("  // Fine dry cracks in the ground round the arrow, with no lava in them: the floor there is broken too.\n"):s.index("  return out.map(beside)\n}\n\n// Plates of floor the slam lifts along its widest cracks")]
new = """  // Fine dry cracks in the ground beyond the arrow's bare floor, with no lava in them: the floor there is broken too.
  // (The sheet critic on sheets 72 and 73, December 2: single black strokes of one width, curved, read as drawn, as marker strokes; under the close lens of 8516 as flat black bars.
  // \"Unlike widths, a break and a chip on each, no even curve\"; \"no even bar longer than 60 px at 1920\".) Each is torn: straight pieces of unlike length that meet at kinks, its
  // width other at every few px, a break where it stops and goes on a little to the side, and a chip broken out of its lip at one kink. None on the bare floor where he lands and lies.
  const at = slamHalt()
  if (at) {
    const N = S.near
    for (let k = 0; k < N.hair; k++) {
      const a = 6.283 * (k + 0.7 * h(k, 1, 373)) / N.hair, d = span(N.hairFrom, h(k, 2, 373))
      torn(out, 980 + k, at.x + Math.cos(a) * d, at.y + Math.sin(a) * d, a + 1.7 * (h(k, 3, 373) - 0.5), span(N.hairLong, h(k, 4, 373)), N.hairWide, { born: SLAM_AT.frame + 3, hot: 0, cool: 1, kept: 0, glow: 0, torn: true })
    }
  }
"""
rep(old, new)
rep("// A ring as broken arcs, each thin at both its ends.\n", """// A torn dry crack: straight pieces of unlike length meeting at kinks, its width other at every step, a break on its way, a chip out of its lip. It stops at the bare floor.
function torn(out: Crack[], seed: number, x: number, y: number, a: number, reach: number, wide: number, life: Omit<Crack, 'pts'>): void {
  const N = WOUND.slam.near, step = N.hairStep
  let pts: Crack['pts'] = []
  const close = (): void => { if (pts.length > 2) out.push({ ...life, pts }); pts = [] }
  const gap = 0.3 + 0.4 * h(seed, 1, 345), chip = 0.15 + 0.6 * h(seed, 2, 345)
  let piece = 0, left = 0, k = 1, broke = false, chipped = false
  for (let d = 0; d < reach; d += step) {
    if (left <= 0) {
      // a new straight piece: a kink of a quarter to three quarters of a right angle, to one side or the other, and a width of its own
      if (piece > 0) a += (h(seed, 10 + piece, 346) < 0.5 ? -1 : 1) * (0.35 + 0.8 * h(seed, 20 + piece, 346))
      left = reach * (0.1 + 0.26 * h(seed, 30 + piece, 346))
      k = 0.35 + 1.1 * h(seed, 40 + piece, 346)
      // the chip: a short wide notch out of the lip at this kink
      if (!chipped && piece > 0 && d >= chip * reach) {
        chipped = true
        const b = a + (h(seed, 3, 345) < 0.5 ? -1 : 1) * (1.1 + 0.5 * h(seed, 4, 345)), long = 5 + 5 * h(seed, 5, 345)
        out.push({ ...life, pts: [{ x, y, w: wide * 1.5 }, { x: x + Math.cos(b) * long * 0.5, y: y + Math.sin(b) * long * 0.5, w: wide * 1.1 }, { x: x + Math.cos(b) * long, y: y + Math.sin(b) * long, w: 0.3 }] })
      }
      piece++
    }
    // the break: it stops, and goes on a few px on and to the side
    if (!broke && d >= gap * reach) {
      broke = true
      close()
      const side = (h(seed, 6, 345) < 0.5 ? -1 : 1) * (3 + 3 * h(seed, 7, 345)), on = 6 + 6 * h(seed, 8, 345)
      x += Math.cos(a) * on - Math.sin(a) * side
      y += Math.sin(a) * on + Math.cos(a) * side
    }
    if (!inPage(x, y, 6) || inBare(x, y, 0)) break
    const end = Math.min(1, (reach - d) / (0.3 * reach)), start = pts.length === 0 ? 0.25 : 1
    pts.push({ x, y, w: Math.max(0.25, wide * k * start * end ** 0.8 * (0.55 + 0.9 * h(seed, 100 + Math.round(d / step), 347))) })
    x += Math.cos(a) * step
    y += Math.sin(a) * step
    left -= step
  }
  close()
}
// A ring as broken arcs, each thin at both its ends.
""")
# sights
old = s[s.index("export const LIE = { every: 3, side: 20, edge: 0.12 } as const"):s.index("// Larger plates of floor the slam breaks loose on the lens's side of the arrow")]
new = """// (The sheet critic on sheet 72, 12:04 AM MT, December 2: where the plates were the floor stays broken but low; \"nothing higher than his own thickness; nothing nearer the lens
// than he on the line to him\". The Builder, 11:51 PM MT, on the two dark blocks that hang before the slam's lens on 8241 to 8251, MEASURED to be two of these plates in their
// hop: keep them down or out of the lens's way until he has landed.) So every front plate is low, and none lies on the line from a lens to him: from the frame the feet land to
// CUE.TURN, in whichever lens the film has there.
export const LIE = { every: 3, line: 16, high: 3 } as const
interface LieSight { f: number; e: readonly number[]; a: readonly number[] }
let lieSights: LieSight[] | null = null
export function lyingSights(): readonly LieSight[] {
  if (lieSights) return lieSights
  lieSights = []
  for (let f = SLAM_AT.frame; f <= CUE.TURN; f += LIE.every) {
    const l = filmLens(f), a = arrowAt(f)
    if (!l || !a) continue
    lieSights.push({ f, e: l.eye, a: [lx(a.x), ly(a.y), a.z ?? 0] })
  }
  return lieSights
}
// Does a low thing of this half size on the floor at (x, y) lie on the line from the lens to him, in one of those frames? Its distance from that line, in the room, less than its
// half size and `line` px more.
export function onSight(x: number, y: number, half: number): boolean {
  for (const s of lyingSights()) {
    const dx = s.a[0]! - s.e[0]!, dy = s.a[1]! - s.e[1]!, dz = s.a[2]! + LIE.high - s.e[2]!
    const t = Math.min(1, Math.max(0, ((x - s.e[0]!) * dx + (y - s.e[1]!) * dy + (LIE.high - s.e[2]!) * dz) / (dx * dx + dy * dy + dz * dz || 1)))
    if (Math.hypot(x - s.e[0]! - dx * t, y - s.e[1]! - dy * t, LIE.high - s.e[2]! - dz * t) < half + LIE.line) return true
  }
  return false
}
// (The Builder, 11:51 PM MT, December 1: \"bare floor where he lands and lies (8250 to 8682); a skid and dust\".) The line he skids along, arena frame: from where he comes down
// after the slam has thrown him to where he lies; where the film's path has him lie where he lands, a short skid in the line the slam threw him along. born: the frame he is down.
export const BARE = { r: 110, skid: 46, lines: 4, wide: [0.7, 2.2], dark: [0.25, 0.5], dust: [26, 0.22] } as const
let skidLine: { x0: number; y0: number; x1: number; y1: number; born: number } | null | undefined
export function skid(): { x0: number; y0: number; x1: number; y1: number; born: number } | null {
  if (skidLine !== undefined) return skidLine
  const end = slamHalt()
  if (!end) return (skidLine = null)
  let down = SLAM_AT.frame
  for (let f = SLAM_AT.frame; f <= CUE.CRAWL; f++) { const a = arrowAt(f); if (a && (a.z ?? 0) > 1) down = f + 1 }
  const a = arrowAt(down), b = arrowAt(CUE.CRAWL) ?? arrowAt(down)
  if (!a || !b) return (skidLine = null)
  let x0 = lx(a.x), y0 = ly(a.y)
  const x1 = lx(b.x), y1 = ly(b.y)
  if (Math.hypot(x1 - x0, y1 - y0) < 12) {
    const m = Math.hypot(x1 - SLAM_AT.x, y1 - SLAM_AT.y) || 1
    x0 = x1 - ((x1 - SLAM_AT.x) / m) * BARE.skid
    y0 = y1 - ((y1 - SLAM_AT.y) / m) * BARE.skid
  }
  return (skidLine = { x0, y0, x1, y1, born: down })
}
// Is a place on the bare floor: within BARE.r (and `more`) of where he lies or of the line he skids along?
export function inBare(x: number, y: number, more: number): boolean {
  const at = slamHalt(), k = skid()
  if (at && Math.hypot(x - at.x, y - at.y) < BARE.r + more) return true
  if (!k) return false
  const dx = k.x1 - k.x0, dy = k.y1 - k.y0
  const t = Math.min(1, Math.max(0, ((x - k.x0) * dx + (y - k.y0) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(x - k.x0 - dx * t, y - k.y0 - dy * t) < BARE.r + more
}
"""
rep(old, new)
# slamFront
rep("""// Larger plates of floor the slam breaks loose on the lens's side of the arrow (the Builder, 7:33 AM MT): three to five, low, each tipped up toward the lens so its dark gap shows,
// none within the arrow's clear ground. The lens stands beyond the arrow as seen from the boss, so they lie on that side and beside the arrow, never between it and the boss.""",
"""// Larger plates of floor the slam breaks loose on the lens's side of the arrow (the Builder, 7:33 AM MT): three to five, low, each tipped up toward the lens so its dark gap shows,
// none within the arrow's clear ground. The lens stands beyond the arrow as seen from the boss, so they lie on that side and beside the arrow, never between it and the boss.
// Low: its raised edge `rise` px over its low one and its body `thick`, the low end sunk a little: about 6 px at the most, less than he is thick. None on his bare floor.""")
rep("    const long = span(F.long, h(j, 3, 386)), wide = span(F.wide, h(j, 4, 386)), tip = span(F.tip, h(j, 5, 386))",
    "    const long = span(F.long, h(j, 3, 386)), wide = span(F.wide, h(j, 4, 386)), tip = Math.asin(span(F.rise, h(j, 5, 386)) / long)")
rep("""    // (none in the picture nearer the lens than he lies: such a plate is never thrown up at all)
    if (!DBG_KEEPFRONT && beforeHim((rx + x) / 2, (ry + y) / 2, Math.max(long, wide) / 2)) continue // SCRATCH-DBG (was: if (beforeHim(...)) continue)
""", """    // (none on his bare floor, none on the line from a lens to him: such a plate is never broken loose at all)
    if (inBare(rx, ry, 0) || inBare(x, y, 0) || onSight((rx + x) / 2, (ry + y) / 2, Math.max(long, wide) / 2)) continue
""")
rep("shade: 0.62 + 0.38 * h(j, 8, 386), slab: slabOf(mx, my), cold: true, from:", "shade: 0.93 + 0.07 * h(j, 8, 386), slab: slabOf(mx, my), cold: true, low: true, from:")
# gapUnder
rep("""export function gapUnder(w: Wedge): Crack {
  const ux = Math.cos(w.out), uy = Math.sin(w.out), run = w.long * Math.cos(w.tip)
""", """// (The sheet critic on sheet 73: no flat black wedge beside a piece; a gap is 2 to 6 px at 1920.) Under a low plate it is a thin dark line along its raised edge, thinning to its ends.
export function gapUnder(w: Wedge): Crack {
  const ux = Math.cos(w.out), uy = Math.sin(w.out), run = w.long * Math.cos(w.tip)
  if (w.low) {
    const ex = w.x - ux * (run + 0.4), ey = w.y - uy * (run + 0.4)
    return { pts: [-0.46, -0.3, -0.1, 0.12, 0.31, 0.46].map((k, i) => ({ x: ex - uy * w.wide * k, y: ey + ux * w.wide * k, w: i === 0 || i === 5 ? 0.3 : 0.9 + 0.6 * h(Math.round(w.x), i, 388) })), born: Math.ceil(w.from ?? HOLES[w.hole]!.born), hot: 0, cool: 1, kept: 0, glow: 0, torn: true }
  }
""")
# slamNear chips: hop in place
old = s[s.index("  return Array.from({ length: N.chips }, (_, j) => {\n    const a = 6.283 * h(j, 1, 372), far = span(N.far, h(j, 2, 372) ** 1.6)"):s.index("// What the slam throws: pieces all round the feet that stay where they fall.")]
assert "chunk: true }" in old
new = """  // (The sheet critic on sheet 73, (e): the ground must still answer the slam: chips under 20 px jump and fall back inside 12 frames, none between the lens and him.) Each breaks
  // out where it lies as the slam's wall passes it, jumps a few px and is down again inside a fifth of a second. None on his bare floor, none on the line from a lens to him.
  const out: Lump[] = []
  for (let j = 0; j < N.chips; j++) {
    const a = 6.283 * h(j, 1, 372), far = span(N.far, h(j, 2, 372) ** 1.6)
    const { x: px, y: py } = rest(at.x + Math.cos(a) * far + PAGE.w / 2, PAGE.h / 2 - (at.y + Math.sin(a) * far), j, SLAM_AT.frame)
    const size = span(N.size, h(j, 3, 372) ** 1.8)
    if (inBare(lx(px), ly(py), size / 2) || onSight(lx(px), ly(py), size / 2)) continue
    out.push({ hole, born: Math.ceil(wallAt(Math.hypot(lx(px) - SLAM_AT.x, ly(py) - SLAM_AT.y))), x0: lx(px), y0: ly(py), x: lx(px), y: ly(py), size, flat: 0.4 + 0.5 * h(j, 4, 372), air: span(N.air, h(j, 5, 372)), high: span(N.hop, h(j, 6, 372)), spin: 1 + 3 * h(j, 7, 372), turn: 6.283 * h(j, 9, 372), pale: h(j, 10, 372), slab: slabOf(px, py), chunk: true, floor: true })
  }
  return out
}
"""
rep(old, new)
open(p,'w').write(s); print('ok')
