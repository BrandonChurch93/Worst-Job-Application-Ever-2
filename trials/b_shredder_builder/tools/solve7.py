import sys, math
sys.path.insert(0,'/home/user/workspace/scratch')
import him, views, numpy as np
from scipy.optimize import least_squares
R=him.rows('/home/user/workspace/scratch/cam6.jsonl')
W,H=1920,1080
def stats(v,a,b,push=1):
    c=him.cam(views.raw(v,push)); t=[];bt=[];l=[];r=[];w=[]
    for f in range(a,b+1):
        p=him.outline(R[f],c); xs=[q[0] for q in p]; ys=[q[1] for q in p]
        t.append(min(ys));bt.append(max(ys));l.append(min(xs));r.append(max(xs));w.append(max(xs)-min(xs))
    m=him.proj(c,668,800,34); ml=him.proj(c,604,800,34); mr=him.proj(c,732,800,34)
    return dict(top=min(t),bottom=max(bt),left=min(l),right=max(r),wmin=min(w),wmed=float(np.median(w)),mouth=m,ml=ml,mr=mr,c=c)
def solve(name,tilt,az,fov,roll,a,b,wide,top,mx,my=None):
    # solve d, dx, dy: median width = wide, least top = top, mouth centre x = mx
    def f(q):
        s=stats([tilt,az,q[0],q[1],q[2],10,fov,roll],a,b)
        return [s['wmed']-wide, s['top']-top, s['mouth'][0]-mx]
    q=least_squares(f,[350,0,60]).x
    v=[tilt,az,round(q[0]),round(q[1]),round(q[2]),10,fov,roll]
    s=stats(v,a,b); s2=stats(v,a,b,0.95)
    print('%s [%s] f%d-%d: him wide med %d least %d | top %d (pushed %d) bottom %d x %d..%d (pushed %d..%d) | mouth (%d,%d) ends x %d..%d y %d,%d'%(name,', '.join('%g'%x for x in v),a,b,s['wmed'],s['wmin'],s['top'],s2['top'],s['bottom'],s['left'],s['right'],s2['left'],s2['right'],s['mouth'][0],s['mouth'][1],s['ml'][0],s['mr'][0],s['ml'][1],s['mr'][1]))
    views.check(name,v,[a,b],R)
    return v
if __name__=='__main__':
    for line in open(sys.argv[1]):
        p=line.split()
        if not p or p[0][0]=='#': continue
        solve(p[0],*[float(x) for x in p[1:5]],int(p[5]),int(p[6]),*[float(x) for x in p[7:10]])
def solve4(name,az,fov,roll,a,b,wide,top,mx,my):
    def f(q):
        s=stats([q[3],az,q[0],q[1],q[2],10,fov,roll],a,b)
        return [s['wmed']-wide, s['top']-top, s['mouth'][0]-mx, s['mouth'][1]-my]
    q=least_squares(f,[320,0,70,45],bounds=([100,-200,-100,5],[900,200,250,80])).x
    v=[round(q[3],1),az,round(q[0]),round(q[1]),round(q[2]),10,fov,roll]
    s=stats(v,a,b); s2=stats(v,a,b,0.95)
    print('%s [%s] f%d-%d: him wide med %d least %d | top %d (pushed %d) bottom %d x %d..%d (pushed %d..%d) | mouth (%d,%d) ends x %d..%d y %d,%d'%(name,', '.join('%g'%x for x in v),a,b,s['wmed'],s['wmin'],s['top'],s2['top'],s['bottom'],s['left'],s['right'],s2['left'],s2['right'],s['mouth'][0],s['mouth'][1],s['ml'][0],s['mr'][0],s['ml'][1],s['mr'][1]))
    views.check(name,v,[a,b],R)
    return v
