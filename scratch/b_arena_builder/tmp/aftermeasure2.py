import sys
from PIL import Image
import numpy as np
from scipy import ndimage
def load(f,tag): return np.asarray(Image.open(f'/tmp/s197-{f}-{tag}.png').convert('RGB')).astype(int)
def grow(box,n,shape):
    x0,y0,x1,y1=box; return (max(0,x0-n),max(0,y0-n),min(shape[1]-1,x1+n),min(shape[0]-1,y1+n))
def count(d,box): x0,y0,x1,y1=box; return int((d[y0:y1+1,x0:x1+1]>2).sum())
def boxes(B):
    r,g,b=B[...,0],B[...,1],B[...,2]; out={}
    orange=(r>215)&(g>85)&(g<150)&(b<70)
    lab,n=ndimage.label(orange)
    if n:
        sizes=ndimage.sum(orange,lab,range(1,n+1)); k=int(np.argmax(sizes))+1
        ys,xs=np.nonzero(lab==k); out['face']=(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max()))
    # the words Click to submit: dark glyphs in a row on the pale page above the button
    if 'face' in out:
        fx0,fy0,fx1,fy1=out['face']
        mx=B.max(axis=2); mn=B.min(axis=2)
        dark=(mx<95); reg=np.zeros_like(dark); reg[0:max(0,fy0-150), max(0,fx0-150):fx1+150]=True
        pale=ndimage.uniform_filter((mn>170).astype(float),size=61)>0.55
        lab,n=ndimage.label(dark&reg&pale)
        gl=[]
        for i,s in enumerate(ndimage.find_objects(lab)):
            h=s[0].stop-s[0].start; w=s[1].stop-s[1].start
            if 18<=h<=90 and 4<=w<=110 and (lab[s]==i+1).sum()>60: gl.append((s[1].start,s[0].start,s[1].stop-1,s[0].stop-1))
        if len(gl)>=9:
            cy=np.median([(a[1]+a[3])/2 for a in gl]); gl=[a for a in gl if abs((a[1]+a[3])/2-cy)<40]
            if len(gl)>=9: out['words']=(min(a[0] for a in gl),min(a[1] for a in gl),max(a[2] for a in gl),max(a[3] for a in gl))
    # the arrow: the white body with the blackest ring about it
    white=B.min(axis=2)>232
    lab,n=ndimage.label(white)
    best=None
    if n:
        sizes=ndimage.sum(white,lab,range(1,n+1)); black=B.max(axis=2)<50; fc=((out["face"][0]+out["face"][2])/2,(out["face"][1]+out["face"][3])/2) if "face" in out else (960,540)
        for k in np.argsort(sizes)[::-1][:12]:
            if sizes[k]<1200: break
            sl=ndimage.find_objects(lab)[k]; y0,y1,x0,x1=max(0,sl[0].start-12),sl[0].stop+12,max(0,sl[1].start-12),sl[1].stop+12
            body=lab[y0:y1,x0:x1]==k+1; ring=ndimage.binary_dilation(body,iterations=8)&~body
            share=float(black[y0:y1,x0:x1][ring].mean())
            if share>0.2 and (best is None or abs((sl[1].start+sl[1].stop)/2-fc[0])+abs((sl[0].start+sl[0].stop)/2-fc[1])<best[0]): best=(abs((sl[1].start+sl[1].stop)/2-fc[0])+abs((sl[0].start+sl[0].stop)/2-fc[1]),(sl[1].start,sl[0].start,sl[1].stop-1,sl[0].stop-1),k+1)
        if best:
            out['arrow']=best[1]; out['arrowmask']=ndimage.binary_dilation(lab==best[2],iterations=10)
            x0,y0,x1,y1=best[1]; out['figure']=(max(0,x0-120),max(0,y0-40),min(B.shape[1]-1,x1+120),min(B.shape[0]-1,y1+70))
    return out
def measure(f,on='On',off='Off'):
    A=load(f,on); B=load(f,off); d=np.abs(A-B).max(axis=2); bx=boxes(B)
    res={'frame':f,'changed8':float((d>8).mean())*100}
    for k in ('face','words'):
        res[k]=count(d,grow(bx[k],10,d.shape)) if k in bx else None
    res['arrow']=int((d[bx['arrowmask']]>2).sum()) if 'arrow' in bx else None
    res['figure']=count(d,bx['figure']) if 'figure' in bx else None
    res['boxes']={k:v for k,v in bx.items() if k!='arrowmask'}
    return res
if __name__=='__main__':
    for f in sys.argv[3:]:
        r=measure(int(f),sys.argv[1],sys.argv[2]); print(r)
