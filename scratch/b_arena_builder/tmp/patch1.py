p='src/arena/afterblast.ts'; s=open(p).read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt, (s.count(a), a[:70])
    s=s.replace(a,b)
rep("""// `haze`: the thin smoke that lies low over the scorched ground between them: from where to where along the line (px beyond the
// middle of the burn), its half width, px over the floor, and how much it hides at the most.
""","""// `low`: the thin smoke that lies low on the scorched ground alone, along the channel and on the burn, through the walk (the
// Builder, 03:37Z Dec 2: "thin, low smoke on the scorched ground may stay along the channel through the walk, on the ground
// alone: under the arrow in the drawing order"). One sheet `high` px over the floor, only where the ground is black (whole `edge`
// px inside the black's rim, none on the pale page), drawn at `order`, under the arrow; it hides `thick` of the ground at the
// most, comes over `rise` seconds and drifts `drift` px a second with the wind in long streaks (`streak`: px along the wind and
// across it of its largest). It does not give way to the arrow: under his box it is `near` of itself, so that the ground beside
// him is no more than a few levels lighter than it was, and whole `nearSoft` px of the picture further out. `cap`: at the foot of
// the wreck helper's column it is `cap[1]` of itself within `cap[0]` page px, so that the column's root reads against it.
// `wind`: the way the wind carries all smoke on the page (a unit of page px; up the page and to the right, as the wreck helper's
// column leans, so that the room has one wind). A column's top is carried `far` px by it.
""")
rep("""    { along: 200, across: -35, tall: 470, wide: 135, wind: [210, -30] },
    { along: 150, across: 92, tall: 345, wide: 110, wind: [150, -22] },
    { along: 310, across: -40, tall: 430, wide: 125, wind: [185, -28] },
    { along: -262, across: 0, tall: 390, wide: 105, wind: [90, -14], brief: true },
    { along: -150, across: 0, tall: 300, wide: 85, wind: [70, -10], brief: true }
  ] as readonly { along: number; across: number; tall: number; wide: number; wind: readonly [number, number]; brief?: boolean }[],""",
"""    { along: 230, across: 47, tall: 470, wide: 135, far: 200 },
    { along: 310, across: -40, tall: 430, wide: 125, far: 185 },
    { along: -262, across: 0, tall: 390, wide: 105, far: 90, brief: true },
    { along: -150, across: 0, tall: 300, wide: 85, far: 70, brief: true }
  ] as readonly { along: number; across: number; tall: number; wide: number; far: number; brief?: boolean }[],
  wind: [0.465, -0.885] as readonly [number, number],""")
rep("  haze: { from: 95, beyond: 430, half: 150, high: 3, thick: 0.05 },\n","  low: { high: 3, edge: 30, thick: 0.3, rise: 1.4, drift: 16, streak: [150, 52] as readonly [number, number], near: 0.45, nearSoft: 70, cap: [30, 0.3] as readonly [number, number], cell: 16, order: 11.4 },\n")
rep("cap: { x0: 64, y0: -81, x1: 256, y1: -360, clear: 120 },","cap: { x0: 126, y0: -76, x1: 280, y1: -369, clear: 120 },")
rep("(02:07Z Dec 2)","(03:42Z Dec 2)")
rep("  return { boxes, cut }\n}","  return { boxes, cut, hero }\n}")
rep("export function keepOff(m: THREE.Matrix4, p11: number, fig: { x: number; y: number } | null, upright: number): { boxes: Box[]; cut: boolean } {","export function keepOff(m: THREE.Matrix4, p11: number, fig: { x: number; y: number } | null, upright: number): { boxes: Box[]; cut: boolean; hero: Box | null } {")
rep("      tall: c.tall, wide: c.wide, wind: c.wind, seed: rnd(seed, 470, i), brief: !!c.brief","      tall: c.tall, wide: c.wide, wind: [AFTER.wind[0] * c.far, AFTER.wind[1] * c.far] as const, seed: rnd(seed, 470, i), brief: !!c.brief")
rep("import { veinOf, type Scorch } from './scorch'","import { clearOf, edgeAt, veinOf, type Scorch } from './scorch'")
# the low sheet's own law, for the tests and for the mesh
rep("""// A column of the smoke on a scorch: its foot""","""// How much of the low smoke lies at a place of the page (page px) by the ground alone: all of it `low.edge` px inside the black
// of the scorch, none on its rim or on the pale page beside it.
export function lowOn(s: Scorch, x: number, y: number, seed: number): number {
  if (clearOf(s, x, y, 0)) return 0
  return smooth(-edgeAt(s, x, y, seed).px / AFTER.low.edge)
}
// How much of it is left by the foot of the wreck helper's column (page px from the foot).
export const lowAtCap = (far: number): number => AFTER.low.cap[1] + (1 - AFTER.low.cap[1]) * smooth((far - AFTER.low.cap[0]) / AFTER.low.cap[0])
// How much of it is left beside the arrow, by how many px of the picture a place lies outside his box: `near` of it on him and
// at his edge, all of it `nearSoft` px out. It never gives way wholly.
export const lowBeside = (px: number): number => AFTER.low.near + (1 - AFTER.low.near) * smooth(px / AFTER.low.nearSoft)

// A column of the smoke on a scorch: its foot""")
open(p,'w').write(s)
