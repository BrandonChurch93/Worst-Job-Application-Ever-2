import sys, numpy as np; sys.path.insert(0,'/tmp')
import coil13 as t, coil6 as k
GREY=(-14,14,13.25,60,-2.5,0)
def met(p0,p1,e):
    m=t.met(p0,p1,e); o=t.frames(p0,p1,e)
    m['grey']=max(k.share(q['C'],GREY) for q in o if q['f']<=6600 and q['f']%6==0)
    bad=0
    for q in o:
        A=np.degrees(np.arctan2(-(q['eye'][0]-q['at'][0]), q['eye'][1]-q['at'][1]))
        north=abs(((A+180)+180)%360-180)
        if q['eye'][2]<2.6 and north>55: bad+=1
        q['north']=north
    m['ring']=bad
    m['floor0']=min(t.floorshare(q['C']) for q in o if q['f']%12==0)
    m['turn']=abs(p1[0]-p0[0])
    m['yend']=[round(q['y']) for q in o if q['f']>=6622 and q['f']%2==0]
    return m
def pen(m):
    p=t.pen(m)
    p+=max(0,m['grey']-0.10)*40+m['ring']*0.5
    p+=max(0,100-m['turn'])/5+max(0,m['turn']-140)/5
    p+=max(0,0.7-m['floor0'])*20
    return p
if __name__=='__main__':
    rng=np.random.default_rng(int(sys.argv[1])); n=int(sys.argv[2])
    x=np.array([float(v) for v in sys.argv[3:16]])
    step=np.array([8,0.3,0.4,0.25,0.25,0.3, 8,0.3,0.3,0.25,0.25,0.25, 0.1])
    best=pen(met(list(x[:6]),list(x[6:12]),x[12])); 
    for i in range(n):
        y=x+rng.normal(size=13)*step*(rng.random(13)<0.35)*(0.4 if i>n*0.6 else 1)
        y[12]=min(1,max(0,y[12]))
        m=met(list(y[:6]),list(y[6:12]),y[12]); p=pen(m)
        if p<best: best=p; x=y
    m=met(list(x[:6]),list(x[6:12]),x[12])
    print('BEST %.1f'%best, ' '.join('%.2f'%v for v in x))
    print(t.line(pen(m),[round(v,2) for v in x[6:12]],m)); print('eye0',m['eye0'],'grey %.2f ring %d floor0 %.2f turn %d yend %s near %.2f east %.2f'%(m['grey'],m['ring'],m['floor0'],m['turn'],m['yend'],m['near'],m['east']))
