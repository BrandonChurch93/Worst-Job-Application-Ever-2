# spiral round 4, fifth part: on the slow run the fire's true light stands lower over the ball (critic 14:20Z: the cream haze on the clear trough floor over him). usage: p_sp19.py TREE HIGH LIGHT (files at round 4)
import sys
T,HI,LI=sys.argv[1:4]; L=T+'/src/table/real/lights/pinfx.ts'; C=T+'/src/table/pinfx.ts'
s=open(L).read(); c=open(C).read()
def rep(txt,old,new,n=1):
    assert txt.count(old)==n,(txt.count(old),old[:90]); return txt.replace(old,new)
s=rep(s,"ctx.light({ x: v[5]!, y: v[6]!, z: v[7]! + FIRE.lightHigh * BALL, colour: steel ?","ctx.light({ x: v[5]!, y: v[6]!, z: v[7]! + FIRE.lightHigh * BALL * (1 - (1 - RIDE.slowBody.high) * slowK), colour: steel ?")
c=rep(c,"slowBody: { pool: 0.45, light: 0.5,","slowBody: { high: %s, pool: 0.45, light: %s,"%(HI,LI))
c=rep(c,"are lowered (`light`, `pool`: the share left), so","are lowered (`light`, `pool`: the share left) and the light stands lower over the ball (`high`: the share of its height left), for the clear floor of the trough over him takes it as a cream haze, so")
open(L,'w').write(s); open(C,'w').write(c); print('patched',T,HI,LI)
