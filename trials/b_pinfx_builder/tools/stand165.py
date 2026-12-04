import re
R='/home/user/workspace/pin741/'
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
def between(path, a, b, new):
    s=open(R+path).read(); assert s.count(a)==1 and s.count(b)==1, (a[:50], s.count(a), b[:50], s.count(b))
    i=s.index(a); j=s.index(b); assert i<j
    open(R+path,'w').write(s[:i]+new+s[j:])
# ---- numbers
s=open(R+C).read()
def setc(name, val):
    global s
    m=re.search(r"\b"+name+r": (\[(?:[^\[\]]|\[[^\[\]]*\])*\]|[0-9.]+)", s); assert m, name
    s=s[:m.start()]+name+": "+val+s[m.end():]
setc('crown', "[[-1.25, -0.25, 0.4, 0.13, 0.25, 0, 1], [-0.98, -0.1, 0.75, 0.17, 0.2, 0, 0.93], [-0.66, 0.15, 0.5, 0.15, -0.15, 0, 1], [-0.38, -0.15, 1.0, 0.22, 0.22, 0, 1], [-0.05, 0.1, 0.6, 0.17, -0.2, 0, 0.93], [0.25, -0.1, 0.85, 0.2, 0.1, 0, 1], [0.58, 0.2, 0.5, 0.15, -0.2, 0, 0.94], [0.9, -0.05, 0.8, 0.18, 0.15, 0, 1], [1.22, 0.2, 0.4, 0.13, -0.2, 0, 1]]")
setc('crownTorn', "[1.6, 1.2, 2.4]")
setc('crownEdge', "[0.35, 0.8]")
setc('crownGlow', "[0, 0.14]")
setc('crownSmoke', "[0.1, 2.6, 0.3, 0.25, 1.5]")
setc('crownSmokeOf', "[[1, -0.3], [3, -0.12], [5, 0.2], [7, 0.35]]")
setc('crownGaps', "[] as number[]")
setc('crownRim', "[0.05, 0.16, 1.3, 1.75]")
setc('crownBarb', "[0.8, 1]")
assert s.count("crownBarb: [0.8, 1]")==1
s=s.replace("crownBarb: [0.8, 1]", "crownWob: [0.8, 1], crownTone: [0.25, 0.4, 0.3, 0.3, 0.6], crownHeart: [0.35, 0.3]")
old_doc_a="The feet keep their seats and touch their neighbours, the flames' edge is"
old_doc_b=" A second light, `washFront` (i"
i=s.index(old_doc_a); j=s.index(old_doc_b); assert s.count(old_doc_a)==1 and s.count(old_doc_b)==1
new_doc=("The feet keep their seats and touch their neighbours; each flame tapers to a point (`crownWob`: how far its sides wander as they climb, in its own half widths, and the power of its taper) and is broader at its foot by `crownFoot`; between the flames low fire runs along the rim (`crownRim`: its least height and how much more it may rise, in radii, and between which angles from the top it thins away to nothing, so the crown ends by thinning along the rim and not in a corner), so the channels between the flames reach down to it (`crownGaps`: further dark gaps down to the glass, none now). "
 "A flame is drawn by how deep a place lies inside it, not by an outline: it is see-through over the outer `crownEdge[0]` of that depth and its colour climbs from red at the edge to its body's colour at `crownEdge[1]`, so every tongue and tip wears a thin red rim, the channels between two flames are dark orange-red, and nothing is a flat fill. The heat runs through `crownHeat` (deep red, red-orange, orange, yellow, and white only by the glass) by `crownTone`: the heat of the edge, how much the body adds, how much of that the tip loses, how much the heart adds, and the share of white in the heart; the heart is yellow, narrow and low (`crownHeart`: its half width in the flame's own, and how far up the flame it reaches), and it starts above the foot, so the feet and the tongues that lick over the rim are red-orange. "
 "The tips sway and are torn (`crownTorn`: by large licks, by small notches and by streaks drawn out along the flame, which climb at `crownFlow` radii a second; `crownQuick`: how fast a flame's height and its sway change, so no two film frames are one picture); a side flame leans out from the glass by `crownOut` of its seat's angle, and the whole crown leans against the way of the ball, `crownLean` at the most. No glow is added round the fire (`crownGlow`: how strong, and how far it reaches in radii; on a bright table it read as a brown haze). "
 "From the tips of some flames soft grey smoke leaves (`crownSmoke`: its half width at the tip and its length in radii, how much it covers at the most, its grey, and how much wider it grows for each radius it climbs; `crownSmokeOf`: which flames, and how far each wisp drifts to the side as it rises): wide, see-through, torn softly, never a line, and never drawn over the glass.")
