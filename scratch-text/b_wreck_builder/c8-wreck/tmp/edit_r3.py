import re
def load(p): return open(p).read()
def rep(s,a,b,count=1):
    assert s.count(a)==count, (a[:70], s.count(a))
    return s.replace(a,b)
# ---------- plan.ts
p='src/arena/wounds/plan.ts'; s=load(p)
s=rep(s,"front: { plates: 5, tries: 260, far: [118, 196], long: [38, 58], wide: [50, 84], thick: [3.2, 4.4], rise: [1.8, 3.6], apart: 82, fan: 3.1416 }",
        "front: { plates: 7, tries: 320, far: [118, 210], long: [28, 46], wide: [44, 72], thick: [3.2, 4.4], rise: [2.4, 3.6], apart: 70, fan: 3.1416 }, grit: { stones: 14, size: [1.6, 4.4], thick: [0.5, 0.8], by: [2, 9], hop: [2, 6], air: [0.08, 0.16] }")
s=rep(s,"chunk?: boolean;","chunk?: boolean; thick?: number;")
# the fork of a torn crack
s=rep(s,"""      k = 0.35 + 1.1 * h(seed, 40 + piece, 346)
""","""      k = 0.35 + 1.1 * h(seed, 40 + piece, 346)
      // (The sheet critic on sheet 75a: forks.) Once, at a kink past its middle, a thinner crack forks off to the other side and runs a third as far.
      if (!forked && seed < 2000 && piece > 0 && d >= 0.45 * reach) {
        forked = true
        torn(out, seed + 2000, x, y, a + (h(seed, 9, 345) < 0.5 ? -1 : 1) * (0.5 + 0.5 * h(seed, 11, 345)), reach * (0.28 + 0.14 * h(seed, 12, 345)), wide * 0.7, life)
      }
""")
s=rep(s,"let piece = 0, left = 0, k = 1, broke = false, chipped = false","let piece = 0, left = 0, k = 1, broke = false, chipped = false, forked = false")
# the small stones
s=rep(s,"""// What the slam throws: pieces all round the feet that stay where they fall.
""","""// (The sheet critic on sheet 75a, 1:49 AM MT, December 2: "Not empty: 8 to 15 small broken stones (10 to 40 px at 1920, thick, floor grey, not brown) by the pieces, none
// inside your bare 64 page px"; "a lifted chip of 6 to 15 px at two or three bends" of a crack.) Small thick stones of the floor: by the broken ends of the front plates and at the
// kinks of the dry cracks. Each breaks out where it lies as the slam's wall passes, hops a few px and lies there. None on his bare floor, none on the line from a lens to him.
export function slamGrit(hole: number): Lump[] {
  const at = slamHalt()
  if (!at) return []
  const G = WOUND.slam.grit, out: Lump[] = []
  const places: { x: number; y: number }[] = []
  for (const w of slamFront(hole)) for (const k of [2, 3, 4]) places.push(lowRim(w, 1.1)[k]!)
  for (const c of slamCracks()) if (c.torn && c.pts.length >= 5) places.push(c.pts[Math.floor(c.pts.length * 0.4)]!, c.pts[c.pts.length - 2]!)
  for (let j = 0; j < places.length * 2 && out.length < G.stones; j++) {
    const p = places[Math.floor(h(j, 1, 394) * places.length) % places.length]!, a = 6.283 * h(j, 2, 394), far = span(G.by, h(j, 3, 394))
    const x = p.x + Math.cos(a) * far, y = p.y + Math.sin(a) * far, size = span(G.size, h(j, 4, 394) ** 1.5)
    if (!inPage(x, y, 8) || inBare(x, y, size) || onSight(x, y, size) || out.some((o) => Math.hypot(o.x - x, o.y - y) < 5)) continue
    out.push({ hole, born: Math.ceil(wallAt(Math.hypot(x - SLAM_AT.x, y - SLAM_AT.y))), x0: x, y0: y, x, y, size, flat: 0.7 + 0.3 * h(j, 5, 394), thick: span(G.thick, h(j, 6, 394)), air: span(G.air, h(j, 7, 394)), high: span(G.hop, h(j, 8, 394)), spin: 2, turn: 6.283 * h(j, 9, 394), pale: h(j, 10, 394), slab: slabOf(x + PAGE.w / 2, PAGE.h / 2 - y), chunk: true, floor: true })
  }
  return out
}
// What the slam throws: pieces all round the feet that stay where they fall.
""")
open(p,'w').write(s)
# ---------- index.ts
p='src/arena/wounds/index.ts'; s=load(p)
s=rep(s,"const FLOOR_TOP = [1.02, 1.01, 0.98] as const, FLOOR_SIDE = 1, FLOOR_UNDER = 0.6","const FLOOR_TOP = [1.02, 1.01, 0.98] as const")
i=s.index("  const lowBox = keep(pieceGeometry())"); j=s.index("\n",s.index("  { const nor = lowBox.getAttribute('normal')"))
s=s[:i]+"  // (low.ts: a ragged outline, a broken grey side that takes the room's light, a worn rim)\n  const lowBox = keep(lowGeometry())"+s[j:]
s=rep(s,"import { SMOKE, smokeMesh, smokeNow, smokeOn } from './smoke'","import { SMOKE, smokeMesh, smokeNow, smokeOn } from './smoke'\nimport { lowGeometry } from './low'")
s=rep(s,"slamHalt, slamNear, slamPlates,","slamGrit, slamHalt, slamNear, slamPlates,")
s=rep(s,"    for (const l of slamNear(foot)) rafts[l.slab]!.lumps.push(l)\n","    for (const l of slamNear(foot)) rafts[l.slab]!.lumps.push(l)\n    for (const l of slamGrit(foot)) rafts[l.slab]!.lumps.push(l)\n")
s=rep(s,"thin = l.size * Math.max(0.22, Math.min(0.4, l.flat * 0.5))","thin = l.size * (l.thick ?? Math.max(0.22, Math.min(0.4, l.flat * 0.5)))")
# the darker band beside a torn crack
s=rep(s,"""    band(raft.marks, c.pts, 0.3, 1, [...SOOT, dark], life)
""","""    // (The sheet critic on sheet 75a: "a darker band 3 to 5 px beside each", at 1920 under the close lens: under half a page px.) The floor's skin is bruised beside the crack: a faint
    // dark band on its side toward the room's light, where the crack is wide enough to have one.
    band(raft.marks, c.pts.map((p) => ({ x: p.x - 0.5 * p.w - 0.25, y: p.y + 0.45 * p.w + 0.2, w: 0.9, a: p.w > 0.5 ? 1 : 0 })), 0.28, 1, [...SOOT, 0.3 * dark], life)
    band(raft.marks, c.pts, 0.3, 1, [...SOOT, dark], life)
""")
# the flecks beside the trench: marked for the low lens
a="      const life = [a.born + 1, 1, 0, 0], colour = [...SOOT, 0.95]"
s=rep(s,a,"      // (their fourth number, -7, marks them as flecks for the mark stuff: it changes nothing from above; under a low lens they are torn to soot, stuff.ts)\n      const life = [a.born + 1, 1, 0, -7], colour = [...SOOT, 0.95]")
s=rep(s,"    now.night.value = roomLightNow()\n","    now.night.value = roomLightNow()\n    now.low.value = upright > 0 ? 1 : 0\n")
open(p,'w').write(s)
# ---------- stuff.ts
p='src/arena/wounds/stuff.ts'; s=load(p)
s=rep(s,"hot: { value: 0 }, front: { value: 1e9 },","hot: { value: 0 }, low: { value: 0 }, front: { value: 1e9 },")
s=rep(s,"uniform float uSeam;\nuniform vec4 uBurnt;\nuniform float uBurntAt;\nuniform float uCool;\nuniform float uHeat;\nuniform float uAfter;\nuniform float uBeam;\nuniform float uHot;\nuniform float uLipFrom;","uniform float uSeam;\nuniform float uLow;\nuniform vec4 uBurnt;\nuniform float uBurntAt;\nuniform float uCool;\nuniform float uHeat;\nuniform float uAfter;\nuniform float uBeam;\nuniform float uHot;\nuniform float uLipFrom;")
s=rep(s,"""  // A cooling time below nothing marks a stain: it has no heat and ends in flecks.
  float heat = vLife.w + ( 1.0 - vLife.w ) * exp( -age / max( 1e-3, vLife.y ) );""","""  // A cooling time below nothing marks a stain: it has no heat and ends in flecks.
  // (a fleck beside the trench carries -7 as its fourth number: it has no heat to keep)
  float fleck = step( vLife.w, -6.5 );
  float heat = max( vLife.w, 0.0 ) + ( 1.0 - max( vLife.w, 0.0 ) ) * exp( -age / max( 1e-3, vLife.y ) );""")
