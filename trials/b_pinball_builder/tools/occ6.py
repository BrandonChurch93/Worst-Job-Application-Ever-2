import sys,itertools,numpy as np; sys.path.insert(0,'/tmp'); import occ, coil13 as t, coil22
occ.only([1,7,8,9,10,11])
def ev(sl,ph,sag,bow,dA=0,dAe=0):
    p0=list(occ.D14[0]); p1=list(occ.D14[1]); p0[0]+=dA; p1[0]+=dA+dAe
    t.PHASE=ph; t.SAG=sag; t.BOW=bow; t.SLACK=sl; t.ROLL=0
    R=occ.run(p0,p1,slack=sl,frames=set(range(6596,6637)))
    both=[r['f'] for r in R if r['face'][7]>0.04 and r['face'][8]>0.04]
    lip=[r['f'] for r in R if r['face'][7]>0.04]; foot=[r['f'] for r in R if r['face'][8]>0.04]
    most=max(sum(r['face'][i] for i in (7,8,9,10,11)) for r in R)
    post=[r['f'] for r in R if r['face'][9]>0.5]; arm=[r['f'] for r in R if r['face'][1]>0 and r['f']>=6604]
    o=t.frames(p0,p1,0); ys=[q['y'] for q in o]; ss=[q['s'] for q in o]
    return dict(both=both,lip=(lip[0],lip[-1]) if lip else None,foot=(foot[0],foot[-1],len(foot)) if foot else None,most=round(float(most),2),post=post,arm=arm,y=(int(min(ys)),int(max(ys))),s=(int(min(ss)),int(max(ss))),old=round(coil22.f(p0+p1+[0]),1))
if __name__=='__main__':
    print('d17',ev(0.54,0.06,0.16,0.09),flush=True)
    for sl,ph,sag,bow,dAe in [(0.54,0.06,0.3,0.09,0),(0.54,0.06,0.0,0.09,0),(0.54,0.06,0.16,0.25,0),(0.54,0.06,0.16,0.0,0),(0.4,0.06,0.16,0.09,0),(0.7,0.06,0.16,0.09,0),(0.54,0.1,0.16,0.09,0),(0.54,0.03,0.16,0.09,0),(0.54,0.06,0.16,0.09,-6),(0.54,0.06,0.16,0.09,6),(0.54,0.06,-0.15,0.09,0),(0.54,0.06,0.45,0.09,0),(0.54,0.06,0.16,-0.2,0)]:
        print(sl,ph,sag,bow,dAe,ev(sl,ph,sag,bow,0,dAe),flush=True)
