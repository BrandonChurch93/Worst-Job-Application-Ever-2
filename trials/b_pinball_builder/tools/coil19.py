import sys, numpy as np; sys.path.insert(0,'/tmp')
import coil18 as h
import os
END=[float(v) for v in os.environ.get('END','-185.11 2.88 3.02 -0.09 0.20 -1.42').split()]
if __name__=='__main__':
    rng=np.random.default_rng(int(sys.argv[1])); n=int(sys.argv[2])
    x=np.array([float(v) for v in sys.argv[3:9]])
    step=np.array([float(sys.argv[9]) if len(sys.argv)>9 else 8,0.3,0.4,0.25,0.25,0.3])
    def f(y):
        m=h.met(list(y),END,0); return h.pen(m)+max(0,35.5-m['pitch0'])*6+max(0,0.55-m['floor0'])*60+max(0,m['yhi']-356)*1.0+max(0,186-m['ylo'])*1.0+max(0,486-m['ex'][0])+max(0,m['ex'][1]-612)+max(0,104-m['turn'])*2+max(0,m['grey']-0.10)*100
    best=f(x)
    for i in range(n):
        y=x+rng.normal(size=6)*step*(rng.random(6)<0.5)*(0.4 if i>n*0.6 else 1)
        p=f(y)
        if p<best: best=p; x=y
    h.show(list(x)+END+[0])
