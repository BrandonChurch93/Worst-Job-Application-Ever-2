import sys, numpy as np; sys.path.insert(0,'/tmp')
import coil as c, coil3 as c3
def run(p0,p1,e=1.0,n=82,last=6636):
    out=[]
    for f in range(6556,last+1):
        u=(f-6555)/n; k=e*c.smooth(u)+(1-e)*u
        ey,at=c3.pose(p0,p1,k); x,y,s,_=c.proj(c.world(ey),c.world(at),c3.hero(6555+(f-6555)/2))
        out.append((f,x/2,y/2,s/2))
    return out
if __name__=='__main__':
    p1=[-210,3.9,0.85,0.35,0.1,-1.25]
    best=[]
    for e in (1.0,0.7,0.5,0.3):
      for R0 in (4.2,4.6,5.0):
        for H0 in (2.75,3.2):
          for z0 in (1.85,2.0,2.15,2.3,2.45):
            o=run([-90,R0,H0,0,0,z0],p1,e)
            ys=[q[2] for q in o]; xs=[q[1] for q in o]; early=min(q[2] for q in o[:9]); sz=min(q[3] for q in o)
            bad=sum(1 for q in o if not(180<=q[2]<=360))+sum(1 for q in o if q[0]>=6612 and not(240<=q[1]<=720))
            best.append((bad,-early,e,R0,H0,z0,min(ys),max(ys),min(xs),max(xs),sz,o[0][2],o[0][3]))
    for b in sorted(best)[:14]: print('bad %d early y %d | e %.1f R0 %.1f H0 %.2f z0 %.2f | y %d..%d x %d..%d least ball %d | 6556 y %d ball %d'%((b[0],-b[1])+b[2:]))
