import re,sys
L='clean/src/table/real/lights/pinfx.ts'; C='clean/src/table/pinfx.ts'
s=open(L).read(); c=open(C).read()
def rep(src,old,new,cnt=1):
    assert src.count(old)==cnt,(src.count(old),old[:80])
    return src.replace(old,new)
# ---- consts
c=rep(c,"crownLean: 0.6,","crownLean: 0.7, crownGo: [2, 10, 4, 16], crownFade: [7, 1, 1.5], crownSweep: [0.55, 1.5, 0.6], crownOff: [[-0.38, 1.1, 0.24], [0.58, 0.72, 0.2], [-0.02, 0.5, 0.17], [-0.95, 0.6, 0.15]], crownPale: [0.05, 0.1, 0.92, 3.5, 0.3, 0.6, 1.6, 1.5, 0.85], crownFine: [26, 1.7, 0.53, 0.61, 0.8, 3, 0.4],")
c=rep(c,"[-0.02, 0.1, 0.64, 0.3, -0.2, 0, 0.93]","[-0.02, 0.1, 0.5, 0.27, -0.2, 0, 0.93]")
c=rep(c,"crownTone: [0.12, 0.36, 0.42, 0.1, 0.5]","crownTone: [0.3, 0.42, 0.4, 0.1, 0.5]")
c=rep(c,"crownRed: [0.1, 1.2, 0.38, 0.5, 0.5, 1, 1.6, 0.3]","crownRed: [0.08, 0.6, 0.38, 0.5, 0.5, 1, 1.6, 0.3]")
c=rep(c,"crownVein: [7, 1.4, 0.9, 0.6, 0.45, 0.62, 0.5]","crownVein: [7, 1.4, 0.9, 0.6, 0.45, 0.62, 0.22]")
c=rep(c,"crownTear: [22, 1, 13, 0.6, 2, 3]","crownTear: [22, 0.5, 13, 0.6, 2, 3]")
c=rep(c,"fan: 0.45, wide: 0.016, long: 0.006, apart: 0.015, from: [0.6, 0.9] }","fan: 0.45, wide: 0.016, long: 0.006, apart: 0.015, from: [0.6, 0.9], tips: [1, 3, 4, 6, 7], low: [0, 2, 5, 8], tipAt: 0.8, speed: [0.8, 2.4], curl: 5, reach: 2.9, drag: [0.03, 0.5], streak: 0.004 }")
open(C,'w').write(c)
# ---- shader: sweep
s=rep(s,"""    float n1 = fbm(p * 2.4 - flow * uTime * ${CALM.crownFlow[0]!.toFixed(2)} + seed * 13.0);
    float n2 = fbm(p * 8.0 - flow * uTime * ${CALM.crownFlow[1]!.toFixed(2)} + seed * 29.0);""",
"""    // A ball that moves (vQ.w: how fast, 0 to 1): its fire is drawn out along the way it came, so it is as soft as the smeared world round it and no crisp shape on a moving ball.
    float swift = clamp(vQ.w, 0.0, 1.0);
    vec2 back = vec2(sin(lean * ${CALM.crownSweep[1]!.toFixed(2)}), cos(lean * ${CALM.crownSweep[1]!.toFixed(2)}));
    vec2 ps = p - back * dot(p, back) * ${CALM.crownSweep[0]!.toFixed(2)} * swift;
    float n1 = fbm(ps * 2.4 - flow * uTime * ${CALM.crownFlow[0]!.toFixed(2)} + seed * 13.0);
    float n2 = fbm(ps * 8.0 - flow * uTime * ${CALM.crownFlow[1]!.toFixed(2)} + seed * 29.0);""")
