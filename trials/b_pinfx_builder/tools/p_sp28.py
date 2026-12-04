# round 7 on a tree that holds round 6 (sp27): the way he came over ONE ball of his way, the flame kept in the upper half of the picture, the body's sides hollow and its lumps of a set size. usage: p_sp28.py TREE
import sys
T=sys.argv[1]
def edit(path, reps):
    s=open(T+'/'+path).read()
    for a,b in reps:
        assert s.count(a)==1, (path, s.count(a), a[:70])
        s=s.replace(a,b)
    open(T+'/'+path,'w').write(s)
edit('src/table/pinfx.ts', [
  ("back: 2.5, morph: [0.08, 0.3]", "back: 1, low: 0.2, lump: [0.2, 0.12, 0.4], morph: [0.08, 0.3]"),
  ("room: [0.1, 1.2, 0.55]", "room: [0.1, 1.2, 0.4]"),
  ("pull: 0.6, rise: 0.22, root: 0.45", "pull: 0.6, rise: 0.6, root: 0.45"),
  ("wide: 0.9, taper: 1.1,", "wide: 0.9, taper: 1.6,"),
  ("edge: 0.3 }", "edge: 0.4 }"),
])
L='src/table/real/lights/pinfx.ts'
edit(L, [
  ("      vec2 q2 = normalize((length(b3.xy) > 0.0001 ? normalize(b3.xy) : vec2(0.0, 1.0)) * smoothstep(0.1, 0.5, length(b3)) + vec2(0.0, ${RIDE.slowBody.rise.toFixed(2)}));\n",
   "      // The body never hangs under the ball: what of the way he came points down the picture counts for little (RIDE.slowBody.low), and the fire's own lift is added, so the flame stays in the upper half and leans back from the way he goes.\n      vec2 d2 = (length(b3.xy) > 0.0001 ? normalize(b3.xy) : vec2(0.0, 1.0)) * smoothstep(0.1, 0.5, length(b3));\n      vec2 q2 = normalize(vec2(d2.x, max(d2.y, -${RIDE.slowBody.low.toFixed(2)}) + ${RIDE.slowBody.rise.toFixed(2)}));\n"),
  ("    float dens = 1.0 - abs(vw) - (n1 - 0.42) * (${RIDE.slowBody.tear[0]!.toFixed(2)} + ${RIDE.slowBody.tear[1]!.toFixed(2)} * t) - (n2 - 0.5) * ${RIDE.slowBody.tear[2]!.toFixed(2)} * (0.3 + 0.7 * t);\n",
   "    // How deep a place lies inside the body, in radii: its lumps are of a set size from foot to point (RIDE.slowBody.lump: the broad ones, the finer ones, the depth at which the body is at its full heat), and are gone only at the very point, so a side is never a ruled line and the thin point is cooler and thinner than the foot.\n    float lumpy = 1.0 - smoothstep(0.8, 1.0, t);\n    float deep = w - abs(v) - (n1 - 0.42) * ${(RIDE.slowBody.lump[0]! * 2).toFixed(2)} * lumpy - (n2 - 0.5) * ${(RIDE.slowBody.lump[1]! * 2).toFixed(2)} * lumpy;\n    float dens = deep / ${RIDE.slowBody.lump[2]!.toFixed(2)};\n"),
])
print('ok')
