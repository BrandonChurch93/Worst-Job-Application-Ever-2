R='/home/user/workspace/pin741/'
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
sub(C, "crownHeat: [[0.42, 0.03, 0.0],", "crownHeat: [[0.62, 0.045, 0.0],")
# where flames overlap the hotter one shows: the body of a tall flame behind the tip of a short one stays orange
sub(L, "    float inTo = 1.0;\n${CALM.crown.map(", "    float inTo = 1.0;\n    float hot = 2.0;\n    if (length(p) > 3.3 || (vQ.y > 0.5 && length(p) > 1.03)) discard;\n${CALM.crown.map(")
sub(L, "    if (one.x > best.x) best = one;\\n", "    if (one.x > best.x) best = one;\\n    hot = min(hot, mix(2.0, max(one.y, 0.0), smoothstep(0.0, 0.1, one.x) * (1.0 - one.w)));\\n")
sub(L, "    float al = clamp(best.y, 0.0, 1.4);", "    float al = clamp(min(best.y, hot), 0.0, 1.4);")
# the low fire between the flames is thin at the ball's sides: there the fire rises, it does not stand out from the glass
sub(L, "fbm(vec2(phiP * 3.0 + seed * 5.0, uTime * ${CALM.crownQuick[0]!.toFixed(1)}))) * ends;", "fbm(vec2(phiP * 3.0 + seed * 5.0, uTime * ${CALM.crownQuick[0]!.toFixed(1)}))) * ends * mix(1.0, 0.35, smoothstep(0.7, 1.3, abs(phiP)));")
sub(L, "- 0.25 * gap * smoothstep(0.2, 0.6, dens);", "- 0.25 * gap * heart;")
