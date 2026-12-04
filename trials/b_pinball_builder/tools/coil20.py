import sys, numpy as np; sys.path.insert(0,'/tmp')
import coil18 as h
def f(y):
    m=h.met(list(y[:6]),list(y[6:]),0)
    return h.pen(m)+max(0,35.5-m['pitch0'])*6+max(0,0.58-m['floor0'])*60+max(0,486-m['ex'][0])*1.0+max(0,m['ex'][1]-612)*1.0+max(0,m['yhi']-356)*1.0+max(0,186-m['ylo'])*1.0+max(0,105-m['turn'])*2
rng=np.random.default_rng(int(sys.argv[1])); n=int(sys.argv[2])
x=np.array([float(v) for v in sys.argv[3:15]])
step=np.array([3,0.12,0.12,0.1,0.1,0.1, 3,0.1,0.1,0.06,0.06,0.06])
best=f(x)
for i in range(n):
    y=x+rng.normal(size=12)*step*(rng.random(12)<0.35)*(0.4 if i>n*0.6 else 1)
    p=f(y)
    if p<best: best=p; x=y
x=np.round(x,2); print('pen %.1f'%f(x)); h.show(list(x)+[0])
