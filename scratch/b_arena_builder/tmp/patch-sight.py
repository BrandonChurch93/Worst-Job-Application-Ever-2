import sys
p=sys.argv[1]; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a[:70])
    s=s.replace(a,b)
rep("import { arrowAt } from '../../boss/film/path'\n","import { arrowAt } from '../../boss/film/path'\nimport { filmLens, type FilmLens } from '../../boss/film/shots'\n")
rep("  clear: { arrow: 110, low: 60, middle: 240, slot: 200, apart: 150 },",
"""  // `sight`: the same in the film's own picture, whatever lens is on, for the jets of the kinds named in `sighted`: while such a
  // jet stands taller than the second share of its height, no part of it comes nearer the arrow in the picture than the first, px
  // of the room at the arrow's distance from the lens (his own body with his legs). A low lens looks along the floor: a jet
  // 111 px behind him on the floor stood between his legs (the Builder, Dec 1, film frame 9560: "reads as a banana joined to his
  // leg"). The last volley's jets are the ones that stand when the lens goes to him for the fall.
  clear: { arrow: 110, low: 60, middle: 240, slot: 200, apart: 150, sight: [50, 0.3] as readonly [number, number] },
  sighted: ['volley'] as readonly string[],""")
rep("""// Whether a jet may stand: clear of the bar, the middle, the Submit button and the arrow, from its foot to its head.
export function jetIsClear(g: Geyser, arrow: (frame: number) => Pt | null = arrowAt): boolean {
""","""// The film's lens at a frame, kept: asked for every frame a jet stands.
const LENSES = new Map<number, FilmLens | null>()
const lensOfFrame = (frame: number): FilmLens | null => {
  if (!LENSES.has(frame)) LENSES.set(frame, filmLens(frame))
  return LENSES.get(frame) ?? null
}
// Where a point of the room stands in the film's picture (px of a picture 1080 high, from its middle) and how many picture px one
// px of the room is there; null behind the lens.
const inPicture = (l: FilmLens, x: number, y: number, z: number): { x: number; y: number; per: number } | null => {
  const d = [l.target[0] - l.eye[0], l.target[1] - l.eye[1], l.target[2] - l.eye[2]]
  const n = Math.hypot(d[0]!, d[1]!, d[2]!) || 1
  const f = [d[0]! / n, d[1]! / n, d[2]! / n]
  const sx = f[1]! * l.up[2] - f[2]! * l.up[1], sy = f[2]! * l.up[0] - f[0]! * l.up[2], sz = f[0]! * l.up[1] - f[1]! * l.up[0]
  const m = Math.hypot(sx, sy, sz) || 1
  const s = [sx / m, sy / m, sz / m]
  const u = [s[1]! * f[2]! - s[2]! * f[1]!, s[2]! * f[0]! - s[0]! * f[2]!, s[0]! * f[1]! - s[1]! * f[0]!]
  const q = [x - l.eye[0], y - l.eye[1], z - l.eye[2]]
  const depth = q[0]! * f[0]! + q[1]! * f[1]! + q[2]! * f[2]!
  if (depth < 1) return null
  const per = 540 / Math.tan((l.fov * Math.PI) / 360) / depth
  return { x: (q[0]! * s[0]! + q[1]! * s[1]! + q[2]! * s[2]!) * per, y: (q[0]! * u[0]! + q[1]! * u[1]! + q[2]! * u[2]!) * per, per }
}
// How near the arrow a jet stands in the film's own picture at a frame, as tall as it stands then: px of the room at the arrow's
// distance from the lens. Infinity where there is no lens, no arrow, or the jet is down.
export function jetInSight(g: Geyser, frame: number, lens: (frame: number) => FilmLens | null = lensOfFrame, arrow: (frame: number) => (Pt & { z?: number }) | null = arrowAt): number {
  const up = geyserUp(g, frame)
  if (up < GEYSERS.clear.sight[1]) return Infinity
  const l = lens(frame), a = arrow(frame)
  if (!l || !a) return Infinity
  const pa = inPicture(l, wx(a.x), wy(a.y), a.z ?? 0)
  const foot = inPicture(l, wx(g.x), wy(g.y), 0), top = inPicture(l, wx(g.x), wy(g.y), g.height * up)
  if (!pa || !foot || !top) return Infinity
  return toSegment(pa, foot, top) / pa.per
}

// Whether a jet may stand: clear of the bar, the middle, the Submit button and the arrow, from its foot to its head.
export function jetIsClear(g: Geyser, arrow: (frame: number) => Pt | null = arrowAt): boolean {
""")
rep("""    if (toSegment(a, g, top) < (up > 0.5 ? c.arrow : c.low)) return false
  }
  return true
}""","""    if (toSegment(a, g, top) < (up > 0.5 ? c.arrow : c.low)) return false
  }
  // And in the film's own picture, for as long as it stands tall (the kinds named; only with the film's own path of the arrow).
  if (arrow === arrowAt && GEYSERS.sighted.includes(g.why)) for (let f = Math.floor(g.frame); f <= g.frame + (g.jet + LAVA.geyser.fall) * SCENE.fps; f++) if (jetInSight(g, f) < c.sight[0]) return false
  return true
}""")
rep("volley: { reach: 240, jet: 0.9,","volley: { reach: 240, tries: 4, jet: 0.9,")
rep("o: { reach: number; jet: number; height: readonly number[]; width: number }): void => {\n    const used: string[] = []\n    for (let n = 0; n < 3; n++) {","o: { reach: number; tries?: number; jet: number; height: readonly number[]; width: number }): void => {\n    const used: string[] = []\n    // The seams tried, nearest first: three, or as many as the kind names (the last volley's, which the lens rule sends on).\n    for (let n = 0; n < (o.tries ?? 3); n++) {")
open(p,'w').write(s)
