from lib import *
import math
W={}
def get(n):
    if n not in W: W[n]=load(n)
    return W[n]
def pan(x):
    p=max(-1,min(1,(x-960)/960))*0.35; t=((p+1)/2)*(math.pi/2); return math.cos(t),math.sin(t)
def lay(evs,n):
    out=np.zeros((2,n))
    for f,x,name in evs:
        y=get(name); l,r=pan(x); s=f*800; e=min(n,s+len(y)); out[0,s:e]+=y[:e-s]*l; out[1,s:e]+=y[:e-s]*r
    return out
def pk(o): return db(np.abs(o).max())
def win(o,ms=400):
    w=int(SR*ms/1000); c=np.concatenate([[0],np.cumsum((o**2).sum(axis=0))]); return db(np.sqrt(((c[w:]-c[:-w])/w).max()))
fire=[(293,311),(334,312),(406,311),(442,1609),(481,1611),(490,312),(536,312),(563,312),(590,310),(594,1609),(617,307),(628,1609),(653,312),(664,1610),(681,312),(708,1625)]
load_=[(275,228),(316,228),(388,228),(424,1692),(463,1692),(472,228),(518,228),(545,228),(572,228),(599,228),(610,1692),(635,228),(646,1692),(663,228),(690,1692)]
hit=[311,372,430,470,506,532,594,601,618,632,649,696,699,713,724]
N=900*800
one=lay([(293,311,'turret-cannon')],N); run=lay([(f,x,'turret-cannon') for f,x in fire],N)
print('turret-cannon: one shot peak %.1f dBFS, loudest 400 ms %.1f dB | run of 16 peak %.1f dBFS (%.1f dB over one), loudest 400 ms %.1f dB (%.1f dB over one)'%(pk(one),win(one),pk(run),pk(run)-pk(one),win(run),win(run)-win(one)))
was=lay([(259,312,'turret-cannon'),(349,1608,'turret-cannon'),(439,312,'turret-cannon'),(529,1608,'turret-cannon')],N)
print('today 4 shots: peak %.1f dBFS, loudest 400 ms %.1f dB'%(pk(was),win(was)))
lv1=lay([(275,228,'lever-pull')],N); lv=lay([(f,x,'lever-pull') for f,x in load_],N)
print('lever-pull: one peak %.1f, run of 15 peak %.1f (%.1f dB over one)'%(pk(lv1),pk(lv),pk(lv)-pk(lv1)))
h=lay([(f,960,'bolt-hit.%d'%(i%3+1)) for i,f in enumerate(hit)],N); h1=max(pk(lay([(311,960,'bolt-hit.%d'%k)],N)) for k in (1,2,3))
print('bolt-hit: loudest single take peak %.1f, run of 15 (takes 1,2,3 in turn, centre) peak %.1f (%.1f dB over)'%(h1,pk(h),pk(h)-h1))
print('takes in turn on the 15 hit frames:',[(f,i%3+1) for i,f in enumerate(hit)])
allr=run+lv+h
print('fire + load + hit together: peak %.1f dBFS, loudest 400 ms %.1f dB (one shot %.1f)'%(pk(allr),win(allr),win(one)))
slab=lay([(780,800,'slab-slam'),(780,800,'keys-break')],N)
for cand in ['button-burst','arena-split','finish-break-1','boss-gone','turret-cannon']:
    b=lay([(783,228,cand),(787,1692,cand)],N); s=slab+b
    print('blow stand-in %-14s two alone peak %.1f | with slab-slam and keys-break of 780: peak %.1f dBFS (slab alone %.1f), loudest 400 ms %.1f (slab alone %.1f)'%(cand,pk(b),pk(s),pk(slab),win(s),win(slab)))
kr=get('keyboard-rise'); a=np.abs(kr); i=np.nonzero(a>=a.max()*10**(-40/20))[0]
print('keyboard-rise on unit 78: last sample within 40 dB of its peak on unit frame %.1f; keyboard-seat on 161'%(78+i[-1]/800))
