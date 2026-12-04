import math, itertools, sys
sys.argv=sys.argv[:1]
exec(open('/tmp/k1/proj.py').read().split("for name,k in")[0])
A=0.698+0.75
def side(c):
    e=c[0]; v=(e[0]-FEET[0], e[1]-FEET[1]-55*math.cos(A), e[2]-55*math.sin(A))
    return math.degrees(math.asin((-v[1]*math.sin(A)+v[2]*math.cos(A))/math.hypot(*v)))
def ok(p,m=30): return p is not None and m<=p[0]<=1920-m and m<=p[1]<=1080-m
res=[]
for ax in (100,120,141,160,180):
 for ay in (20,40,59,80,100):
  for azz in (40,50,60):
   for az in (-195,-200,-205,-210,-215,-220):
    for el in (12,15,18,22):
     for tall in (380,410,440,470):
      k=((ax,ay,azz),az,el,tall,56)
      c=cam(*k); c2=cam((ax,ay,azz),az,el,tall*1.06,56)
      s=min(abs(side(c)),abs(side(c2)))
      if s<31.5: continue
      P={n:proj(c,p) for n,p in pts.items()}; P2={n:proj(c2,p) for n,p in pts.items()}
      if not all(ok(P[n]) and ok(P2[n]) for n in ('back45','back65','back89','front45','front89','tip')): continue
      if not (ok(P['boss'],150) and ok(P2['boss'],150)): continue
      # arrow size: feet to tip px
      size=P['front89'][1]-P['tip'][1]
      res.append((size,s,k,P))
res.sort(key=lambda r:-r[0])
print(len(res))
for r in res[:12]: print(round(r[0]),round(r[1],1),r[2],r[3])
