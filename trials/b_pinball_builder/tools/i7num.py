import json,numpy as np
d=json.load(open('/tmp/i7num.json')); cams={int(k):v for k,v in d['cams'].items()}
A=cams[7601]; B=cams[7674]
def tipped(a,frm,b,to,k):
    a,frm,b,to=map(np.array,(a,frm,b,to)); o=a-frm; p=b-to; first=np.linalg.norm(o); last=np.linalg.norm(p)
    far=first*(last/first)**k; done=(first-far)/(first-last)
    at=frm+(to-frm)*done
    lean=np.arctan2(np.hypot(o[0],o[1]),o[2])*(1-k)+np.arctan2(np.hypot(p[0],p[1]),p[2])*k
    x=o[0]+(p[0]-o[0])*k; y=o[1]+(p[1]-o[1])*k; flat=np.hypot(x,y) or 1
    return at+np.array([far*np.sin(lean)*x/flat, far*np.sin(lean)*y/flat, far*np.cos(lean)]), at
def cam(k):
    e,t=tipped(A['eye'],A['target'],B['eye'],B['target'],k); up=np.array(A['up'])*(1-k)+np.array(B['up'])*k
    return dict(eye=e,target=t,up=up/np.linalg.norm(up),fov=20)
def proj(c,w):
    e=np.array(c['eye']); f=np.array(c['target'])-e; f/=np.linalg.norm(f); r=np.cross(f,np.array(c['up'])); r/=np.linalg.norm(r); u=np.cross(r,f)
    v=np.array(w)-e; z=v@f; T=np.tan(np.radians(c['fov']/2))
    return np.array([480+(v@r)/(z*T*16/9)*480, 270-(v@u)/(z*T)*270])
W=lambda x,y,z: (x-960,540-y,z)
CARD=[W(560,5151,10),W(560+816,5151,10),W(560,5151+236,10),W(560+816,5151+236,10)]
GO=[W(555,5414,11.5),W(555+212,5414,11.5),W(555,5496,11.5),W(767,5496,11.5)]
DISH=np.array(A['target']); DR=118.0
def box(c,P):
    q=np.array([proj(c,p) for p in P]); return q[:,0].min(),q[:,1].min(),q[:,0].max(),q[:,1].max()
def inside(b,m=20): return b[0]>=m and b[1]>=m and b[2]<=960-m and b[3]<=540-m
def dish(c):
    q=[proj(c,DISH+DR*np.array([np.cos(a),np.sin(a),0])) for a in np.linspace(0,2*np.pi,72)]; q=np.array(q); return q[:,0].max()-q[:,0].min()
sm=lambda u:u*u*(3-2*u)
if __name__=='__main__':
    # check the reckoning against the tree's own cameras on the 72 frame move
    worst=0
    for f in range(7602,7675):
        c=cam(sm((f-7602)/72)); t=cams[f]
        for P in CARD+GO: worst=max(worst,np.abs(proj(c,P)-proj(t,P)).max())
    print('reckoned against the tree, 72 frames, worst px on card and button corners: %.2f'%worst)
    print('dish px wide by this reckoning: 7602 %.0f (measured 412), 7644 %.0f (188), 7650 %.0f (163), 7673 %.0f (119), 7674 %.0f (118)'%tuple(dish(cams[f]) for f in (7602,7644,7650,7673,7674)))
    eases={'as now (soft at both ends)':sm,'end half as soft':lambda u:0.5*sm(u)+0.5*u*u,'soft start, no slowing at the end':lambda u:u*u}
    for N in (72,60,48):
        for nm,E in eases.items():
            first=None; firstgo=None; under=0; last=None
            for j in range(0,N+1):
                c=cam(E(j/N))
                if first is None and inside(box(c,CARD)): first=j
                if firstgo is None and inside(box(c,CARD)) and inside(box(c,GO)): firstgo=j
                if j<N and dish(c)<190: under+=1
            c1=cam(E((N-1)/N)); c2=cam(E((N-2)/N)); step=dish(c2)-dish(c1)
            print('%d frames, %-34s card box whole with 20 px to spare from frame %d of the move (%d before the end); with the button from %d (%d before the end); dish under 190 px on %d frames before the card; dish shrinks %.1f px on the last frame but one'%(N,nm+':',first,N-first,firstgo,N-firstgo,under,step))
