import math, itertools, numpy as np, aim9t as a
FR=list(range(9054,9091,2))+[9065,9089]; NEED=set(list(range(9060,9069))+list(range(9076,9091)))
def ev(fov,d,kxy,kz,A,lift,frames=FR,full=False,drop=0.08,pm=20):
    a.t=math.tan(fov*a.R/2); f=270/a.t; worst=1e9; gap=1e9; rows=[]; tall=2*d*a.t
    for fr in sorted(frames):
        x,y,h=a.T[fr]; hip=np.array([x-12-960,540-y,max(0,h-35)]); an=np.array([A[0]-960,540-A[1],0])
        tg=an+kxy*(hip-an); tg[2]=lift+kz*hip[2]; tg=tg+a.up*tall*drop; eye=tg+a.off*d
        u,v,dd,ok=a.P(eye,np.array([[x-960,540-y,h]])); cx,cy,dist=u[0],v[0],dd[0]; s=f/dist
        L,Rr,Tp,Bt=cx-80*s,cx+45*s,cy-80*s,cy+100*s
        room=min(L,960-Rr,Tp,540-Bt)
        if fr in NEED: worst=min(worst,room)
        elif room<40: worst=min(worst,room+80)
        seen=''
        for nm,G in (('p2',a.P2),('p3',a.P3)):
            uu,vv,_,k2=a.P(eye,G)
            if (k2&(uu>-pm)&(uu<960+pm)&(vv>-pm)&(vv<540+pm)).any(): seen+=nm
        if seen and not full: return None
        uu,vv,_,k2=a.P(eye,a.ST); g=max(L-uu.max(), uu.min()-Rr, Tp-vv.max(), vv.min()-Bt)
        inf=(uu.max()>0)&(uu.min()<960)&(vv.max()>0)&(vv.min()<540)
        if inf: gap=min(gap,g)
        b=a.P(eye,np.array([[0,-8,130]]))
        rows.append(f"{fr} him box x {L:.0f}..{Rr:.0f} y {Tp:.0f}..{Bt:.0f} tall {Bt-Tp:.0f} room {room:.0f} stump gap {g:.0f}{'' if inf else ' (out)'} boss {b[0][0]:.0f},{b[1][0]:.0f} eye {eye[0]+960:.0f},{540-eye[1]:.0f},{eye[2]:.0f} {seen}")
    return worst,gap,rows
if __name__=='__main__':
    res=[]
    for fov,d,kxy,kz in itertools.product((46,52),(424,470,520),(0.5,0.65,0.8,0.9),(0.85,1.0)):
        for ax in range(600,1301,100):
            for ay in range(200,701,100):
                for lift in (-20,10,40):
                    r=ev(fov,d,kxy,kz,(ax,ay),lift)
                    if r and r[0]>=100: res.append((round(r[1]),round(r[0]),fov,d,kxy,kz,ax,ay,lift))
    print(len(res)); res.sort(reverse=True); [print(r) for r in res[:12]]
    res.sort(key=lambda r:(-r[1])); print('by room'); [print(r) for r in res[:6]]
