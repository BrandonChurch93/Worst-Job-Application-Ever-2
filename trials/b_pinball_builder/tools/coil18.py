import sys, numpy as np; sys.path.insert(0,'/tmp')
import coil13 as t, coil16 as g, coil6 as k
TUBE=0.125; ZTOP=1.8
def tube(q,f):
    hp=t.heroP(f); C=q['C']; e=C[0]
    ax=lambda z: t.c.world([t.AX[0],t.AX[1],z])
    a=k.pt(C,[t.AX[0],t.AX[1],hp[2]+0.8]); b=k.pt(C,[t.AX[0],t.AX[1],hp[2]-0.8])
    if a is None or b is None: return 9.0,False,True
    a2=np.array(a[:2]); b2=np.array(b[:2]); d=b2-a2; n=np.array([-d[1],d[0]])/np.hypot(*d)
    dist=abs((np.array([q['x'],q['y']])-a2)@n)
    hw=t.c.world(list(hp)); dh=np.linalg.norm(hw-e)
    da=np.linalg.norm(ax(hp[2])-e)
    w=TUBE*q['s']*dh/da
    gap=(dist-q['s']/2-w)/q['s']
    front=da<dh
    # height at which the sight line to his middle passes nearest the axis
    v=hw-e; A=ax(0); num=(A[0]-e[0])*v[0]+(A[1]-e[1])*v[1]; den=v[0]**2+v[1]**2
    s=num/den; zc=(e[2]+v[2]*s)/96
    over=front and (zc-0.5*s) > ZTOP   # the line passes over the tube's top
    return gap,front,over
def met(p0,p1,e):
    m=g.met(p0,p1,e); o=t.frames(p0,p1,e)
    gs=[(q['f'],)+tube(q,q['f']) for q in o]
    m['gaps']=gs
    end=[x for x in gs if x[0]>=6622]
    m['front']=sum(1 for f,gp,fr,ov in end if gp<0 and fr and not ov); m['behind']=sum(1 for f,gp,fr,ov in end if gp<0 and not fr)
    m['across']=[f for f,gp,fr,ov in gs if gp<0 and fr and not ov]
    m['pitch0']=np.degrees(np.arctan2(p0[2],p0[1])); m['pitch1']=np.degrees(np.arctan2(p1[2],p1[1]))
    return m
def pen(m):
    p=g.pen(m)
    p-=max(0,60-m['philo'])/5+max(0,m['phihi']-120)/5
    p+=m['front']*3+m['behind']*1.2+len(m['across'])*0.6
    p+=max(0,135-m['slo'])/3+max(0,185-m['ylo'])/3+max(0,m['yhi']-355)/3+max(0,108-m['turn'])/2+max(0,m['turn']-135)/2+m['cutrun']*0.5
    p+=max(0,36-m['pitch0'])*1.5+max(0,36-m['pitch1'])*1.5
    return p
def show(x):
    m=met(list(x[:6]),list(x[6:12]),x[12])
    print('PEN %.1f'%pen(m), ' '.join('%.2f'%v for v in x))
    print('  ball %d..%d under110 %d | y %d..%d | x %d..%d | end x %d..%d | sign cut early %d run %d | floor end %.2f least %.2f police %.2f grey %.2f | turn %d | pitch %.0f to %.0f'%(m['slo'],m['shi'],m['under'],m['ylo'],m['yhi'],m['xlo'],m['xhi'],m['ex'][0],m['ex'][1],m['cutearly'],m['cutrun'],m['floor'],m['floor0'],m['police'],m['grey'],m['turn'],m['pitch0'],m['pitch1']))
    print('  eye0',m['eye0'],'eye1',m['eye1'],'near %.2f east %.2f'%(m['near'],m['east']))
    print('  end gaps: '+' '.join('%d:%+.2f%s'%(f,gp,'F' if fr else 'b') for f,gp,fr,ov in m['gaps'] if f>=6622))
    print('  end frames tube over him: in front %d, behind %d ; all frames with the tube across him in front: %d %s'%(m['front'],m['behind'],len(m['across']),m['across']))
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
