import numpy as np, math
import lens16 as L, fringe3 as F
from fringe import depth
B=42.67; FAR=20; UNIT=87.7/math.hypot(8.25,18.4)
def slide(n,p,by,teeth,until):
    out=[(n,p,False)]
    for i,t in enumerate(teeth):
        out.append((t-1,(p[0]+by*i,p[1],p[2]),False)); out.append((t+1,(p[0]+by*(i+1),p[1],p[2]),False))
    out.append((until,(p[0]+by*len(teeth),p[1],p[2]),False)); return out
W=[(36,(0,0,0),True),(41,(-B-FAR,6,41),False),(67,(-B-FAR,6,41),False),(69,(-16,8,10),True),(72,(-22,10,14),True),(73,(-34,14,20),True),(78,(-34,-3,18),True),(83,(-B-6,-12,41),False),(104.3,(-B-6,-12,41),False),(104.9,(-34,5,22),True),(106.5,(-34,5,22),True),(109,(-B+1.5,-6,37),False),(111,(-B+1.5,-6,37),False)]+slide(115,(-B-9,-5,41),1.6,[117,123,129],132)+[(136,(0,-2,-6),True)]
E_=[(36,(0,0,0),True),(42,(B-1.5,2,37),False),(75,(B-1.5,2,37),False),(78,(B+2,1,53),False),(81,(B+6,0,41),False),(104.3,(B+6,0,41),False),(104.9,(30,0,14),True),(106.5,(30,0,14),True),(109,(B-1.5,-13,37),False),(111.5,(B-1.5,-13,37),False)]+slide(117,(B-1,1,41),-1.6,[123,129],137)+[(141,(0,-2,-6),True)]
def lean(f): return -0.2 if f<2832 else (-0.56 if f<2868 else -0.4)
def pitch(f):
    n=f-2763
    return 0.5+(0.21 if 38<=n<=66 else 0)
def shoulder(i,f):
    d=depth(f); a=lean(f); p=pitch(f)
    along=(1.56*.409+10.5*.912 if i==0 else 6.84*.409+10.5*.912)*UNIT; across=(1.56*.912-10.5*.409 if i==0 else 6.84*.912-10.5*.409)*UNIT
    r=87.7-d-along
    up=np.array([math.sin(a),math.cos(a)*math.cos(p),math.cos(a)*math.sin(p)]); side=np.array([math.cos(a),-math.sin(a)*math.cos(p),-math.sin(a)*math.sin(p)])
    return np.array([0,-2.5,25.0])+r*up+across*side
def hand(i,n,f):
    keys=W if i==0 else E_
    if n<keys[0][0] or n>=keys[-1][0]: return None
    j=1
    while j<len(keys)-1 and n>=keys[j][0]: j+=1
    a,b=keys[j-1],keys[j]; x=(n-a[0])/(b[0]-a[0]); u=x*x*(3-2*x)
    s=shoulder(i,f)
    P=lambda k: (s+np.array(k[1])) if k[2] else np.array([k[1][0],k[1][1],k[1][2]+1.0])
    return P(a)+(P(b)-P(a))*u
def segdist(p,a,b):
    ab=b-a; t=max(0,min(1,(p-a)@ab/(ab@ab))); return np.linalg.norm(p-(a+t*ab))
def gap(c,h,r=9.0):
    q=[np.array(L.proj(L.M(x,y,36),c)) for x,y in ((-26,-27.5),(26,-27.5),(26,-37.5),(-26,-37.5))]
    hp=np.array(L.proj(L.M(*h),c)); hp2=np.array(L.proj(L.M(h[0]+r,h[1],h[2]),c))
    rad=abs(hp2[0]-hp[0])
    return min(segdist(hp,q[k],q[(k+1)%4]) for k in range(4))-rad, hp
k0=F.key(48,-0.10,42,24); k1=F.key(52,0.04,92,36)
for name,camf in (('lens of today (44 down, 16 in 100)',lambda f:L.cam(f)),('lens of the count-up trial (48 to 52 down, 10 in 100 further at 2800)',lambda f:F.cam(f,k0,k1))):
    rows=[]; hid=set()
    for f in range(2799,2905):
        best=None
        for dn in (0,0.5):
            n=f-2763+dn
            if 68<n<80: n=math.floor(n+0.3)
            for i in (0,1):
                h=hand(i,n,f)
                if h is None: continue
                g,hp=gap(camf(max(f,2800)),h)
                if h[2]+9<36:
                    hid.add(f); continue
                if best is None or g<best[0]: best=(g,'west' if i==0 else 'east',h,hp)
        if best: rows.append((f,)+best)
    print(name)
    print(' frame  nearest hand  gap to the word box, px at 1920 (hand as a ball of 9 px radius)   hand at machine x,y,z')
    for r in rows:
        if r[0]%6==0 or r[0] in (2799,2904): print(' %d   %-5s  %6.0f   (%.0f, %.0f, %.0f)'%(r[0],r[2],r[1],*r[3]))
    print(' frames on which a hand stands wholly under the cover top (z+9 < 36), inside the mouth, behind the cover and the lip:',sorted(hid))
    rows.sort(key=lambda r:r[1])
    print(' three closest frames:',[(r[0],r[2],round(r[1])) for r in rows[:3]])
    print(' southmost hand centre y over all frames: %.1f (word north edge y -27.5); lowest hand centre z %.1f (word plane z 36)'%(min(r[3][1] for r in rows),min(r[3][2] for r in rows)))