s=rep(s,"float n4 = fbm(p * ${CALM.crownTear[2]!.toFixed(1)} - flow","float n4 = fbm(ps * ${CALM.crownTear[2]!.toFixed(1)} - flow")
s=rep(s,"float n3 = fbm(p * ${CALM.crownTear[0]!.toFixed(1)} - flow","float n3 = fbm(ps * ${CALM.crownTear[0]!.toFixed(1)} - flow")
s=rep(s,"dens -= (n3 - 0.5) * ${CALM.crownTear[1]!.toFixed(2)} * (1.0 - smoothstep(0.4, 1.6, dens));","dens -= (n3 - 0.5) * ${CALM.crownTear[1]!.toFixed(2)} * (1.0 - ${CALM.crownSweep[2]!.toFixed(2)} * swift) * (1.0 - smoothstep(0.4, 1.6, dens));")
# torn-off tongues, before 'float sd = best.x;'
torn="""    // A ball that moves leaves a few tongues behind on the line it came along: each torn off a tall flame's tip, drawn out along that line, shrinking, gone inside three film frames.
${CALM.crownOff.map((o, k) => `    {
      float tu = uTime * 20.0 + ${(k * 0.37 + 0.11).toFixed(2)} + seed;
      float uj = fract(tu);
      float hj = fb1(vec2(floor(tu) * 7.3 + ${(k * 3.1).toFixed(1)}, seed * 5.0));
      vec2 from = vec2(sin(${o[0]!.toFixed(3)} + lean * 0.5), cos(${o[0]!.toFixed(3)} + lean * 0.5)) * ${(0.96 + o[1]! * 0.6).toFixed(3)} + back * ${(o[1]! * 0.35).toFixed(3)};
      vec2 gj = p - from - back * (0.2 + (0.7 + 0.6 * hj) * uj) * swift;
      float big = ${o[2]!.toFixed(3)} * (1.0 - uj * uj) * (0.7 + 0.6 * hj) * smoothstep(0.0, 0.5, swift);
      float cj = dot(gj, vec2(back.y, -back.x));
      float tsd = big - length(vec2(dot(gj, back) * 0.4, cj));
      if (tsd > best.x) best = vec4(tsd, 0.55 + 0.3 * uj, cj / max(big, 0.02), 1.0);
    }`).join('\\n')}
    float sd = best.x;"""
s=rep(s,"    float sd = best.x;\n    float al = clamp(min(best.y, hot), 0.0, 1.4);",torn+"\n    float al = clamp(min(best.y, hot), 0.0, 1.4);")
# torn-off tongues need 'back' and 'swift' before: move their definition up
s=rep(s,"""    // A ball that moves (vQ.w: how fast, 0 to 1): its fire is drawn out along the way it came, so it is as soft as the smeared world round it and no crisp shape on a moving ball.
    float swift = clamp(vQ.w, 0.0, 1.0);
    vec2 back = vec2(sin(lean * ${CALM.crownSweep[1]!.toFixed(2)}), cos(lean * ${CALM.crownSweep[1]!.toFixed(2)}));
""","")
s=rep(s,"    float lean = vQ.z;\n    vec4 best = vec4(-9.0, 0.0, 0.0, 0.0);","""    float lean = vQ.z;
    // A ball that moves (vQ.w: how fast, 0 to 1): its fire is drawn out along the way it came, so it is as soft as the smeared world round it and no crisp shape on a moving ball.
    float swift = clamp(vQ.w, 0.0, 1.0);
    vec2 back = vec2(sin(lean * ${CALM.crownSweep[1]!.toFixed(2)}), cos(lean * ${CALM.crownSweep[1]!.toFixed(2)}));
    vec4 best = vec4(-9.0, 0.0, 0.0, 0.0);""")
# edge
s=rep(s,"    float fa = pow(smoothstep(0.0, ${CALM.crownEdge.toFixed(2)}, dens), ${CALM.crownSoft.toFixed(2)});",
"""    // The outline fades over a few film pixels wherever it runs, however steep the fire's own edge is there: no step and no tooth. On a ball that moves it fades over more.
    float perPx = length(vec2(dFdx(dens), dFdy(dens))) / max(length(vec2(dFdx(p.x), dFdy(p.x))), 0.000001) / (max(vBig, 0.05) * 270.0);
    float ew = max(${CALM.crownEdge.toFixed(2)}, min(perPx * ${CALM.crownFade[0]!.toFixed(1)} * (1.0 + ${CALM.crownFade[1]!.toFixed(2)} * swift), ${CALM.crownFade[2]!.toFixed(2)}));
    float fa = pow(smoothstep(0.0, ew, dens), ${CALM.crownSoft.toFixed(2)});""")
