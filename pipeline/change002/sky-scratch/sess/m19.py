import sys, numpy as np
from PIL import Image
T=sys.argv[1]; Z=sys.argv[2] if len(sys.argv)>2 else 'yrH0'
def L(t,f): return np.asarray(Image.open(f'K/{t}-f{f}.png').convert('RGB')).astype(int)
yy,xx=np.mgrid[0:540,0:960]
boxes={'machine top':(290,530,70,250),'him':(600,840,205,385),'left gun':(0,200,200,540),'floor middle':(150,700,400,540),'plates him to machine':(520,640,250,330),'far right plates':(720,960,360,540),'far ridge right':(780,960,240,330),'sky low':(0,600,0,60)}
for f in [int(v) for v in sys.argv[3:]] or [9562]:
    a=L(T,f); z=L(Z,f); d=a-z; lum=d.mean(2)
    print(f,T,'vs',Z,'px differ',int((np.abs(d).max(2)>0).sum()),'frame mean',round(float(a.mean()),2),round(float(z.mean()),2),'| darker: mean over 3:',int((lum<-3).sum()),'any channel over 3:',int((d.min(2)<-3).sum()),'worst',int(d.min()))
    for nm,(x0,x1,y0,y1) in boxes.items():
        b=lum[y0:y1,x0:x1]; lit=b[b>8]
        runs=[]
        for row in (b>8):
            n=0
            for v in row:
                if v: n+=1
                elif n: runs.append(n); n=0
            if n: runs.append(n)
        print(f'   {nm}: mean add {np.round(d[y0:y1,x0:x1].reshape(-1,3).mean(0),2)} lit over 8: {(b>8).mean()*100:.1f} in 100, median of lit {int(np.median(lit)) if lit.size else 0} p90 {int(np.percentile(lit,90)) if lit.size else 0} max {int(b.max())} run median {int(np.median(runs)) if runs else 0} p75 {int(np.percentile(runs,75)) if runs else 0}')
    hb=(slice(205,385),slice(600,840))
    print('   him 255-flat px',int((z[hb].min(2)>=255).sum()),'->',int((a[hb].min(2)>=255).sum()),'near black (<30)',int((z[hb].max(2)<30).sum()),'->',int((a[hb].max(2)<30).sum()))
