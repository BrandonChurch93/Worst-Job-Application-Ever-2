import sys, numpy as np; sys.path.insert(0,'/tmp')
import coil13 as t, coil16 as g, coil6 as k
TUBE=0.12
def tube(q,f):
    hp=t.heroP(f); C=q['C']
    a=k.pt(C,[t.AX[0],t.AX[1],hp[2]+0.8]); b=k.pt(C,[t.AX[0],t.AX[1],hp[2]-0.8]); m=k.pt(C,[t.AX[0],t.AX[1],hp[2]])
    if a is None or b is None: return None
    a2=np.array(a[:2]); b2=np.array(b[:2]); d=b2-a2; n=np.array([-d[1],d[0]])/np.hypot(*d)
    dist=abs((np.array([q['x'],q['y']])-a2)@n)
    dh=np.linalg.norm(t.c.world(list(hp))-C[0])
    w=TUBE*q['s']*dh/np.linalg.norm(t.c.world([t.AX[0],t.AX[1],hp[2]])-C[0])
    gap=(dist-q['s']/2-w)/q['s']
    front=np.linalg.norm(t.c.world([t.AX[0],t.AX[1],hp[2]])-C[0])<dh
    return gap,front
def met(p0,p1,e):
    m=g.met(p0,p1,e); o=t.frames(p0,p1,e)
    gs=[(q['f'],)+tube(q,q['f']) for q in o if q['f']>=6622]
    m['gaps']=gs
    m['front']=sum(1 for f,gp,fr in gs if gp<0 and fr); m['behind']=sum(1 for f,gp,fr in gs if gp<0 and not fr)
    m['gmin']=min(gp for f,gp,fr in gs)
    return m
def pen(m):
    p=g.pen(m)
    # replace the phi terms of coil13 with the measured gap
    p-=max(0,60-m['philo'])/5+max(0,m['phihi']-120)/5
    p+=m['front']*3+m['behind']*1.2+max(0,135-m['slo'])/3+max(0,185-m['ylo'])/3+max(0,m['yhi']-355)/3+max(0,108-m['turn'])/2+max(0,m['turn']-135)/2+max(0,m['cutrun']-0)*0.5
    return p
def show(x):
    m=met(list(x[:6]),list(x[6:12]),x[12])
    print('PEN %.1f'%pen(m), ' '.join('%.2f'%v for v in x))
    print('  ball %d..%d under110 %d | y %d..%d | x %d..%d | end x %d..%d | sign cut early %d run %d | floor end %.2f least %.2f police %.2f grey %.2f | turn %d'%(m['slo'],m['shi'],m['under'],m['ylo'],m['yhi'],m['xlo'],m['xhi'],m['ex'][0],m['ex'][1],m['cutearly'],m['cutrun'],m['floor'],m['floor0'],m['police'],m['grey'],m['turn']))
    print('  eye0',m['eye0'],'eye1',m['eye1'],'near %.2f east %.2f'%(m['near'],m['east']))
    print('  tube gap in ball widths by frame (F in front, b behind): '+' '.join('%d:%+.2f%s'%(f,gp,'F' if fr else 'b') for f,gp,fr in m['gaps']))
    print('  frames tube over him in front %d, behind %d'%(m['front'],m['behind']))
if __name__=='__main__':
    if sys.argv[1]=='show': show([float(v) for v in sys.argv[2:15]]); sys.exit()
    rng=np.random.default_rng(int(sys.argv[1])); n=int(sys.argv[2])
    x=np.array([float(v) for v in sys.argv[3:16]])
    step=np.array([8,0.3,0.4,0.25,0.25,0.3, 8,0.3,0.3,0.25,0.25,0.25, 0.1])
    best=pen(met(list(x[:6]),list(x[6:12]),x[12]))
    for i in range(n):
        y=x+rng.normal(size=13)*step*(rng.random(13)<0.35)*(0.4 if i>n*0.6 else 1)
        y[12]=min(1,max(0,y[12]))
        p=pen(met(list(y[:6]),list(y[6:12]),y[12]))
        if p<best: best=p; x=y
    show(x)
