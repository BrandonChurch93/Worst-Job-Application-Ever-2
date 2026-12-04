import math, numpy as np, him, ease
R=ease.R
WORDS={'drag':(560,490.8,511.0,0),'browse':(660,557.5,572.8,8)}
def rowsOf(f,T,Wd,soft,w):
    x,yt,yb,z=WORDS[w]; c=him.cam(ease.camAt(f,T,Wd,soft))
    return him.proj(c,x,yt,z)[1], him.proj(c,x,yb,z)[1]
def cut(T,Wd,soft,w,verbose=False):
    fr=[]
    for f in range(2440,2491):
        t,b=rowsOf(f,T,Wd,soft,w)
        if verbose and (-80<t<120 or -80<b<120): print(w,f,round(t,1),round(b,1))
        if t<0.5 and b>0.5: fr.append(f)
    return fr
def tipTop(T,Wd,soft):
    worst=1e9; wf=None
    for f in range(2420,2491):
        c=him.cam(ease.camAt(f,T,Wd,soft)); r=R[f]
        ys=[p[1] for p in him.outline(r,c)]
        if min(ys)<worst: worst=min(ys); wf=f
    return round(worst),wf
if __name__=='__main__':
    T=[2436,64,0.85]; Wd=[2446,0.65,1.2]
    for w in WORDS: print(w,cut(T,Wd,1.5,w,True))
    print('tip top min (1920 rows, understated by ~32):',tipTop(T,Wd,1.5))
