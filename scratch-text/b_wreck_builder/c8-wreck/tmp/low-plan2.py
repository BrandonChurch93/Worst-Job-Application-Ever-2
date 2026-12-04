p='src/arena/wounds/plan.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (a[:70], s.count(a))
    s=s.replace(a,b)
rep("cold?: boolean; low?: boolean; from?: number;", "cold?: boolean; low?: boolean; sink?: number; from?: number;")
# rubble off the bare floor
i = s.index("export function slamRubble(hole: number): Lump[] {")
j = s.index("\n  })\n}\n", i)
s = s[:j] + "\n  }).filter((l) => !inBare(l.x, l.y, l.size / 2))\n}\n" + s[j+len("\n  })\n}\n"):]
# gapUnder low: along the plate's broken raised end
rep("""    const ex = w.x - ux * (run + 0.4), ey = w.y - uy * (run + 0.4)
    return { pts: [-0.46, -0.3, -0.1, 0.12, 0.31, 0.46].map((k, i) => ({ x: ex - uy * w.wide * k, y: ey + ux * w.wide * k, w: i === 0 || i === 5 ? 0.3 : 0.9 + 0.6 * h(Math.round(w.x), i, 388) })), born: Math.ceil(w.from ?? HOLES[w.hole]!.born), hot: 0, cool: 1, kept: 0, glow: 0, torn: true }
""", """    const r = lowRim(w, 1.03), pts: Crack['pts'] = []
    // (its broken end: the three corners of the piece's outline that lie highest, and the places between them)
    const ends = [r[1]!, r[2]!, r[3]!, r[4]!, r[0]!]
    for (let i = 0; i + 1 < ends.length; i++) for (let k = 0; k < 4; k++) {
      const t = k / 4, edge = i === 0 || i === 3 ? (i === 0 ? t : 1 - t) : 1
      pts.push({ x: ends[i]!.x + (ends[i + 1]!.x - ends[i]!.x) * t, y: ends[i]!.y + (ends[i + 1]!.y - ends[i]!.y) * t, w: 0.3 + edge * (0.7 + 0.8 * h(Math.round(w.x), i * 4 + k, 388)) })
    }
    return { pts, born: Math.ceil(w.from ?? HOLES[w.hole]!.born), hot: 0, cool: 1, kept: 0, glow: 0, torn: true }
""")
rep("// The dark gap a lifted plate leaves: a short wide dry cut under its raised edge.\n", """// The outline of a low plate on the floor, arena frame, `k` of its size about its middle: the piece's five corners (stuff.ts pieceGeometry), its straight low end first.
export const LOW_RIM: readonly (readonly [number, number])[] = [[0.5, -0.5], [0.5, 0.5], [-0.22, 0.4], [-0.5, 0.04], [-0.3, -0.42]]
export function lowRim(w: Wedge, k = 1): { x: number; y: number }[] {
  const run = w.long * Math.cos(w.tip), cx = w.x - (Math.cos(w.out) * run) / 2, cy = w.y - (Math.sin(w.out) * run) / 2
  const c = Math.cos(w.out + w.turn), s = Math.sin(w.out + w.turn)
  return LOW_RIM.map(([u, v]) => ({ x: cx + k * (c * run * u - s * w.wide * v), y: cy + k * (s * run * u + c * w.wide * v) }))
}
// A low plate is cracked through along its length: two pieces side by side with a thin gap between them, the one tilted as the plate, the other less and sunk a little, each
// turned a little its own way. (The sheet critic on sheet 72: \"a piece cracked through, sunk or tilted 5 to 12 px at 960 with a lit and a dark edge\".)
export function lowHalves(w: Wedge): Wedge[] {
  const id = Math.round(w.x * 7 + w.y * 13)
  const gap = 1 + 0.6 * h(id, 1, 389), share = 0.38 + 0.24 * h(id, 2, 389), first = h(id, 3, 389) < 0.5 ? 1 : -1
  const wa = share * (w.wide - gap), wb = (1 - share) * (w.wide - gap)
  const sx = -Math.sin(w.out + w.turn), sy = Math.cos(w.out + w.turn)
  const a = first * (-w.wide / 2 + wa / 2), b = first * (w.wide / 2 - wb / 2)
  return [
    { ...w, x: w.x + sx * a, y: w.y + sy * a, wide: wa, seed: id },
    { ...w, x: w.x + sx * b, y: w.y + sy * b, wide: wb, tip: w.tip * (0.3 + 0.35 * h(id, 4, 389)), turn: w.turn + 0.07 * (h(id, 5, 389) - 0.5), sink: w.thick * (0.25 + 0.3 * h(id, 6, 389)), shade: w.shade * (0.95 + 0.05 * h(id, 7, 389)), seed: id + 1 }
  ]
}
// The dark gap a lifted plate leaves: a short wide dry cut under its raised edge.
""")
open(p,'w').write(s); print('ok')
