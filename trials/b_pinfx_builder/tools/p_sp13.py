# spiral round 3d: the tail keeps its slow-run length while the film eases back to speed; pale root holds through the ease; tongues a little apart again. usage: p_sp13.py TREE (files at sp12)
import sys
T=sys.argv[1]; L=T+'/src/table/real/lights/pinfx.ts'; C=T+'/src/table/pinfx.ts'
s=open(L).read(); c=open(C).read()
def rep(txt,old,new,n=1):
    assert txt.count(old)==n,(txt.count(old),old[:90]); return txt.replace(old,new)
s=rep(s,"      const slowRun = Math.min(1, 2 * (1 - rate))\n      // On the slow run the tongues lie along","      const slowRun = Math.min(1, 2 * (1 - rate))\n      // While the film eases back to speed the tail keeps the size it had on the slow run, and grows only over the last of the ease.\n      const easeUp = Math.min(1, Math.max(0, (rate - RIDE.slowHold[0]) / (RIDE.slowHold[1] - RIDE.slowHold[0])))\n      const paced = Math.min(rate, 0.5) + (rate - Math.min(rate, 0.5)) * easeUp * easeUp * (3 - 2 * easeUp)\n      // On the slow run the tongues lie along")
s=rep(s,"* BALL * grow * Math.pow(rate, RIDE.slowLong)\n","* BALL * grow * Math.pow(paced, RIDE.slowLong)\n")
s=rep(s,"* (0.7 + 0.3 * grow) * Math.pow(rate, RIDE.slowWide), a01, chance(key, 216), 16,","* (0.7 + 0.3 * grow) * Math.pow(paced, RIDE.slowWide), a01, chance(key, 216), 16,")
s=rep(s,"    float rootK = slow16 * (1.0 - smoothstep(","    float rootK = min(1.0, slow16 * 2.5) * (1.0 - smoothstep(")
c=rep(c,"slowLong: 0.95,","slowLong: 1.15,")
c=rep(c,"slowEdge: [0.35, 0.4],","slowEdge: [0.45, 0.4],")
c=rep(c,"slowFlat: 0,","slowFlat: 0.5, slowHold: [0.72, 1],")
open(L,'w').write(s); open(C,'w').write(c); print('patched',T)
