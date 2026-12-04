# spiral round 5: on the slow run the lamp before the ball stands higher (critic 13:07Z: the glare on the floor under the ball on 6636 was this lamp, MEASURED 15:45Z), and the fire's own light is at 0.2 (the cream haze on the clear trough floor). usage: p_sp20.py TREE (files at round 4 + light 0.2)
import sys
T=sys.argv[1]; L=T+'/src/table/real/lights/pinfx.ts'; C=T+'/src/table/pinfx.ts'
s=open(L).read(); c=open(C).read()
def rep(txt,old,new,n=1):
    assert txt.count(old)==n,(txt.count(old),old[:90]); return txt.replace(old,new)
s=rep(s,"z: h.z0 + ez * off + (v[16]! - v[7]!) * lk, colour:","z: h.z0 + ez * off + (v[16]! - v[7]!) * lk + RIDE.slowBody.lampUp * BALL * Math.min(1, 2 * (1 - rate)), colour:")
s=rep(s,"        // On the wire it takes the fire's colour and stands back over the fire.\n","        // On the wire it takes the fire's colour and stands back over the fire. On the slow run it stands higher (RIDE.slowBody.lampUp, in balls), out of reach of the floor under the ball, which it burnt white.\n")
c=rep(c,"slowBody: { pool: 0.45, light: 0.2,","slowBody: { lampUp: 0.35, pool: 0.45, light: 0.2,")
open(L,'w').write(s); open(C,'w').write(c); print('patched',T)
