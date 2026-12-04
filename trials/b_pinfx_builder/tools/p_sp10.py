# spiral round 3 (critic 11:32Z): a brush of parted tongues that reads from every side. usage: p_sp10.py TREE (files at sp9)
import sys
T=sys.argv[1]; L=T+'/src/table/real/lights/pinfx.ts'; C=T+'/src/table/pinfx.ts'
s=open(L).read(); c=open(C).read()
def rep(txt,old,new,n=1):
    assert txt.count(old)==n,(txt.count(old),old[:90]); return txt.replace(old,new)
# --- the tongues: fewer, slimmer, rooted over the back of the ball at unlike heights, fanned out from it
old="""        const phi = place * RIDE.hugArc
"""
new="""        // On a run the film shows slowly the tongues are a brush on the back of the ball: fewer and slimmer, rooted at unlike heights and fanned out from it, so they stand parted from whichever side the lens looks.
        if (chance(k, 219) < slowRun * RIDE.slowDrop) continue
        const phi = place * RIDE.hugArc * (1 - RIDE.slowArc * slowRun)
        const psi = slowRun * span(RIDE.slowLift, chance(k, 218))
        const fanned = RIDE.splay + RIDE.slowSplay * slowRun
"""
s=rep(s,old,new)
old="""        const rx = Math.cos(phi) * hbx - Math.sin(phi) * hby
        const ry = Math.cos(phi) * hby + Math.sin(phi) * hbx
"""
new="""        const rx = (Math.cos(phi) * hbx - Math.sin(phi) * hby) * Math.cos(psi)
        const ry = (Math.cos(phi) * hby + Math.sin(phi) * hbx) * Math.cos(psi)
        const rz = Math.sin(psi)
"""
s=rep(s,old,new)
s=rep(s,"        let ax = rx * RIDE.splay + hbx + (chance(key, 217) - 0.5) * 0.25 * -hby\n        let ay = ry * RIDE.splay + hby + (chance(key, 217) - 0.5) * 0.25 * hbx\n        let az = hbz + RIDE.rise + RIDE.slowRise * (1 - rate)\n",
"        let ax = rx * fanned + hbx + (chance(key, 217) - 0.5) * 0.25 * -hby\n        let ay = ry * fanned + hby + (chance(key, 217) - 0.5) * 0.25 * hbx\n        let az = hbz + RIDE.rise + RIDE.slowRise * (1 - rate) + rz * fanned\n")
s=rep(s,"put(5, P[0] + rx * RIDE.hugAt * BALL, P[1] + ry * RIDE.hugAt * BALL, P[2], ax, ay, az,","put(5, P[0] + rx * RIDE.hugAt * BALL, P[1] + ry * RIDE.hugAt * BALL, P[2] + rz * RIDE.hugAt * BALL, ax, ay, az,")
# --- the shader: no fill, no flat orange; a pale root at the glass; a dark edge never covers a bright middle
i=s.index("    // On the slow run the tongue is whole from its root to past its middle"); j=s.index("    float gaps = 0.0;\n    if (vQ.z > 0.5) {",i)
s=s[:i]+s[j:]
i=s.index("    // On the slow run no dark patch stands inside the body of the tail"); j=s.index("\n",s.index("    own = max(own, uSlow * (1.0 - step(0.5, vQ.z)) * ${RIDE.slowHeat",i))+1
s=s[:i]+s[j:]
i=s.index("    // On the slow run a tongue's edge is red, not brown, and thinner"); j=s.index("    float heat = clamp(max(own, line * 0.95), 0.0, 1.0);\n    rgb = ramp(uClear, mix(0.1, 0.04, step(0.5, vQ.z)) + 0.9 * heat) * a;",i)
k=s.index("\n",s.index("    rgb = ramp(uClear, mix(0.1, 0.04, step(0.5, vQ.z)) + 0.9 * heat) * a;",j))+1
new="""    float slow16 = uSlow * (1.0 - step(0.5, vQ.z));
    float heat = clamp(max(own, line * 0.95), 0.0, 1.0);
    // On the slow run the fire's root at the glass is pale yellow-white: for a little way out from the rim, further along the streaks, only where a tongue stands.
    float rootK = slow16 * (1.0 - smoothstep(${RIDE.slowRoot[0]!.toFixed(3)}, ${RIDE.slowRoot[1]!.toFixed(3)} * (0.4 + 1.2 * streak), out16)) * smoothstep(0.3, 0.75, dens);
    heat = max(heat, rootK);
    rgb = ramp(uClear, mix(0.1, 0.04, step(0.5, vQ.z)) + 0.9 * heat) * a;
    // And there a tongue's dark edge covers little: where it lies over another tongue's bright middle it leaves no dark shape inside the fire.
    a *= mix(1.0, ${RIDE.slowEdge[0]!.toFixed(2)} + ${(1).toFixed(2)} * smoothstep(0.05, ${RIDE.slowEdge[1]!.toFixed(2)}, heat), slow16);
    a = min(a, 1.0);
"""
s=s[:i]+new+s[k:]
s=rep(s,"mix(${RIDE.hugHot.toFixed(2)} + ${RIDE.slowRoot[0]!.toFixed(2)} * uSlow * (1.0 - smoothstep(0.0, ${RIDE.slowRoot[1]!.toFixed(2)}, y)), ${CALM.rimHot.toFixed(2)}, step(0.5, vQ.z)));","mix(${RIDE.hugHot.toFixed(2)}, ${CALM.rimHot.toFixed(2)}, step(0.5, vQ.z)));")
# --- the fire passes before a pane of glass that stands close before it
s=rep(s,"  float pull = min(uBall * ${RIDE.clearOf.toFixed(2)} * (1.0 - seen) * wireFire,","  float pull = min(uBall * max(${RIDE.clearOf.toFixed(2)} * (1.0 - seen), ${RIDE.slowPull.toFixed(2)} * uSlow) * wireFire,")
# --- the embers stay by the fire
s=rep(s,"        const life = RIDE.emberLife * (0.7 + 0.6 * chance(i, 221))\n","        const life = RIDE.emberLife * (0.7 + 0.6 * chance(i, 221)) * (1 - RIDE.slowNear[0] * Math.min(1, 2 * (1 - rate)))\n")
s=rep(s,"        const lag = age * RIDE.emberBack * (0.4 + 0.6 * chance(key, 225)) + 0.012\n","        const lag = age * RIDE.emberBack * (0.4 + 0.6 * chance(key, 225)) * (1 - RIDE.slowNear[1] * slowRun) + 0.012\n")
s=rep(s,"        const out = span(RIDE.emberOut, chance(key, 224)) * BALL * (1 - 0.6 * slowRun)\n","        const out = span(RIDE.emberOut, chance(key, 224)) * BALL * (1 - RIDE.slowNear[2] * slowRun)\n")
c=rep(c,"slowLong: 0.95, slowDrag: 1, slowTall: 0.8, slowCrown: 3.5, slowRise: 0.45, slowWide: 0.35, slowHeat: 0.36, slowBody: [0.5, 0.35, 0.75], slowEdge: [0.36, 0.4], slowRoot: [0.34, 0.3], slowFew: 0.72, slowTip: [0.8, 0.5], slowEmber: [0.5, 0.5, 0.3], slowUp: [0.5, 2.5] }",
"slowLong: 0.95, slowDrag: 1, slowTall: 0.8, slowCrown: 3.5, slowRise: 0.3, slowWide: 0.75, slowEdge: [0.35, 0.4], slowRoot: [0.01, 0.17], slowFew: 0.72, slowTip: [0.7, 0.4], slowEmber: [0.5, 0.5, 0.3], slowUp: [0.4, 1.5], slowDrop: 0.25, slowArc: 0.4, slowLift: [-0.3, 0.9], slowSplay: 0.4, slowPull: 0.9, slowNear: [0.3, 0.8, 0.75] }")
open(L,'w').write(s); open(C,'w').write(c); print('patched',T)