# streams
old_stream_start="    float sn = fbm(vec2(dot(p, across) * ${CALM.crownStream[0]!.toFixed(2)}"
i=s.index(old_stream_start); j=s.index("    heat = clamp(heat, 0.0, 1.0);",i)
new_stream="""    float sa = dot(p, across) + (n1 - 0.5) * ${CALM.crownStream[2]!.toFixed(2)} * (0.3 + al) / ${CALM.crownStream[0]!.toFixed(2)};
    float sl = dot(p, flow);
    float sn = fbm(vec2(sa * ${CALM.crownStream[0]!.toFixed(2)} + seed * 13.0 + 31.0, sl * ${CALM.crownStream[1]!.toFixed(2)} - uTime * ${CALM.crownStream[3]!.toFixed(2)}));
    // No two streams a width or a brightness: broad ones and fine ones, in groups that are bright here and faint there; they part as they climb, and the brightest start at the rim.
    float sf = fbm(vec2(sa * ${CALM.crownFine[0]!.toFixed(2)} + seed * 5.0 + 7.0, sl * ${CALM.crownFine[1]!.toFixed(2)} - uTime * ${CALM.crownStream[3]!.toFixed(2)}));
    float sb = fbm(vec2(sa * ${CALM.crownFine[5]!.toFixed(2)} + seed * 3.0 + 11.0, sl * ${CALM.crownFine[6]!.toFixed(2)} - uTime * 0.3));
    float stream = max(smoothstep(${CALM.crownStream[4]!.toFixed(2)}, ${CALM.crownStream[5]!.toFixed(2)}, sn) * (0.35 + 1.3 * sb), smoothstep(${CALM.crownFine[2]!.toFixed(2)}, ${CALM.crownFine[3]!.toFixed(2)}, sf) * ${CALM.crownFine[4]!.toFixed(2)} * (1.65 - 1.3 * sb));
    heat += ${CALM.crownStream[6]!.toFixed(2)} * stream * (1.0 - smoothstep(${CALM.crownStream[7]!.toFixed(2)}, ${CALM.crownStream[8]!.toFixed(2)}, al)) * (1.0 + 0.5 * (1.0 - smoothstep(0.0, 0.25, al))) * smoothstep(0.3, 0.9, dens);
"""
s=s[:i]+new_stream+s[j:]
# pale heart at the rim
old_white_i=s.index("    // The warm glow round the fire: added light, falling off from the flames' edge.")
pale="""    // The pale yellow-white heart of the fire hugs the rim of the glass: a band of uneven reach under the dense flames, broken where the fire is thin. Never a ring: it is there only where fire stands above it.
    float rimN = fbm(vec2(phiP * ${CALM.crownPale[3]!.toFixed(2)} + seed * 9.0, uTime * 1.5));
    float reach = ${CALM.crownPale[0]!.toFixed(3)} + ${CALM.crownPale[1]!.toFixed(3)} * smoothstep(${CALM.crownPale[4]!.toFixed(2)}, ${CALM.crownPale[5]!.toFixed(2)}, rimN);
    float pale = (1.0 - smoothstep(0.04 + reach * 0.5, 0.04 + reach, rad)) * smoothstep(0.5, 1.2, dens) * ends * (1.0 - notch) * smoothstep(${(CALM.crownPale[4]! - 0.12).toFixed(2)}, ${CALM.crownPale[4]!.toFixed(2)}, rimN) * (1.0 - best.w);
    fc = mix(fc, vec3(${CALM.crownPale[6]!.toFixed(2)}, ${CALM.crownPale[7]!.toFixed(2)}, ${CALM.crownPale[8]!.toFixed(2)}), ${CALM.crownPale[2]!.toFixed(2)} * pale);
"""
s=s[:old_white_i]+pale+s[old_white_i:]
open(L,'w').write(s)
print('ok')
