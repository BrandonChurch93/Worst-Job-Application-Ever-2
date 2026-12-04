import sys, math, itertools, numpy as np, him, views
W,H=1920,1080
def glass(c, y_edge=664, x0=128, x1=1000, n=24):
    eye,f,r,u,k=c; cnt=0; tot=0
    for i in range(n):
        for j in range(n):
            px=(i+0.5)*W/n; py=(j+0.5)*H/n
            d=f*k+r*(px-960)-u*(py-540)
            tot+=1
            if d[2]>=0: cnt+=1; continue
            t=-eye[2]/d[2]; g=eye+d*t; X=g[0]+960; Y=540-g[1]
            if Y<y_edge and x0<=X<=x1: cnt+=1
    return cnt/tot
def rep(name,v,frames,R):
    c=him.cam(views.raw(v)); out=[]
    for f in frames:
        r=R[f]; pts=him.outline(r,c); xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
        out.append((f,round(max(xs)-min(xs)),round(min(ys)),round(min(xs)),round(max(xs)),round(max(ys))))
    m=him.proj(c,668,800,34); a=him.proj(c,616,800,34); b=him.proj(c,720,800,34)
    mark=views.state(views.box(c,640,827,696,838,36)); kn=him.proj(c,732.7,825,44)
    knob='in' if 0<=kn[0]<=W and 0<=kn[1]<=H else 'out'
    print(name,v,'| him (f,wide,top,x0,x1,bottom):',out,'| mouth (%d,%d) gap %d px at 1920'%(m[0],m[1],abs(b[0]-a[0])),'| glass %.2f'%glass(c),'| mark',mark,'knob',knob,'(%d,%d)'%(kn[0],kn[1]))
if __name__=='__main__':
    R=him.rows(sys.argv[1]); frames=[int(x) for x in sys.argv[2].split(',')]
    for line in sys.stdin:
        p=line.split()
        if p: rep(p[0],[float(x) for x in p[1:9]],frames,R)
