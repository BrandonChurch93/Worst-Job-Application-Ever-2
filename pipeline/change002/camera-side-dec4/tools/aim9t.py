import math, re, itertools, numpy as np
R=math.pi/180; az,el,fov=-143,12,46
ce,se,ca,sa=math.cos(el*R),math.sin(el*R),math.cos(az*R),math.sin(az*R)
off=np.array([ce*ca,ce*sa,se]); up=np.array([-se*ca,-se*sa,ce]); fw=-off; side=np.cross(fw,up); t=math.tan(fov*R/2)
T={}
for l in open('/home/user/.perplexity/attachments/4e61112facd84bd2b8f2278840996bea/WHERE-HE-IS-9045-9097.md'):
    m=re.match(r'(\d{4}) mid ([\d.]+) ([\d.]+) y (\d+)',l)
    if m: T[int(m[1])]=(float(m[2]),float(m[4]),float(m[3]))
def P(eye,pts):
    q=pts-eye; d=q@fw; ok=d>1; d=np.where(ok,d,1)
    return 480+(q@side)/(d*t*16/9)*480, 270-(q@up)/(d*t)*270, d, ok
def grid(cx,cy,half,z0,z1,n=4,nz=6):
    return np.array([[cx+a-960,540-(cy+b),z] for a in np.linspace(-half,half,n) for b in np.linspace(-half,half,n) for z in np.linspace(z0,z1,nz)])
P2=grid(157,712,38,0,210); P3=grid(563,925,38,0,210); ST=grid(577,352,30,0,125,2,2)
FR=[f for f in range(9054,9091)]
def ev(A,lift,tall,k,frames=FR,full=False):
    d=tall/2/t; worst=1e9; gap=1e9; rows=[]
    for f in frames:
        x,y,h=T[f]; hip=np.array([x-12-960,540-y,max(0,h-35)]); a=np.array([A[0]-960,540-A[1],0])
        tg=a+k*(hip-a); tg[2]=lift+k*hip[2]; eye=tg+off*d
        c=P(eye,np.array([[x-960,540-y,h]])); cx,cy,dd=c[0][0],c[1][0],c[2][0]
        hw=33*636/dd; hh=62*636/dd
        room=min(cx-hw,960-cx-hw,cy-hh,540-cy-hh); worst=min(worst,room)
        seen=False
        for G in (P2,P3):
            u,v,_,ok=P(eye,G)
            if (ok&(u>-40)&(u<1000)&(v>-40)&(v<580)).any(): seen=True
        u,v,_,ok=P(eye,ST); g=max(cx-hw-u.max(), u.min()-(cx+hw), (cy-hh)-v.max(), v.min()-(cy+hh)); ge=max(cx-6-u.max(), u.min()-(cx+6), (cy-hh)-v.max(), v.min()-(cy+hh))
        inf=(u.max()>0)&(u.min()<960)&(v.max()>0)&(v.min()<540)
        if inf: gap=min(gap,g)
        if seen and not full: return None
        b=P(eye,np.array([[0,-8,130]]))
        rows.append((f,round(cx),round(cy),round(2*hh*105/124),round(room),round(g) if inf else 'out',round(ge) if inf else 'out','PILLAR' if seen else '',round(b[0][0]),round(b[1][0]),[round(eye[0]+960),round(540-eye[1]),round(eye[2])]))
    return worst,gap,rows
if __name__=='__main__':
    key=[9060,9062,9064,9065,9066,9068,9072,9076,9080,9084,9088,9090]
    res=[]
    for k in (0.6,0.75,0.9,1.0):
        for tall in (300,340,380,430):
            for ax in range(300,1140,40):
                for ay in range(380,720,40):
                    for lift in (20,50,80,110):
                        r=ev((ax,ay),lift,tall,k,key)
                        if r and r[0]>=120: res.append((round(r[1]),round(r[0]),k,tall,ax,ay,lift))
    res.sort(reverse=True); print(len(res)); [print(r) for r in res[:16]]
