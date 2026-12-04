import re,sys
P='/home/user/workspace/wja-scratch/c8/wreck/heat/src/arena/wounds/plan.ts'
s=open('mine/plan.ts').read()
tip=open('theirs/plan.ts').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
def fn(src,name):
    m=re.search(r'^export function '+name+r'\(.*?^}\n',src,flags=re.S|re.M); assert m,name; return m.group(0)
# A. the switch, before WOUND's users: after the imports' last line
anchor="const h = (a: number, b: number, c: number): number => hash01(a, b, c)\n"
rep(anchor, anchor+'''
// (The Builder, 12:55 PM MT, December 2: "THE HEAT ALONE comes first ... Build it on the wiring helper's tip"; "THE SLAM'S REWORK stays out of the join until it is ruled on
// its own sheets".) ONE SWITCH for the slam's rework. Off: the slam's centre, its cracks, plates, chips and thrown pieces, the way a thrown piece is set down at the kept ground's
// edge, the way a crack bends round his rests and the plates round every hole are the code of join cb4be3a6, line for line (the functions named ...Join below and the
// branches marked with this switch); the rework's lines stay in this file and nothing draws them. On: the rework as it stood on the slam's own sheets (82w and after).
export const SLAM_REWORK: boolean = false
// The two groups of WOUND.slam the rework changed, with the numbers of join cb4be3a6 (read by slamCracks, slamFrontJoin and slamNearJoin while the switch is off).
const SLAM_JOIN = { near: { chips: 26, far: [68, 260], size: [6, 19], hair: 7, hairFrom: [70, 110], hairLong: [110, 280], hairWide: 3.2 }, front: { plates: 5, tries: 40, far: [100, 175], long: [42, 64], wide: [60, 98], thick: [12, 17], tip: [0.16, 0.36], apart: 82, fan: 3.1416 } } as const
''')
# C. wedgesOf
rep("    const low = long * Math.sin(free) + thick0 > WAY.low && inWay(","    const low = SLAM_REWORK && long * Math.sin(free) + thick0 > WAY.low && inWay(")
# D. rest
rep("  let skip = Math.floor(h(salt, Math.round(px), 415) * REST_SPREAD.places), first","  let skip = SLAM_REWORK ? Math.floor(h(salt, Math.round(px), 415) * REST_SPREAD.places) : 0, first")
rep("  const off = 14 + REST_SPREAD.off * h(salt, Math.round(py), 416)\n","  const off = SLAM_REWORK ? 14 + REST_SPREAD.off * h(salt, Math.round(py), 416) : 14\n")
rep("    if (inWay(lx(q.x), ly(q.y), REST_SPREAD.eye, CUE.TURN, false)) continue\n","    if (SLAM_REWORK && inWay(lx(q.x), ly(q.y), REST_SPREAD.eye, CUE.TURN, false)) continue\n")
# E. beside
rep("  if (!was.pts.some(P) && !now.pts.some(P)) return unknot(c, now)\n","  if (!was.pts.some(P) && !now.pts.some(P)) return SLAM_REWORK ? unknot(c, now) : [now]\n")
# G. SLAM_AT
rep("  return { x: feet[0]!.x, y: feet[0]!.y, frame: Math.min(...feet.map((o) => o.born)) }\n","  if (!SLAM_REWORK) return { x: feet.reduce((a, o) => a + o.x, 0) / feet.length, y: feet.reduce((a, o) => a + o.y, 0) / feet.length, frame: Math.min(...feet.map((o) => o.born)) }\n  return { x: feet[0]!.x, y: feet[0]!.y, frame: Math.min(...feet.map((o) => o.born)) }\n")
# H. slamCracks
rep("glow: S.glow, lip: true, wave: true }, S.edge, S.taper)","glow: S.glow, lip: true, ...(SLAM_REWORK ? { wave: true } : {}) }, S.edge, S.taper)")
hair=re.search(r"  // Fine dry cracks in the ground round the arrow, with no lava in them: the floor there is broken too\.\n  const at = slamHalt\(\)\n  if \(at\) \{\n    const N = S\.near\n.*?\n    \}\n  \}\n",tip,flags=re.S); assert hair
hairT=hair.group(0).replace("  const at = slamHalt()\n  if (at) {\n    const N = S.near\n","  const at = SLAM_REWORK ? null : slamHalt()\n  if (at) {\n    const N = SLAM_JOIN.near\n").replace("  // Fine dry cracks","  // (Join cb4be3a6, while the switch is off.) Fine dry cracks")
rep("  out.push(...slamNet())\n  return out.flatMap(beside)\n", hairT+"  if (SLAM_REWORK) out.push(...slamNet())\n  return out.flatMap(beside)\n")
# I. slamPlates
rep("      if (inBare(x, y, long * 0.5) || onSight(x, y, long * 0.6) || inWay(x, y, long * 0.6)) continue\n","      if (SLAM_REWORK && (inBare(x, y, long * 0.5) || onSight(x, y, long * 0.6) || inWay(x, y, long * 0.6))) continue\n")
# N. new lists
rep("export function slamTipped(hole: number): Wedge[] {\n","export function slamTipped(hole: number): Wedge[] {\n  if (!SLAM_REWORK) return []\n")
rep("export function slamChips(hole: number): Lump[] {\n","export function slamChips(hole: number): Lump[] {\n  if (!SLAM_REWORK) return []\n")
rep("export function slamGrit(hole: number): Lump[] {\n","export function slamGrit(hole: number): Lump[] {\n  if (!SLAM_REWORK) return []\n")
# J. slamFront, L. slamNear: the join's functions beside the rework's
for name in ('slamFront','slamNear'):
    t=fn(tip,name)
    t=t.replace('export function '+name+'(','function '+name+'Join(').replace('WOUND.slam.front','SLAM_JOIN.front').replace('WOUND.slam.near','SLAM_JOIN.near')
    assert 'SLAM_JOIN' in t
    mine=fn(s,name)
    head=mine.split('\n')[0]
    rep(head+'\n', head+'\n  if (!SLAM_REWORK) return '+name+'Join(hole)\n')
    rep(head+'\n', '// ('+name+' as on join cb4be3a6, line for line but for its name and where it reads its numbers: drawn while SLAM_REWORK is off.)\n'+t+head+'\n')
# M. slamRubble
rep("  }).filter((l) => !inBare(l.x, l.y, l.size / 2))\n","  }).filter((l) => !SLAM_REWORK || !inBare(l.x, l.y, l.size / 2))\n")
rep("    .filter((l) => ![0.4, 0.6, 0.8, 1].some(","    .filter((l) => !SLAM_REWORK || ![0.4, 0.6, 0.8, 1].some(")
open(P,'w').write(s); print('written',s.count('\n'),'lines; SLAM_REWORK uses',s.count('SLAM_REWORK'))
