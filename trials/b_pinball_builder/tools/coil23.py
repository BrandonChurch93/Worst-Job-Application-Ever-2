import sys, numpy as np; sys.path.insert(0,'/tmp')
import coil13 as t, coil18 as h, coil6 as k
FACE=0.28
def runs(p0,p1,warp=None,face=FACE):
    t.WARP=warp; t.ROLL=0
    o=t.frames(p0,p1,0); res=[]
    for q in o:
        gap,front,over=h.tube(q,q['f'])
        res.append((q['f'],gap,front and not over))
    t.WARP=None
    def longest(th):
        best=0;run=0;where=[]
        for f,gap,fr in res:
            if fr and gap<th: run+=1; where.append(f)
            else: run=0
            best=max(best,run)
        return best,where
    return longest(face-0.5),longest(0.0),o
if __name__=='__main__':
    D14=([-89.49,3.65,2.36,-0.59,-0.63,1.32],[-193.27,3.13,2.66,-0.06,0.42,-1.55])
    def rep(nm,p0,p1,w=None):
        (a,wa),(b,wb),o=runs(p0,p1,w)
        print('%-28s face run %d %s | disc run %d (%d frames) | y %d..%d ball %d..%d'%(nm,a,wa,b,len(wb),min(q['y'] for q in o),max(q['y'] for q in o),min(q['s'] for q in o),max(q['s'] for q in o)))
    rep('d14',*D14)
    # hold: lens still over 6594..6607 (u 0.41..0.59), faster elsewhere
    def hold(u):
        a,b=0.41,0.59; kmid=0.5
        if u<a: return kmid*u/a
        if u>b: return kmid+(1-kmid)*(u-b)/(1-b)
        return kmid
    rep('d14 lens still 6594-6607',*D14,hold)
    def fast(u):
        a,b=0.38,0.62; 
        if u<a: return 0.25*u/a
        if u>b: return 0.75+0.25*(u-b)/(1-b)
        return 0.25+0.5*(u-a)/(b-a)
    rep('d14 swing x2 there',*D14,fast)
    hi0=list(D14[0]); hi1=list(D14[1]); hi0[2]+=1.5; hi1[2]+=1.5
    rep('d14 eye 1.5 higher',hi0,hi1)
    hi0[2]+=2; hi1[2]+=2
    rep('d14 eye 3.5 higher',hi0,hi1)
    w0=[90.0,3.65,2.36,0.59,-0.63,1.32]; w1=[166.7,3.13,2.66,-0.06,0.42,-1.55]
    rep('west start, other way round',w0,w1)
    s0=[-120.0,3.65,2.36,-0.59,-0.63,1.32]; rep('start -120 (turn 73)',s0,D14[1])
    s0=[-60.0,3.65,2.36,-0.59,-0.63,1.32]; rep('start -60 (turn 133)',s0,D14[1])