s=rep(s,"""  float a = vCol.a;
  float dayCap = 0.54;""","""  float a = vCol.a;
  // (The sheet critic on sheet 76a, 2:13 AM MT, December 2: under a low lens the black flecks beside the first beam's trench read as flat black kites, 70 to 200 px long at 960.
  // "In a low lens no single mark longer than 60 px at 960 and none darker than the floor by more than 45 levels"; "they lie IN the floor (scorch, soot)"; from above 0 px changed.)
  // Under a low lens (uLow, the arena's `upright` over nothing) a fleck is soot in the floor's grain: torn across into short pieces, its sides ragged, its ends soft, thin.
  if ( fleck > 0.5 && uLow > 0.5 ) {
    float grain = 0.55 * wNoise( vP * 0.8 + 31.0 ) + 0.45 * wNoise( vP * 2.3 + 5.0 );
    float pieces = smoothstep( 0.36, 0.56, wNoise( vP * 0.17 + 17.0 ) );
    a = 0.3 * smoothstep( 0.3, 0.75, vCol.a * 0.95 + 0.9 * ( grain - 0.5 ) ) * pieces;
  }
  float dayCap = 0.54;""")
# uniform for the mark stuff
m=re.search(r"uSeam: now\.seam, ", s); assert len(re.findall(r"uSeam: now\.seam, ", s))>=1
n=len(re.findall(r"uMap: slabMap, uSlab: \{ value: slab \+ 1 \}, uSeam: now\.seam, ", s)); assert n==1, n
s=s.replace("uMap: slabMap, uSlab: { value: slab + 1 }, uSeam: now.seam, ","uMap: slabMap, uSlab: { value: slab + 1 }, uSeam: now.seam, uLow: now.low, ")
open(p,'w').write(s)
print('ok')
