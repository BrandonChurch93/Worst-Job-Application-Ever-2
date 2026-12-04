p='src/arena/wounds/plan.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
anchor='// (The Builder, 11:51 PM MT, December 1: "bare floor where he lands and lies (8250 to 8682)"'
new='''// (The camera helper, 2:56 AM MT, December 2, on its low lens for the slam, the eye 55 px over the floor west of him: "16 px off the line is too thin this near the eye. Asked:
// nothing of yours rising over 6 px inside the wedge from the eye" to the two sides of where he lies and of where he lands, "nor anything within 130 page px of the eye. Low flat
// plates under 6 px may stay." The Builder, 2:13 AM MT: "none rises between the lens and him".) The way of a low lens: the ground within WAY.eye px of where it stands, and the
// wedge from it to him, WAY.round px wide to each side where he is, at every frame from the slam's landing to CUE.TURN (or to until) on which the lens stands lower than WAY.lens px.
// A thing that rises more than WAY.low px over the floor, or that hops, is not placed there: it is never broken loose at all.
export const WAY = { eye: 130, round: 70, low: 6, lens: 150 } as const
export function inWay(x: number, y: number, half: number, until: number = CUE.TURN): boolean {
  for (const s of lyingSights()) {
    if (s.f > until) break
    if (s.e[2]! > WAY.lens) continue
    const ux = x - s.e[0]!, uy = y - s.e[1]!
    if (Math.hypot(ux, uy) < WAY.eye + half) return true
    const vx = s.a[0]! - s.e[0]!, vy = s.a[1]! - s.e[1]!, L = Math.hypot(vx, vy) || 1
    const along = (ux * vx + uy * vy) / L, across = Math.abs(ux * vy - uy * vx) / L
    if (along > 0 && along < L + WAY.round && across < half + WAY.round * Math.min(1, along / L)) return true
  }
  return false
}
'''
rep(anchor,new+anchor)
rep("if (inBare(x, y, long * 0.5) || onSight(x, y, long * 0.6)) continue","if (inBare(x, y, long * 0.5) || onSight(x, y, long * 0.6) || inWay(x, y, long * 0.6)) continue")
rep("if (inBare(rx, ry, 0) || inBare(x, y, 0) || onSight((rx + x) / 2, (ry + y) / 2, Math.max(long, wide) / 2)) continue","if (inBare(rx, ry, 0) || inBare(x, y, 0) || onSight((rx + x) / 2, (ry + y) / 2, Math.max(long, wide) / 2)) continue\n    // (its raised edge stands its rise and half its thickness over the floor: over WAY.low it keeps out of a low lens's way)\n    if (long * Math.sin(tip) + F.thick[1] / 2 > WAY.low && inWay((rx + x) / 2, (ry + y) / 2, Math.max(long, wide) / 2)) continue")
rep("if (inBare(lx(px), ly(py), size / 2) || onSight(lx(px), ly(py), size / 2)) continue","if (inBare(lx(px), ly(py), size / 2) || onSight(lx(px), ly(py), size / 2) || inWay(lx(px), ly(py), size / 2, SLAM_AT.frame + 40)) continue")
rep("if (!inPage(x, y, 8) || inBare(x, y, size) || onSight(x, y, size) || out.some(","if (!inPage(x, y, 8) || inBare(x, y, size) || onSight(x, y, size) || inWay(x, y, size, SLAM_AT.frame + 40) || out.some(")
rep("}).filter((l) => !inBare(l.x, l.y, l.size / 2))\n}","}).filter((l) => !inBare(l.x, l.y, l.size / 2))\n    // (thrown from the feet outward: none whose flight or whose rest lies in a low lens's way while it is in the air)\n    .filter((l) => ![0.4, 0.6, 0.8, 1].some((t) => inWay(l.x0 + (l.x - l.x0) * t, l.y0 + (l.y - l.y0) * t, l.size / 2, SLAM_AT.frame + 60)))\n}")
open(p,'w').write(s)
print('way ok')