def solve3(name,tilt,az,fov,roll,a,b,top,mx,my,say=True,drift=0.95):
    def f(q):
        v=[tilt,az,q[0],q[1],q[2],10,fov,roll]
        s=stats(v,a,b); s2=stats(v,a,b,drift)
        return [min(s['top'],s2['top'])-top, s['mouth'][0]-mx, s['mouth'][1]-my]
    q=least_squares(f,[320,0,70],bounds=([100,-200,-100],[900,200,250])).x
    v=[tilt,az,round(q[0]),round(q[1]),round(q[2]),10,fov,roll]
    s=stats(v,a,b); s2=stats(v,a,b,drift)
    if say:
        print('%s [%s] f%d-%d: him wide med %d least %d | top %d (pushed %d) bottom %d x %d..%d (pushed %d..%d) | mouth (%d,%d) pushed (%d,%d) ends x %d..%d y %d,%d'%(name,', '.join('%g'%x for x in v),a,b,s['wmed'],s['wmin'],s['top'],s2['top'],s['bottom'],s['left'],s['right'],s2['left'],s2['right'],s['mouth'][0],s['mouth'][1],s2['mouth'][0],s2['mouth'][1],s['ml'][0],s['mr'][0],s['ml'][1],s['mr'][1]))
        print('   '+views.check(name,v,[a],R,quiet=True)[0].split('| knob')[1])
    return v
def solveW(name,tilt,az,fov,roll,a,b,top,wide,hx,say=True,drift=0.95):
    def f(q):
        v=[tilt,az,q[0],q[1],q[2],10,fov,roll]
        s=stats(v,a,b); s2=stats(v,a,b,drift)
        return [min(s['top'],s2['top'])-top, s['wmed']-wide, (s['left']+s['right'])/2-hx]
    q=least_squares(f,[320,0,70],bounds=([100,-200,-100],[900,200,250])).x
    v=[tilt,az,round(q[0]),round(q[1]),round(q[2]),10,fov,roll]
    s=stats(v,a,b); s2=stats(v,a,b,drift)
    if say:
        print('%s [%s] f%d-%d: him wide med %d least %d | top %d (pushed %d) bottom %d x %d..%d (pushed %d..%d) | mouth (%d,%d) pushed (%d,%d) ends x %d..%d y %d,%d'%(name,', '.join('%g'%x for x in v),a,b,s['wmed'],s['wmin'],s['top'],s2['top'],s['bottom'],s['left'],s['right'],s2['left'],s2['right'],s['mouth'][0],s['mouth'][1],s2['mouth'][0],s2['mouth'][1],s['ml'][0],s['mr'][0],s['ml'][1],s['mr'][1]))
        print('   '+views.check(name,v,[a],R,quiet=True)[0].split('| mouth')[1])
    return v
def solveM(name,tilt,az,fov,roll,a,b,top,wide,my,say=True,drift=0.95):
    def f(q):
        v=[tilt,az,q[0],q[1],q[2],10,fov,roll]
        s=stats(v,a,b); s2=stats(v,a,b,drift)
        return [min(s['top'],s2['top'])-top, s['wmed']-wide, s['mouth'][1]-my]
    q=least_squares(f,[320,0,70],bounds=([100,-300,-200],[900,300,300])).x
    v=[tilt,az,round(q[0]),round(q[1]),round(q[2]),10,fov,roll]
    s=stats(v,a,b); s2=stats(v,a,b,drift)
    if say:
        print('%s [%s] f%d-%d: him wide med %d least %d | top %d (pushed %d) bottom %d x %d..%d (pushed %d..%d) | mouth (%d,%d) pushed (%d,%d) ends x %d..%d y %d,%d'%(name,', '.join('%g'%x for x in v),a,b,s['wmed'],s['wmin'],s['top'],s2['top'],s['bottom'],s['left'],s['right'],s2['left'],s2['right'],s['mouth'][0],s['mouth'][1],s2['mouth'][0],s2['mouth'][1],s['ml'][0],s['mr'][0],s['ml'][1],s['mr'][1]))
        print('   '+views.check(name,v,[a],R,quiet=True)[0].split('| mouth')[1])
    return v
