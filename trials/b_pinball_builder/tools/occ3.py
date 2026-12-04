import sys,numpy as np; sys.path.insert(0,'/tmp'); import occ, occ2
from multiprocessing import Pool
D0,D1=occ.D14
def one(a):
    nm,d0,d1,sl=a
    p0=[x+y for x,y in zip(D0,d0)]; p1=[x+y for x,y in zip(D1,d1)]
    m=occ2.ev(p0,p1,sl); R=m['R']
    return '%-22s pen %.1f | ball %d..%d y %d..%d | %s'%(nm,occ2.pen(m),min(r['s'] for r in R),max(r['s'] for r in R),min(r['y'] for r in R),max(r['y'] for r in R),occ2.line(m))
Z=[0]*6
def d(i,v): z=list(Z); z[i]=v; return z
C=[('d15',Z,Z,0.7)]
for s in (0.0,0.3,0.5,0.9): C.append(('slack %.1f'%s,Z,Z,s))
for a in (-12,-8,-4,4,8,12): C.append(('both ang %+d'%a,d(0,a),d(0,a),0.7))
for a in (-12,-6,6,12): C.append(('end ang %+d'%a,Z,d(0,a),0.7)); C.append(('start ang %+d'%a,d(0,a),Z,0.7))
for h in (-0.4,0.4,0.8): C.append(('both H %+.1f'%h,d(2,h),d(2,h),0.7))
for r in (-0.4,0.4,0.8): C.append(('both R %+.1f'%r,d(1,r),d(1,r),0.7))
if __name__=='__main__':
    with Pool(int(sys.argv[1])) as p:
        for l in p.imap(one,C): print(l,flush=True)
