# patch 177c: the critic's three mends of 10:16Z. usage: p177h.py TREE
import sys,re
T=sys.argv[1]
L=T+'/src/table/real/lights/pinfx.ts'; C=T+'/src/table/pinfx.ts'
s=open(L).read(); c=open(C).read()
def rep(txt,old,new,n=1):
    assert txt.count(old)==n,(txt.count(old),old[:80]); return txt.replace(old,new)
# ---- (a) the pale heart: patches under the tall flames only
i=s.index("    // The pale yellow-white heart of the fire hugs the rim of the glass"); j=s.index("    fc = mix(fc, vec3(${CALM.crownPale[6]!.toFixed(2)}",i)
new='''    // The pale yellow-white heart of the fire: a small dome at the glass under each tall flame, pointing up it and fingered by the streams. Nowhere else, so it is no band along the rim.
    float pale = 0.0;
${CALM.crownPaleAt.map((k) => { const f = CALM.crown[k]!; return `    {
      vec2 sk = vec2(sin(${f[0]!.toFixed(3)}), cos(${f[0]!.toFixed(3)})) * 0.96;
      float lk = lean * ${CALM.crownShare[0]!.toFixed(2)} + ${(f[1]! + CALM.crownOut * f[0]!).toFixed(3)};
      vec2 dk = vec2(sin(lk), cos(lk));
      vec2 gk = p - sk;
      float ak = dot(gk, dk);
      float ck = dot(gk, vec2(dk.y, -dk.x)) + (n1 - 0.5) * ${CALM.crownPale[3]!.toFixed(3)};
      float hk = ${CALM.crownPale[1]!.toFixed(3)} * (${CALM.crownPale[4]!.toFixed(2)} + ${CALM.crownPale[5]!.toFixed(2)} * stream);
      float wk = ${CALM.crownPale[0]!.toFixed(3)} * sqrt(max(0.0, 1.0 - pow(max(ak, 0.0) / hk, 2.0)));
      pale = max(pale, (1.0 - smoothstep(wk * 0.55, wk + 0.002, abs(ck))) * step(-0.1, ak) * step(ak, hk));
    }`}).join('\\n')}
    pale *= smoothstep(0.5, 1.2, dens) * (1.0 - best.w);
'''
s=s[:i]+new+s[j:]
c=rep(c,"crownPale: [0.02, 0.11, 0.85, 4.5, 0.52, 0.7, 1.55, 1.1, 0.32]","crownPale: [0.12, 0.21, 0.9, 0.05, 0.6, 0.8, 1.55, 1.1, 0.32], crownPaleAt: [3, 6]")
# ---- (b) the torn-off tongues: three, small, dying to red
c=rep(c,"crownOff: [[-0.38, 1.1, 0.2], [0.58, 0.72, 0.17], [-0.02, 0.5, 0.15], [-0.95, 0.6, 0.13]]","crownOff: [[-0.38, 1.1, 0.036], [0.58, 0.72, 0.033], [-0.02, 0.5, 0.03]]")
c=rep(c,"crownOffGo: [0.12, 0.5, 0.3, 0.5, 0.5, 0.4, 0.3]","crownOffGo: [0.1, 0.42, 0.3, 0.5, 0.5, 0.45, 0.6, 5]")
s=rep(s,"      if (tsd > best.x) best = vec4(tsd, ${CALM.crownOffGo[5]!.toFixed(2)} + ${CALM.crownOffGo[6]!.toFixed(2)} * uj, cj / max(big, 0.02), 1.0);","      tsd *= ${CALM.crownOffGo[7]!.toFixed(1)};\n      if (tsd > best.x) best = vec4(tsd, ${CALM.crownOffGo[5]!.toFixed(2)} + ${CALM.crownOffGo[6]!.toFixed(2)} * uj, cj / max(big, 0.02), 1.0);")
# ---- (c) the strokes: unlike lean and length, the outline's teeth unlike
s=rep(s,"    float st = fbm(vec2(dot(p, across) * 11.0 + seed * 3.0, dot(p, flow) * 1.6 - uTime * ${CALM.crownFlow[1]!.toFixed(2)}));",
'''    // No two alike: the fire's inner lines lean this way here and that way there, and are long in one stretch and short in the next.
    float qa = dot(p, across) + (fbm(p * ${CALM.crownComb[0]!.toFixed(2)} + seed * 23.0) - 0.5) * ${CALM.crownComb[1]!.toFixed(2)};
    float ql = dot(p, flow) * (${CALM.crownComb[2]!.toFixed(2)} + ${CALM.crownComb[3]!.toFixed(2)} * fb1(vec2(qa * ${CALM.crownComb[4]!.toFixed(2)} + seed * 37.0, 0.5)));
    float rag = smoothstep(0.35, 0.65, fbm(ps * ${CALM.crownComb[5]!.toFixed(2)} + seed * 61.0));
    float st = fbm(vec2(qa * 11.0 + seed * 3.0, ql * 1.6 - uTime * ${CALM.crownFlow[1]!.toFixed(2)}));''')
s=rep(s,"- (st - 0.5) * ${CALM.crownTorn[2]!.toFixed(2)} * (0.2 + al)","- (st - 0.5) * ${CALM.crownTorn[2]!.toFixed(2)} * (0.4 + 1.2 * rag) * (0.2 + al)")
s=rep(s,"    dens -= (n4 - 0.5) * ${CALM.crownTear[3]!.toFixed(2)} * (0.25 + al);","    dens -= (n4 - 0.5) * ${CALM.crownTear[3]!.toFixed(2)} * (1.5 - 1.1 * rag) * (0.25 + al);")
s=rep(s,"    dens -= (n3 - 0.5) * ${CALM.crownTear[1]!.toFixed(2)} * (1.0 - ${CALM.crownSweep[2]!.toFixed(2)} * swift)","    dens -= (n3 - 0.5) * ${CALM.crownTear[1]!.toFixed(2)} * (0.3 + 1.4 * rag) * (1.0 - ${CALM.crownSweep[2]!.toFixed(2)} * swift)")
s=rep(s,"    float sa = dot(p, across) + (n1 - 0.5) * ${CALM.crownStream[2]!.toFixed(2)}","    float sa = qa + (n1 - 0.5) * ${CALM.crownStream[2]!.toFixed(2)}")
s=rep(s,"    float sl = dot(p, flow);","    float sl = ql;")
c=rep(c,"crownPaleAt: [3, 6]","crownPaleAt: [3, 6], crownComb: [1.9, 0.42, 0.55, 1.1, 3.3, 2.7]")
c=rep(c,"crownTorn: [1.6, 1.2, 2.4, 1]","crownTorn: [1.6, 1.2, 1.5, 1]")
open(L,'w').write(s); open(C,'w').write(c); print('patched',T)
