import math, itertools
from proj9 import pose, proj
FEET=(-393,-202,0); PALMS=(105,1,51); BOSS=(FEET[0]+392,FEET[1]+92,40)
P=(FEET[0]+PALMS[0],FEET[1]+PALMS[1],PALMS[2])
ST=[(563-960+u,540-925+v,z) for z in (0,130) for u in (-30,30) for v in (-30,30)]
def check(az,dx,dy,dz,el,tall):
    p=pose((P[0]+dx,P[1]+dy,P[2]+dz),az,el,tall,44,0)
    q=[proj(p,s) for s in ST]
    if any(c is None for c in q): return None
    out = all(c[0]<-1.04 for c in q) or all(c[1]<-1.04 for c in q) or all(c[0]>1.04 for c in q)
    if not out: return None
    # frame-right unit vector on the floor
    a=az*math.pi/180; right=(-math.sin(a)*-1, math.cos(a)*-1)  # eye at az; looking back; right = rotate forward
    f=(-math.cos(a),-math.sin(a)); r=(f[1]*1-0, -f[0]*1)  # f x up
    r=(f[1],-f[0])
    pts=[proj(p,(FEET[0]+r[0]*w,FEET[1]+r[1]*w,z)) for w in (-45,45) for z in (0,115)]
    if any(c is None for c in pts): return None
    L=min(c[0] for c in pts); B=min(c[1] for c in pts); T=max(c[1] for c in pts)
    bs=[proj(p,(BOSS[0]+u,BOSS[1]+v,z)) for u in (-150,150) for v in (-80,80) for z in (0,110)]
    if any(c is None for c in bs): return None
    R=max(c[0] for c in bs); BT=max(c[1] for c in bs)
    return L,B,T,R,BT,p[0]
best=[]
for az in (-97,-93,-89,-85,-81):
  for dx in range(100,241,10):
    for el in (8,):
      for tall in (322,340,360,380,400,430):
        c=check(az,dx,-35,70,el,tall)
        if not c: continue
        L,B,T,R,BT,eye=c
        air=(L+1)*960
        if air>=40 and B>-0.92 and T<0.9 and R<0.97 and BT<0.95:
            best.append((tall,az,dx,el,round(air),round((R+1)*960),round((1-B)*540),round((1-T)*540),[round(eye[0]+960),round(540-eye[1]),round(eye[2])]))
best.sort()
for b in best[:60]: print('tall %d az %d dx %d el %d | air left %d px, boss right edge x %d, feet y %d, head y %d of 1920x1080, eye %s'%b)
print(len(best))
# sanity: present row
for nm,(az,dx,dz,el,tall) in {'now b':(-97,104,70,8,322),'way1 b':(-97,146,70,8,322),'way2 b':(-97,104,70,8,270)}.items():
    p=pose((P[0]+dx,P[1]-35,P[2]+dz),az,el,tall,44,0); a=az*math.pi/180; f=(-math.cos(a),-math.sin(a)); r=(f[1],-f[0])
    print(nm,[tuple(round(v,2) for v in proj(p,(FEET[0]+r[0]*w,FEET[1]+r[1]*w,z))) for w in (-45,45) for z in (0,115)], [tuple(round(v,2) for v in proj(p,s)) for s in ST[4:]])
