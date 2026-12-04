import sys, numpy as np; sys.path.insert(0,'/tmp')
import coil18 as h
def f(y):
    m=h.met(list(y[:6]),list(y[6:]),0)
    p=max(0,118-m['slo'])+max(0,m['yhi']-357)*3+max(0,183-m['ylo'])*3+max(0,488-m['ex'][0])+max(0,m['ex'][1]-610)
    p+=m['cutearly']*3+max(0,m['cutrun']-3)*3+max(0,35.5-m['pitch0'])*6+max(0,0.56-m['floor0'])*100+max(0,0.56-m['floor'])*100
    p+=max(0,m['grey']-0.10)*200+max(0,m['police']-0.09)*200+max(0,106-m['turn'])*2+max(0,m['turn']-130)*2
    p+=m['front']*5+m['behind']*1.0+len(m['across'])*0.3+max(0,2.5-m['near'])*20+(20 if m['inbox'] else 0)+max(0,m['east']-9.9)*20+m['ring']*1.0
    p+=m['roof']*15
    p+=max(0,20-m['xlo'])+max(0,m['xhi']-940)+max(0,m['shi']-230)
    return p
rng=np.random.default_rng(int(sys.argv[1])); n=int(sys.argv[2])
x=np.array([float(v) for v in sys.argv[3:15]])
step=np.array([5,0.2,0.2,0.15,0.15,0.15, 5,0.15,0.15,0.1,0.1,0.1])
best=f(x)
for i in range(n):
    y=x+rng.normal(size=12)*step*(rng.random(12)<0.35)*(0.4 if i>n*0.6 else 1)
    p=f(y)
    if p<best: best=p; x=y
x=np.round(x,2); print('pen %.1f'%f(x)); h.show(list(x)+[0]); m=h.met(list(x[:6]),list(x[6:]),0); print('  roof frames from 6590: %d, before: %d'%(m['roof'],m['roof0']))