s=s[:i]+new_doc+s[j:]
open(R+C,'w').write(s)
# ---- shader
between(L, "// A side tongue's outline along a flame:", "// One flame of the crown on the standing ball", "")
between(L, "  float wa = wide * pow(1.0 - ac, 0.7) * (1.0 + ${CALM.crownFoot.toFixed(2)}", "  // A round foot and a pointed tip: no corner anywhere.\n",
 "  // Its sides wander as they climb, so no edge is a smooth line.\n  b -= (fbm(vec2(ac * 6.5 - uTime * ${(CALM.crownQuick[1]! * 1.7).toFixed(1)} + id * 7.7, id * 4.3)) - 0.5) * ${CALM.crownWob[0]!.toFixed(2)} * wide * smoothstep(0.05, 0.3, ac);\n  float wa = wide * pow(1.0 - ac, ${CALM.crownWob[1]!.toFixed(2)}) * (1.0 + ${CALM.crownFoot.toFixed(2)} * (1.0 - smoothstep(0.0, 0.3, ac)));\n")
sub(L, "    if (length(p) > 3.3 || (vQ.y > 0.5 && length(p) > 1.03)) discard;", "    if (length(p) > 4.8 || (vQ.y > 0.5 && length(p) > 1.03)) discard;")
sub(L, " * 0.45 * (1.0 - smoothstep(0.35, 0.8, al));\n    // Dark gaps down to the glass.", " * 0.45 * (1.0 - smoothstep(0.35, 0.8, al)) - (st - 0.5) * ${CALM.crownTorn[2]!.toFixed(2)} * (0.2 + al);\n    // Dark gaps down to the glass.")
between(L, "    float fa = smoothstep(-0.6 * ${CALM.crownEdge[1]!.toFixed(2)} * age,", "    float rr = length(p);\n", "    // Drawn by depth: see-through at the very edge, and the colour climbs from red at the edge to the body's inside.\n    float fa = smoothstep(0.0, ${CALM.crownEdge[0]!.toFixed(2)}, dens);\n    float depth = smoothstep(0.1, ${CALM.crownEdge[1]!.toFixed(2)}, dens);\n")
between(L, "    fa *= 1.0 - 0.88 * smoothstep(0.45, 1.0, al);\n", "    float lateK = step(0.5, steel);\n", "    fa *= 1.0 - 0.8 * smoothstep(0.5, 1.0, al);\n")
between(L, "    float gap = smoothstep(0.52, 0.7, n2) * smoothstep(0.25, 0.5, al)", "    heat = clamp(heat, 0.0, 1.0);\n",
 "    float heart = (1.0 - smoothstep(0.1, ${CALM.crownHeart[0]!.toFixed(2)}, abs(best.z))) * smoothstep(-0.02, 0.12, al) * (1.0 - smoothstep(0.08, ${CALM.crownHeart[1]!.toFixed(2)}, al)) * smoothstep(0.4, 1.2, dens);\n    float heat = ${CALM.crownTone[0]!.toFixed(2)} + depth * (${CALM.crownTone[1]!.toFixed(2)} - ${CALM.crownTone[2]!.toFixed(2)} * smoothstep(0.3, 0.95, al)) * (0.75 + 0.5 * st) + ${CALM.crownTone[3]!.toFixed(2)} * heart * (0.3 + 1.4 * st);\n")
sub(L, "(1.0 - smoothstep(0.03, 0.14, al)) * heart * smoothstep(0.5, 0.72, st));", "${CALM.crownTone[4]!.toFixed(2)} * (1.0 - smoothstep(0.1, 0.22, al)) * heart * smoothstep(0.5, 0.72, st));")
between(L, "    // Smoke: one thin grey thread out of the tip", "    float sm = 0.0;\n", "    // Smoke: soft grey wisps that leave the tips of some flames, widen as they climb and thin away. Never a line.\n")
between(L, "      float x = dot(g, vec2(su.y, -su.x)) - (fbm(vec2(h * 1.1", "    sm *= ${CALM.crownSmoke[2]!.toFixed(2)} * smoothstep(0.94, 1.0, rr);\n",
 "      float x = dot(g, vec2(su.y, -su.x)) - (fbm(vec2(h * 0.8 - uTime * 1.3 + id * 7.0, id * 3.0)) - 0.5) * 0.9 * smoothstep(0.0, 1.2, h);\n      float hw = ${CALM.crownSmoke[0]!.toFixed(3)} * (1.0 + ${CALM.crownSmoke[4]!.toFixed(2)} * max(h, 0.0));\n      float torn = fbm(vec2(x * 2.5 + id * 5.0, h * 1.2 - uTime * 1.6));\n      sm = max(sm, (1.0 - smoothstep(hw * 0.15, hw, abs(x))) * smoothstep(0.0, 0.35, h) * (1.0 - smoothstep(${(CALM.crownSmoke[1]! * 0.35).toFixed(2)}, ${CALM.crownSmoke[1]!.toFixed(2)}, h)) * smoothstep(0.25, 0.6, torn + 0.15));\n    }`).join('\\n')}\n    sm *= ${CALM.crownSmoke[2]!.toFixed(2)} * smoothstep(1.0, 1.1, rr) * (1.0 - lateK);\n")
