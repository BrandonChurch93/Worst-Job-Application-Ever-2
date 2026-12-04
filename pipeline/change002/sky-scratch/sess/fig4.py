import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert a in s, a[:60]
    s=s.replace(a,b,1)
rep("import { sceneRow, sceneShot } from '../boss/film/shots'\n", "import { sceneRow, sceneShot } from '../boss/film/shots'\nimport { OUTLINE, UNIT } from '../cursor/contract'\nimport { STAND, toPage, type StandPose } from '../cursor/stand/rig'\n")
rep("nothing over the arrow (arrow: half width and height of its box, shares), in a picture `wide` to 1 high;",
    "nothing over the arrow (arrow: half width and height of its box, shares), nothing on the fighting figure of round two or nearer him than the rule's 60 px (figure: the px kept clear round his shape in a picture `ref` high, and the half size of a glove in the figure's own px; read at every frame the bolt is drawn in, with the lens and the figure of that frame), in a picture `wide` to 1 high;")
rep("arrow: [0.05, 0.2], wide: 16 / 9 }", "arrow: [0.05, 0.2], figure: [60, 12], wide: 16 / 9 }")
rep("const NO_STRIKE: Strike", "export type Spot = readonly [number, number, number]\nexport interface Seen { lens: Lens; spots: Spot[] }\nconst NO_STRIKE: Strike")
rep("export function framed(lens: Lens, at: { x: number; y: number; z: number }, view: BossView, body: boolean, n: number, near = false): { turn: number; high: number } | null {",
"""const FIGHT = import.meta.glob<{ fightPoseAt?: (film: number) => StandPose | null }>('../boss/fight/choreo.ts', { eager: true })

// The fighting figure of round two as he is drawn at a film frame: the corners of his body's outline, his two gloves (eight places round each) and his two shoes, each as page px and px above the floor. He stands upright in one plane that faces the south of the page. Empty where the fight is not in the build or not on.
export function figureAt(frame: number): Spot[] {
  let p: StandPose | null = null
  for (const m of Object.values(FIGHT)) p = p ?? m.fightPoseAt?.(frame) ?? null
  if (!p) return []
  const up = { ...p, rise: 1, tip: Math.PI / 2 - STAND.rise }, c = Math.cos(p.lean), s = Math.sin(p.lean), g = BEYOND.bolt.seen.figure[1]
  const flat: [number, number, number][] = OUTLINE.map((o) => {
    const dx = (o[0] - STAND.pivot[0]) * UNIT, dy = (STAND.pivot[1] - o[1]) * UNIT * p.stretch
    return [p.hip[0] + dx * c - dy * s, p.hip[1] + dx * s + dy * c, 0]
  })
  for (const h of p.hands) for (let i = 0; i < 8; i++) flat.push([h[0] + Math.cos((i * Math.PI) / 4) * g, h[1] + Math.sin((i * Math.PI) / 4) * g, h[2]])
  for (const f of p.feet) for (const [i, j] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) flat.push([f[0] + i! * STAND.shoe[0], f[1] + j! * STAND.shoe[1], 0])
  return flat.map((v) => { const q = toPage(up, v[0], v[1], v[2]); return [q.x, q.y, q.z] as const })
}

// The frames of a strike's life in which its bolt is drawn, counted from its first.
const drawnIn = (): number[] => Array.from({ length: BEYOND.bolt.lives }, (_, i) => i).filter((i) => i < BEYOND.bolt.full || i >= BEYOND.bolt.again[0])

// The figure through a strike's life: where he is at each frame its bolt is drawn in.
const figuresAt = (first: number): Spot[] => drawnIn().flatMap((i) => figureAt(first + i))

// The outline round points of a picture, and how far a point is from it (0 inside).
function hullOf(pts: [number, number][]): [number, number][] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  if (p.length < 3) return p
  const turn = (o: [number, number], a: [number, number], b: [number, number]): number => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const half = (list: [number, number][]): [number, number][] => {
    const out: [number, number][] = []
    for (const q of list) { while (out.length >= 2 && turn(out[out.length - 2]!, out[out.length - 1]!, q) <= 0) out.pop(); out.push(q) }
    return out.slice(0, -1)
  }
  return [...half(p), ...half([...p].reverse())]
}
function offHull(hull: [number, number][], x: number, y: number): number {
  if (hull.length === 0) return Infinity
  let least = Infinity, inside = hull.length >= 3
  for (let i = 0; i < hull.length; i++) {
    const a = hull[i]!, b = hull[(i + 1) % hull.length]!, ex = b[0] - a[0], ey = b[1] - a[1]
    const t = clamp(((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1))
    least = Math.min(least, Math.hypot(x - a[0] - ex * t, y - a[1] - ey * t))
    if (ex * (y - a[1]) - ey * (x - a[0]) < 0) inside = false
  }
  return inside ? 0 : least
}

// How far a place of the picture (shares of its width and height) is from the fighting figure as the lens sees him, in px of a picture `ref` high: 0 on him, Infinity where he is not.
export function offFigure(lens: Lens, figure: readonly Spot[]): (x: number, y: number) => number {
  const b = BEYOND.bolt, s = b.seen, px: [number, number][] = []
  for (const f of figure) { const q = lens(f[0], f[1], f[2]); if (q) px.push([q[0] * s.wide * b.ref, q[1] * b.ref]) }
  const hull = hullOf(px)
  return (x, y) => offHull(hull, x * s.wide * b.ref, y * b.ref)
}

export function framed(lens: Lens, at: { x: number; y: number; z: number }, view: BossView, body: boolean, n: number, near = false, figure: readonly Seen[] = []): { turn: number; high: number } | null {""")
rep("""  const free = (x: number, y: number): boolean => {
    if (x < s.out[0] || x > s.out[1]) return false
""","""  const offs = figure.map((f) => ({ lens: f.lens, off: offFigure(f.lens, f.spots) }))
  const clear = (x: number, y: number, z: number): boolean => offs.every((o) => { const q = o.lens(x, y, z); return !q || q[1] < 0 || q[1] > 1 || o.off(q[0], q[1]) >= s.figure[0] })
  if (!clear(at.x, at.y, at.z)) return null
  const free = (x: number, y: number): boolean => {
    if (x < s.out[0] || x > s.out[1]) return false
""")
rep("  const lens = lensOf(frame - d, view)\n", "  const lens = lensOf(frame - d, view)\n  const figure = figuresAt(frame - d)\n  const lived: Seen[] = !lens || figure.length === 0 ? [] : drawnIn().map((i) => ({ lens: i === 0 ? lens : lensOf(frame - d + i, view), spots: figureAt(frame - d + i) })).filter((f): f is Seen => f.lens !== null && f.spots.length > 0)\n")
rep('''  for (const line of [path.main, ...path.forks]) for (let i = 0; i < line.length - 1; i++) for (let j = 0; j <= s.fine; j++) {
    const q = lens(line[i]![0]! + (line[i + 1]![0]! - line[i]![0]!) * (j / s.fine) + PAGE.w / 2, PAGE.h / 2 - (line[i]![1]! + (line[i + 1]![1]! - line[i]![1]!) * (j / s.fine)), line[i]![2]! + (line[i + 1]![2]! - line[i]![2]!) * (j / s.fine))
    if (q && q[1] >= 0 && q[1] <= 1 && !free(q[0], q[1])) return null
''','''  for (const line of [path.main, ...path.forks]) for (let i = 0; i < line.length - 1; i++) for (let j = 0; j <= s.fine; j++) {
    const wx = line[i]![0]! + (line[i + 1]![0]! - line[i]![0]!) * (j / s.fine) + PAGE.w / 2, wy = PAGE.h / 2 - (line[i]![1]! + (line[i + 1]![1]! - line[i]![1]!) * (j / s.fine)), wz = line[i]![2]! + (line[i + 1]![2]! - line[i]![2]!) * (j / s.fine)
    const q = lens(wx, wy, wz)
    if (q && q[1] >= 0 && q[1] <= 1 && !free(q[0], q[1])) return null
    if (!clear(wx, wy, wz)) return null
''')
rep("const run = framed(lens, at, view, body, n, true)", "const run = framed(lens, at, view, body, n, true, lived)")
rep("      const run = framed(lens, at, view, body, n)\n", "      const run = framed(lens, at, view, body, n, false, lived)\n")
rep("    if (body && Math.hypot(at.x - view.boss.x, at.y - view.boss.y) < b.body) continue\n    return { k, n, ...at, since: d / SCENE.fps, live: !lens && d < b.lives, turn: 0, high: 0 }",
    "    if (figure.some((f) => Math.hypot(at.x - f[0], at.y - f[1]) < b.clear)) continue\n    if (body && Math.hypot(at.x - view.boss.x, at.y - view.boss.y) < b.body) continue\n    return { k, n, ...at, since: d / SCENE.fps, live: !lens && d < b.lives, turn: 0, high: 0 }")
open(p,'w').write(s)
