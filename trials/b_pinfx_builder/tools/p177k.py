# stand, critic 11:59Z ask a: broad soft bands inside a tongue, no hair lines; fewer, larger tips with a softer edge. usage: p177k.py TREE (files at 177c)
import sys
T=sys.argv[1]; L=T+'/src/table/real/lights/pinfx.ts'; C=T+'/src/table/pinfx.ts'
s=open(L).read(); c=open(C).read()
def rep(txt,old,new,n=1):
    assert txt.count(old)==n,(txt.count(old),old[:90]); return txt.replace(old,new)
# a soft noise of two steps only: no fine grain
old="float fbm(vec2 p) {\n  float v = 0.5 * noise(p);\n"
assert s.count(old)>=1
s=s.replace(old,"// Two steps of noise only: broad and soft, no fine grain.\nfloat soft(vec2 p) { return 0.72 * noise(p) + 0.28 * noise(TURN * p * 2.07 + 11.3); }\n"+old)
s=rep(s,"    float n2 = fbm(ps * 8.0 - flow * uTime *","    float n2 = soft(ps * ${CALM.crownBand[2]!.toFixed(2)} - flow * uTime *")
s=rep(s,"    float qa = dot(p, across) + (fbm(p * ${CALM.crownComb[0]!.toFixed(2)} + seed * 23.0) - 0.5)","    float qa = dot(p, across) + (soft(p * ${CALM.crownComb[0]!.toFixed(2)} + seed * 23.0) - 0.5)")
s=rep(s,"    float st = fbm(vec2(qa * 11.0 + seed * 3.0, ql * 1.6 - uTime *","    float st = soft(vec2(qa * ${CALM.crownBand[0]!.toFixed(2)} + seed * 3.0, ql * ${CALM.crownBand[1]!.toFixed(2)} - uTime *")
s=rep(s,"    float n3 = fbm(ps * ${CALM.crownTear[0]!.toFixed(1)}","    float n3 = soft(ps * ${CALM.crownTear[0]!.toFixed(1)}")
s=rep(s,"    float vn = fbm(vec2(dot(p, across) * ${CALM.crownVein[0]!.toFixed(2)}","    float vn = soft(vec2(dot(p, across) * ${CALM.crownVein[0]!.toFixed(2)}")
s=rep(s,"    float sn = fbm(vec2(sa * ${CALM.crownStream[0]!.toFixed(2)}","    float sn = soft(vec2(sa * ${CALM.crownStream[0]!.toFixed(2)}")
import re
def setk(c,key,val):
    m=re.search(r"\b"+key+r": (\[[^\]]*\]|[-0-9.]+)",c); assert m,key
    return c[:m.start()]+key+": "+val+c[m.end():]
c=setk(c,'crownTorn','[1.6, 1.2, 1.0, 1]')
c=setk(c,'crownTear','[9, 0.3, 5, 0.6, 2, 3]')
c=setk(c,'crownVein','[4, 1.4, 0.9, 0.6, 0.45, 0.62, 0.22]')
c=setk(c,'crownStream','[5, 1, 0.4, 0.9, 0.48, 0.62, 0.48, 0.25, 0.68]')
c=setk(c,'crownFine','[19, 1.5, 0.56, 0.64, 0, 3, 0.4]')
c=setk(c,'crownFade','[10, 1, 2.2, 1, 0.9]')
c=setk(c,'crownEdge','0.4')
m=re.search(r"\bcrownEdge: ",c); c=c[:m.start()]+"crownBand: [4.5, 1, 5], "+c[m.start():]
open(L,'w').write(s); open(C,'w').write(c); print('patched',T)
