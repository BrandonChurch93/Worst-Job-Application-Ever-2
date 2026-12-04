from PIL import Image
import numpy as np, sys
T=sys.argv[1]; frames=[int(v) for v in sys.argv[2:]]
box=(0,330,460,860)
o=lambda f,t: np.asarray(Image.open('/tmp/s197-%d-%s.png'%(f,t)).convert('RGB').crop(box)).astype(int)
masks={}
for f in frames:
    a=o(f,T); b=o(f,T+'nf'); d=np.abs(a-b).max(2)
    fl=(d>30)&(a[...,0]>150)&(a[...,0]>1.4*a[...,2])&((a[...,0]-b[...,0])>10)
    masks[f]=fl
    ys,xs=np.nonzero(fl)
    px=a[fl]; yel=(px[:,0]>=235)&(px[:,1]>=200)
    # widths: lowest sixth against the middle third of its height
    y0,y1=ys.min(),ys.max(); h=y1-y0
    wid=lambda ya,yb: float(np.median([fl[y].sum() for y in range(int(ya),int(yb)) if fl[y].sum()>0] or [0]))
    low=(ys>y0+h/2)
    yl=(px[low][:,0]>=235)&(px[low][:,1]>=200)
    print(f,'near flame px',int(fl.sum()),'box',(int(xs.min()),int(y0+box[1]),int(xs.max()),int(y1+box[1])),'median',tuple(int(v) for v in np.median(px,axis=0)),'yellow share (r 235+, g 200+)',round(float(yel.mean())*100),'in 100; lower half',round(float(yl.mean())*100),'| width lowest sixth',wid(y1-h/6,y1),'middle third',wid(y0+h/3,y0+2*h/3))
for f,g in zip(frames,frames[1:]):
    if g==f+1: print('  shared px',f,'to',g,':',round(float((masks[f]&masks[g]).sum()/max(masks[f].sum(),1))*100),'in 100 of',f)
