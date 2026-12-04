# spiral round 4, fourth part: the pool of the fire's light laid on the floor is lowered on the slow run (critic 13:07Z, the glare under the ball). usage: p_sp18.py TREE (files at p_sp17)
import sys
T=sys.argv[1]; L=T+'/src/table/real/lights/pinfx.ts'; C=T+'/src/table/pinfx.ts'
s=open(L).read(); c=open(C).read()
def rep(txt,old,new,n=1):
    assert txt.count(old)==n,(txt.count(old),old[:90]); return txt.replace(old,new)
s=rep(s,"(1 + (COMET.pool - 1) * comet) * (1 + (RIDE.pool - 1) * ride), steel, ball, ride,","(1 + (COMET.pool - 1) * comet) * (1 + (RIDE.pool - 1) * ride) * (1 - (1 - RIDE.slowBody.pool) * (1 - slowLit) / (1 - RIDE.slowBody.light)), steel, ball, ride,")
c=rep(c,"slowBody: { light: 0.5,","slowBody: { pool: 0, light: 0.5,")
open(L,'w').write(s); open(C,'w').write(c); print('patched',T)
