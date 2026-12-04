# stand (critic 14:20Z c, d, e): the outer part of every tongue falls to nothing over more film pixels; no loose gap inside a tongue (the hole with a stepped edge); a ball that moves keeps few of its sparks, each along its own way and none drawn out level. usage: p177o.py TREE (files at 177n)
import sys
T=sys.argv[1]; L=T+'/src/table/real/lights/pinfx.ts'; C=T+'/src/table/pinfx.ts'
s=open(L).read(); c=open(C).read()
def rep(txt,old,new,n=1):
    assert txt.count(old)==n,(txt.count(old),old[:90]); return txt.replace(old,new)
c=rep(c,"crownFade: [10, 1, 2.2, 1, 0.9]","crownFade: [18, 1, 3.6, 1, 0.9]")
c=rep(c,"crownEdge: 0.4, crownSoft: 1,","crownEdge: 0.4, crownSoft: 1.5,")
c=rep(c,"crownLoose: [2.5, 0.5, 0.6, 0.68, 0.8]","crownLoose: [0, 0.5, 0.6, 0.68, 0.8]")
c=rep(c,"streak: 0.004, slows: 0.3 }","streak: 0.004, slows: 0.3, moving: [0.75, 0] }")
s=rep(s,"          const kk = key * 7 + j\n","          const kk = key * 7 + j\n          // A ball that moves keeps few of its sparks (K.moving[0]: the share it loses at full speed), and none of them is drawn out along its way (K.moving[1]: the share of that left): each leans along its own path.\n          if (chance(kk, 283) < K.moving[0]! * moving) continue\n")
s=rep(s,"      const sp = SPARKED.pic\n","      const sp = SPARKED.pic\n      const moving = Math.min(1, went / CALM.rimSpeed)\n      const streak = K.streak * (1 - (1 - K.moving[1]!) * moving)\n")
i=s.index("          put(2, sa[0]! + sp[3]! * qx"); j=s.index("\n",i); line=s[i:j]
assert line.count("K.streak")==3
s=s[:i]+line.replace("K.streak","streak")+s[j:]
open(L,'w').write(s); open(C,'w').write(c); print('patched',T)
