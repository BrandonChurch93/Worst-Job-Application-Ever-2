import math, itertools, numpy as np, aim9t as a, aim9u as u, aim9v as v
ALL=list(range(9054,9091))
def pill0(fov,d,k,A,lift,frames):
    # is pillar 0 in frame
    out=[]
    a.t=math.tan(fov*a.R/2); tall=2*d*a.t
    for fr in frames:
        x,y,h=a.T[fr]; hip=np.array([x-12-960,540-y,max(0,h-35)]); an=np.array([A[0]-960,540-A[1],0])
        tg=an+k*(hip-an); tg[2]=lift+k*hip[2]; tg=tg+a.up*tall*0.08; eye=tg+a.off*d
        uu,vv,_,ok=a.P(eye,v.P0)
        if (ok&(uu>0)&(uu<960)&(vv>0)&(vv<540)).any(): out.append(fr)
    return out
res=[]
for fov,d,k in itertools.product((46,50,56),(380,430,500,600),(0.85,0.9,0.95)):
    for ax in range(100,901,100):
        for ay in range(-1600,301,100):
            for lift in (-20,10,40,70):
                r=u.ev(fov,d,k,k,(ax,ay),lift,frames=v.KEY,pm=0)
                if r and r[0]>=95 and r[1]>=0: res.append((round(r[1]),round(r[0]),fov,d,k,ax,ay,lift))
print(len(res)); res.sort(reverse=True); [print(r) for r in res[:10]]
res.sort(key=lambda r:-r[1]); print('by room'); [print(r) for r in res[:10]]
