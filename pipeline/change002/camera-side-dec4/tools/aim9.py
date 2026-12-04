import re, math, numpy as np, sys
R=math.pi/180
FOV=[46]
T={}
for l in open('/home/user/.perplexity/attachments/4e61112facd84bd2b8f2278840996bea/WHERE-HE-IS-9045-9097.md'):
    m=re.match(r'(\d{4}) mid ([\d.]+) ([\d.]+) y (\d+)',l)
    if m: T[int(m[1])]=(float(m[2]),int(m[4]),float(m[3]))
BOSS=(960,548)
def rig(l,f):
    x,y,h=T[f]
    if l.get('at') and l.get('soft'):
        s_=l['soft']; a=l['at']; at=((a[0]+(x-a[0])*s_)-960,540-(a[1]+(y-a[1])*s_),l.get('lift',0)+s_*h)
    elif l.get('at'): at=(l['at'][0]-960,540-l['at'][1],l.get('lift',0))
    elif l['on']=='arrow': at=(x-960,540-y,h+l.get('lift',0))
    else: at=((x+BOSS[0])/2-960,540-(y+BOSS[1])/2,h/2+l.get('lift',0))
    gap=math.hypot(x-BOSS[0],y-BOSS[1])
    return np.array(at),l['tall']+l.get('span',0)*gap
def cam(l,f,k=None,l2=None):
    at,tall=rig(l,f)
    if l2 is not None:
        at2,tall2=rig(l2,f); at=at+(at2-at)*k; tall=tall+(tall2-tall)*k
    az,el,fov=l['az'],l['el'],l['fov']; FOV[0]=fov
    d=tall/2/math.tan(fov*R/2); ce,se,ca,sa=math.cos(el*R),math.sin(el*R),math.cos(az*R),math.sin(az*R)
    up=np.array([-se*ca,-se*sa,ce]); eye=at+np.array([ce*ca*d,ce*sa*d,se*d]); fw=(at-eye)/np.linalg.norm(at-eye); side=np.cross(fw,up)
    t=math.tan(fov*R/2)
    def pr(x,y,z):
        q=np.array([x-960,540-y,z])-eye; dd=q@fw
        if dd<=1: return None
        return (480+(q@side)/(dd*t*16/9)*480, 270-(q@up)/(dd*t)*270, dd)
    return pr,d
def run(name,l,l2=None,frames=range(9054,9091),RR=85,show=(9054,9060,9064,9065,9068,9072,9076,9080,9084,9089,9090)):
    worst=1e9; wf=None; sg=1e9; sf=None; rows=[]
    for f in frames:
        k=(f-9054)/(9091-9054) if l2 else None
        pr,d=cam(l,f,k,l2); x,y,h=T[f]; c=pr(x,y,h)
        if c is None: rows.append((f,'behind')); worst=-999; continue
        r=RR*(480/(c[2]*math.tan(FOV[0]/2*R)*16/9)); hw=r*35/RR
        box=(c[0]-r,c[1]-r,c[0]+r,c[1]+r); m=min(box[0],box[1],960-box[2],540-box[3])
        if m<worst: worst,wf=m,f
        st=[pr(sx,sy,sz) for sx in (549,605) for sy in (334,390) for sz in (0,125)]
        st=[s for s in st if s]
        sx0,sx1=min(s[0] for s in st),max(s[0] for s in st); sy0,sy1=min(s[1] for s in st),max(s[1] for s in st)
        inframe= sx1>0 and sx0<960 and sy1>0 and sy0<540
        g = max(c[0]-hw-sx1, sx0-c[0]-hw, box[1]-sy1, sy0-box[3]) if inframe else 999
        if g<sg: sg,sf=g,f
        b=pr(960,548,130)
        if f in show: rows.append(f"  {f} him ctr {c[0]:.0f},{c[1]:.0f} r {r:.0f} edge room {m:.0f} | stump x {sx0:.0f}..{sx1:.0f} y {sy0:.0f}..{sy1:.0f} {'IN' if inframe else 'out'} gap {g:.0f} | boss mid {b[0]:.0f},{b[1]:.0f} | card px {90*r/RR:.0f}")
    print(f"{name}: least edge room {worst:.0f} on {wf}; least stump gap {sg:.0f} on {sf}")
    if '-v' in sys.argv: print('\n'.join(map(str,rows)))
