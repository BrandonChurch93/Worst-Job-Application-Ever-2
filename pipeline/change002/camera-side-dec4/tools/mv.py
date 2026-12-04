import sys
sys.argv=sys.argv[:1]
exec(open('/tmp/k1/proj.py').read().split("for name,k in")[0])
P={'boss':(0,-110,40),'tip':(FEET[0]+5,FEET[1]+12,112),'feet':FEET,'hands':(FEET[0]+45,FEET[1]+10,60)}
for fr in (9845,9880):
    u=(fr-9838)/53
    for nm,(at,az,el,tall) in (('old',((141,59,56),-195,14,300)),('new',((141,20,40),-210,12,380))):
        c=cam(at,az,el,tall*(1.06-0.06*u),56)
        print(fr,nm,{n:proj(c,p) for n,p in P.items()})
