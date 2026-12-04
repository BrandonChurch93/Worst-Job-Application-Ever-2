R='/home/user/workspace/pin741/'
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
def line(path, prefix, new):
    ls=open(R+path).read().split('\n'); hit=[i for i,l in enumerate(ls) if l.startswith(prefix)]; assert len(hit)==1, (prefix, len(hit))
    ls[hit[0]]=new; open(R+path,'w').write('\n'.join(ls))
# seats round the ball and a little down its sides, heights uneven with two tall tongues, three licks
s=open(R+C).read(); i=s.index('crown: [['); j=s.index(', crownOut:', i)
s=s[:i]+"crown: [[-1.28, -0.2, 0.5, 0.16, 0.25, 0, 1], [-0.95, -0.1, 0.8, 0.2, 0.2, 0, 0.94], [-0.62, 0.2, 1.2, 0.25, -0.15, 0, 1], [-0.3, -0.2, 0.6, 0.18, 0.22, 0, 0.93], [0.02, 0.12, 1.7, 0.28, -0.2, 0, 1], [0.36, -0.2, 0.75, 0.2, 0.1, 0, 1], [0.7, 0.2, 1.3, 0.25, -0.2, 0, 0.95], [1.0, -0.05, 0.6, 0.18, 0.15, 0, 1], [1.3, 0.2, 0.45, 0.15, -0.2, 0, 1]]"+s[j:]
open(R+C,'w').write(s)
sub(C, "crownGaps: [-0.2, 0.56], crownRim: [0.14, 0.26, 0.85, 1.37]", "crownGaps: [-0.46, 0.53], crownRim: [0.14, 0.26, 1.15, 1.6], crownBarb: [0.38, 4.5, 4]")
sub(C, "wash: 0.15, washBack: 0.3", "wash: 0.15, washBack: 0.3") if False else None
s=open(R+C).read(); assert s.count(", pool: 0.6, trail:")==1; open(R+C,'w').write(s.replace(", pool: 0.6, trail:", ", pool: 0.35, trail:"))
# side tongues: the flame's edge runs out as it climbs and drops back in, another phase on each side
sub(L, "  float wa = wide * pow(1.0 - ac, 0.7) * (1.0 + ${CALM.crownFoot.toFixed(2)} * (1.0 - smoothstep(0.0, 0.3, ac)));\n",
       "  float wa = wide * pow(1.0 - ac, 0.7) * (1.0 + ${CALM.crownFoot.toFixed(2)} * (1.0 - smoothstep(0.0, 0.3, ac)));\n  // Side tongues: the edge runs out as it climbs and drops back in, at another height on each side, climbing with the fire.\n  wa *= 1.0 + ${CALM.crownBarb[0]!.toFixed(2)} * (fract(ac * ${CALM.crownBarb[1]!.toFixed(1)} - uTime * ${CALM.crownBarb[2]!.toFixed(1)} + id * 0.71 + 0.5 * step(0.0, b) + 1.5 * fbm(vec2(id * 3.1, ac * 1.5))) - 0.35) * smoothstep(0.08, 0.3, ac) * (1.0 - smoothstep(0.8, 1.0, ac));\n")
# licks: a round tongue over the rim, deepest in the flame's middle, breathing
sub(L, "    inTo = min(inTo, mix(1.0, ${c[6]!.toFixed(3)}, smoothstep(0.06, 0.24, one.x) * (1.0 - one.w)));`).join('\\n')}",
       "    inTo = min(inTo, 1.0 - ${(1 - c[6]!).toFixed(3)} * (0.6 + 0.8 * fbm(vec2(uTime * 9.0, ${(k * 3.7 + 0.5).toFixed(1)} + seed))) * max(0.0, 1.0 - pow(one.z + (fbm(vec2(uTime * 7.0, ${(k * 5.1 + 2.5).toFixed(1)} + seed)) - 0.5) * 0.4, 2.0) / 0.1) * step(one.y, 0.2) * (1.0 - one.w));`).join('\\n')}")
sub(L, "(n2 - 0.45) * ${CALM.crownTorn[1]!.toFixed(2)} * (0.25 + 0.75 * al);", "(n2 - 0.45) * ${CALM.crownTorn[1]!.toFixed(2)} * (0.3 + 0.3 * al);")
sub(L, "(1.0 - smoothstep(0.99, 1.01, rr)) * (1.0 - smoothstep(0.975, 0.995, inTo))", "(1.0 - smoothstep(0.99, 1.01, rr))")
sub(L, "    // Drawn a second time after the ball (steel 1): only what lies inside the outline of the glass, the feet of the tongues that lick over the rim.\n", "    // Drawn a second time after the ball (steel 1): only what lies inside the outline of the glass, where every foot fades out over a twentieth of the ball and two or three tongues lick a little further over the rim.\n    // A flame is thinnest at its tip: there it lets through what is behind it.\n    fa *= 1.0 - 0.88 * smoothstep(0.45, 1.0, al);\n")
line(L, "    float gap = smoothstep(0.52, 0.7, n2)", "    float gap = smoothstep(0.52, 0.7, n2) * smoothstep(0.25, 0.5, al) * (1.0 - smoothstep(0.55, 0.8, al));")
line(L, "    float heat = (0.42 + 0.58", "    float heart = (1.0 - smoothstep(0.1, 0.55, abs(best.z))) * (1.0 - smoothstep(0.08, 0.5, al)) * smoothstep(0.2, 0.9, dens);\n    float heat = (0.58 - 0.42 * smoothstep(0.3, 0.95, al)) * (0.75 + 0.5 * st) + 0.5 * heart * (0.25 + 1.5 * st) - 0.25 * gap * smoothstep(0.2, 0.6, dens);")
line(L, "    fc = mix(fc, vec3(${CALM.crownHeat[4]!", "    fc = mix(fc, vec3(${CALM.crownHeat[4]!.map((v) => v.toFixed(3)).join(', ')}), (1.0 - smoothstep(0.03, 0.14, al)) * heart * smoothstep(0.5, 0.72, st));")
sub(L, "    // Its heat is graded: it falls from the foot to the tip and from the middle to the edge, so the orange widens toward the tips, the upper third is orange to red, and no band of one width runs round it. Streaks run up inside; darker gaps stand between them.", "    // Its heat is graded: orange is the body, red the thin tips, and yellow only the heart, low in the middle of each flame, in streaks; white only in the strongest of them by the glass.")
