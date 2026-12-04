# spiral round 3c: one body from behind too (narrower seat, no side splay, the tongues lie along the way he came and lean that way in the picture); embers die within a ball width of the fire. usage: p_sp12.py TREE (files at sp11)
import sys
T=sys.argv[1]; L=T+'/src/table/real/lights/pinfx.ts'; C=T+'/src/table/pinfx.ts'
s=open(L).read(); c=open(C).read()
def rep(txt,old,new,n=1):
    assert txt.count(old)==n,(txt.count(old),old[:90]); return txt.replace(old,new)
# the tongues lie along the chord to where he was, not along the tangent
old="""      along(path, 2 / TRACK.hz, B)
      const hl = Math.hypot(B[0] - P[0], B[1] - P[1]) || 1
      const hbx = (B[0] - P[0]) / hl
      const hby = (B[1] - P[1]) / hl
      const hbz = (B[2] - P[2]) / hl
      const slowRun = Math.min(1, 2 * (1 - rate))
"""
new="""      const slowRun = Math.min(1, 2 * (1 - rate))
      // On the slow run the tongues lie along the way he came round the bend, not straight behind him.
      along(path, 2 / TRACK.hz + (RIDE.slowBack - 2 / TRACK.hz) * slowRun, B)
      const hl = Math.hypot(B[0] - P[0], B[1] - P[1]) || 1
      const hbx = (B[0] - P[0]) / hl
      const hby = (B[1] - P[1]) / hl
      const hbz = (B[2] - P[2]) / hl
"""
s=rep(s,old,new)
s=rep(s,"        const fanned = RIDE.splay + RIDE.slowSplay * slowRun\n","        const fanned = RIDE.splay + RIDE.slowSplay * slowRun\n        const aside = RIDE.splay + RIDE.slowSplay * slowRun * RIDE.slowFlat\n")
s=rep(s,"        let ax = rx * fanned + hbx + (chance(key, 217) - 0.5) * 0.25 * -hby\n        let ay = ry * fanned + hby + (chance(key, 217) - 0.5) * 0.25 * hbx\n","        let ax = rx * aside + hbx + (chance(key, 217) - 0.5) * 0.25 * -hby\n        let ay = ry * aside + hby + (chance(key, 217) - 0.5) * 0.25 * hbx\n")
# the lean in the picture, from every side
old="  float oneWay = uSlow * step(15.5, aP.w)"
new="  ax = mix(ax, backS * full / max(length(backS), 0.0001), ${RIDE.slowLean.toFixed(2)} * uSlow * step(15.5, aP.w) * step(0.0001, length(backS)));\n  float oneWay = uSlow * step(15.5, aP.w)"
s=rep(s,old,new)
# 'seen' must be measured after the lean: move its line
old="""  float seen = full > 0.0001 ? length(ax - toEye * dot(ax, toEye)) / full : 1.0;
  ax += vec3(0.0, 1.0, 0.0) * full * uLean * (1.0 - seen) * (1.0 - round);
"""
assert s.count(old)==1
s=s.replace(old,"")
i=s.index("  ax = mix(ax, backS * full / max(length(backS), 0.0001)"); j=s.index("\n",i)+1
s=s[:j]+old+s[j:]
# embers die near the fire on the slow run
old="      put(2, P[0] + vx * age, P[1] + vy * age, zz, vx * FIRE.emberLong, vy * FIRE.emberLong, vz * FIRE.emberLong, wide, a01, chance(key, 37), 2, Math.max(level, smoulder), steel, 0)\n"
new="""      // On a run the film shows slowly an ember is gone before it is far from the fire.
      const slowAt = ball === 0 && rideNow > 0 ? Math.min(1, 2 * (1 - rate)) : 0
      const nearBy = slowAt > 0 ? 1 - slowAt * Math.min(1, Math.max(0, (Math.hypot(P[0] + vx * age - path[0]!, P[1] + vy * age - path[1]!, zz - path[2]!) / BALL - RIDE.slowGone[0]) / (RIDE.slowGone[1] - RIDE.slowGone[0]))) : 1
      if (nearBy <= 0) continue
      put(2, P[0] + vx * age, P[1] + vy * age, zz, vx * FIRE.emberLong, vy * FIRE.emberLong, vz * FIRE.emberLong, wide * (0.4 + 0.6 * nearBy), a01, chance(key, 37), 2, Math.max(level, smoulder) * nearBy, steel, 0)
"""
s=rep(s,old,new)
old="        put(6, P[0] + vx * age, P[1] + vy * age, P[2] + vz * age, vx * FIRE.emberLong + (B[0] - P[0]) * 0.3, vy * FIRE.emberLong + (B[1] - P[1]) * 0.3, vz * FIRE.emberLong + (B[2] - P[2]) * 0.3, FIRE.emberWide * BALL * (0.6 + 0.8 * chance(key, 227)), a01, chance(key, 228), 2, level * ride, 0, 0)\n"
new="""        const nearBy = 1 - slowRun * Math.min(1, Math.max(0, (Math.hypot(P[0] + vx * age - path[0]!, P[1] + vy * age - path[1]!, P[2] + vz * age - path[2]!) / BALL - RIDE.slowGone[0]) / (RIDE.slowGone[1] - RIDE.slowGone[0])))
        if (nearBy <= 0) continue
        put(6, P[0] + vx * age, P[1] + vy * age, P[2] + vz * age, vx * FIRE.emberLong + (B[0] - P[0]) * 0.3, vy * FIRE.emberLong + (B[1] - P[1]) * 0.3, vz * FIRE.emberLong + (B[2] - P[2]) * 0.3, FIRE.emberWide * BALL * (0.6 + 0.8 * chance(key, 227)) * (0.4 + 0.6 * nearBy), a01, chance(key, 228), 2, level * ride * nearBy, 0, 0)
"""
s=rep(s,old,new)
c=rep(c,"slowArc: 0.4,","slowArc: 0.6,")
c=rep(c,"slowBack: 0.12,","slowBack: 0.12, slowFlat: 0, slowLean: 0.5, slowGone: [1.2, 1.7],")
open(L,'w').write(s); open(C,'w').write(c); print('patched',T)
