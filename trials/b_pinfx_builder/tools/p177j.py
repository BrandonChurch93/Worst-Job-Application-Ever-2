# 177c second round: no speckled edge on a swift ball; the low fire along the rim orange (no yellow line round the ball); strokes a little less bent. usage: p177j.py TREE
import sys
T=sys.argv[1]; L=T+'/src/table/real/lights/pinfx.ts'; C=T+'/src/table/pinfx.ts'
s=open(L).read(); c=open(C).read()
def rep(txt,old,new,n=1):
    assert txt.count(old)==n,(txt.count(old),old[:90]); return txt.replace(old,new)
c=rep(c,"crownSweep: [0.55, 1.5, 0.6]","crownSweep: [0.55, 1.5, 1, 0.6]")
c=rep(c,"crownFade: [7, 1, 1.5, 1]","crownFade: [7, 1, 1.5, 1, 0.9]")
c=rep(c,"crownComb: [1.9, 0.42, 0.55, 1.1, 3.3, 2.7]","crownComb: [1.9, 0.34, 0.55, 1.1, 3.3, 2.7], crownLow: 0.6")
s=rep(s,"    float ew = max(${CALM.crownEdge.toFixed(2)}, min(","    float ew = max(${CALM.crownEdge.toFixed(2)} + ${CALM.crownFade[4]!.toFixed(2)} * swift, min(")
s=rep(s,"- (st - 0.5) * ${CALM.crownTorn[2]!.toFixed(2)} * (0.4 + 1.2 * rag) * (0.2 + al)","- (st - 0.5) * ${CALM.crownTorn[2]!.toFixed(2)} * (0.4 + 1.2 * rag) * (1.0 - ${CALM.crownSweep[3]!.toFixed(2)} * swift) * (0.2 + al)")
s=rep(s,"    dens -= (n4 - 0.5) * ${CALM.crownTear[3]!.toFixed(2)} * (1.5 - 1.1 * rag) * (0.25 + al);","    dens -= (n4 - 0.5) * ${CALM.crownTear[3]!.toFixed(2)} * (1.5 - 1.1 * rag) * (1.0 - ${CALM.crownSweep[3]!.toFixed(2)} * swift) * (0.25 + al);")
s=rep(s,"    if (hb - rad > best.x) { best = vec4(hb - rad, clamp(rad / 1.2, 0.0, 1.0), 0.5, 0.0); }","    if (hb - rad > best.x) { best = vec4(hb - rad, clamp(${CALM.crownLow.toFixed(2)} + rad / 1.2, 0.0, 1.0), 0.5, 0.0); }")
open(L,'w').write(s); open(C,'w').write(c); print('patched',T)
