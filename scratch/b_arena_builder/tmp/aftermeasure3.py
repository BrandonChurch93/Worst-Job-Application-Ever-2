import sys
from PIL import Image
import numpy as np
from scipy import ndimage
def load(f,tag): return np.asarray(Image.open(f'/tmp/s197-{f}-{tag}.png').convert('RGB')).astype(int)
def things(J):
    """The five things on the join's own picture: masks of the face, the word, the housing, the letters, the figure."""
    r,g,b=J[...,0],J[...,1],J[...,2]; out={}; H,W=r.shape
    orange=(r>215)&(g>85)&(g<150)&(b<70)
    lab,n=ndimage.label(orange)
    if not n: return out
    sizes=ndimage.sum(orange,lab,range(1,n+1)); k=int(np.argmax(sizes))+1
    blob=lab==k; filled=ndimage.binary_fill_holes(ndimage.binary_closing(blob,iterations=3))
    ys,xs=np.nonzero(filled); fb=(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())); out['facebox']=fb
    out['face']=filled&blob; out['word']=filled&~blob
    hous=ndimage.binary_dilation(filled,iterations=16)&~filled
    out['housing']=hous; out['housing ring']=ndimage.binary_dilation(filled,iterations=26)&~ndimage.binary_dilation(filled,iterations=16)
    fc=((fb[0]+fb[2])/2,(fb[1]+fb[3])/2)
    # the letters Click to submit: dark glyphs in a row on the pale page above the button
    mx=J.max(axis=2); mn=J.min(axis=2)
    reg=np.zeros((H,W),bool); reg[0:max(0,fb[1]-150), max(0,fb[0]-150):fb[2]+150]=True
    pale=ndimage.uniform_filter((mn>170).astype(float),size=61)>0.55
    cand=(mx<140)&reg&pale
    lab2,n2=ndimage.label(cand); gl=[]
    for i,s in enumerate(ndimage.find_objects(lab2)):
        h=s[0].stop-s[0].start; w=s[1].stop-s[1].start
        if 18<=h<=90 and 4<=w<=110 and (lab2[s]==i+1).sum()>60: gl.append((i+1,(s[0].start+s[0].stop)/2))
    if len(gl)>=9:
        cy=np.median([a[1] for a in gl]); keep=[a[0] for a in gl if abs(a[1]-cy)<40]
        if len(keep)>=9:
            m=np.isin(lab2,keep); out['letters']=m; out['letters ring']=ndimage.binary_dilation(m,iterations=10)&~m
            ys,xs=np.nonzero(m); out['lettersbox']=(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max()))
    # the figure: the white body with a black rim nearest the button, and the black limbs joined to it
    white=mn>232; lab3,n3=ndimage.label(white); best=None
    if n3:
        sz=ndimage.sum(white,lab3,range(1,n3+1)); objs=ndimage.find_objects(lab3)
        for k in np.argsort(sz)[::-1][:20]:
            if sz[k]<1000: break
            sl=objs[k]; cx=(sl[1].start+sl[1].stop)/2; cy=(sl[0].start+sl[0].stop)/2
            if cx>=fc[0] or cy<fb[1]-200 or sl[1].start<3: continue
            far=abs(cx-fc[0])+abs(cy-fc[1])
            if best is None or far<best[0]: best=(far,k+1,sl)
        if best:
            body=ndimage.binary_fill_holes(lab3==best[1]); sl=best[2]
            box=(max(0,sl[1].start-130),max(0,sl[0].start-50),min(W,sl[1].stop+130),min(H,sl[0].stop+80))
            inbox=np.zeros((H,W),bool); inbox[box[1]:box[3],box[0]:box[2]]=True
            near=ndimage.binary_dilation(body,iterations=9)
            blk=(mx<40)&inbox; lab4,n4=ndimage.label(blk|near); kk=lab4[np.nonzero(body)][0]
            fig=(lab4==kk)&~(near&~body&(mx>=40))
            # his own px inside his rim: without the outermost row of px, where his edge is blended with the ground; that row counts with the ring
            own=ndimage.binary_erosion(fig,iterations=1); out['figure']=own; out['figure ring']=ndimage.binary_dilation(fig,iterations=10)&~own&~filled
            ys,xs=np.nonzero(fig); out['figurebox']=(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max()))
    return out
# Frames on which the beam still burns over the figure: the finder cannot tell its white body from the beam, so the figure is a box set by eye there.
FIGBOX={10046:None,10056:(190,610,640,850),10060:None,10061:None,10062:None}
def measure(f,on='On',join='Jn'):
    A=load(f,on); J=load(f,join); d=np.abs(A-J).max(axis=2); up=(A-J).max(axis=2); t=things(J)
    if f in FIGBOX:
        for k in ('figure','figure ring','figurebox'): t.pop(k,None)
        b=FIGBOX[f]
        if b:
            m=np.zeros(d.shape,bool); m[b[1]:b[3],b[0]:b[2]]=True; t['figure']=m; t['figurebox']=b
            t['figure ring']=ndimage.binary_dilation(m,iterations=10)&~m
    res={'frame':f}
    # the trench: what is black on the join (no channel over 60) in the lower two thirds of the picture, and how much of it is still black with the smoke on
    H=d.shape[0]; tr=(J.max(axis=2)<60); tr[:H//4]=False
    res['trench']=(int(tr.sum()), round(float((A.max(axis=2)[tr]<60).mean())*100,1) if tr.any() else 100.0, round(float((A.max(axis=2)[tr]-J.max(axis=2)[tr]).mean()),2) if tr.any() else 0.0)
    for k in ('face','word','housing','letters','figure'):
        res[k]=(int((d[t[k]]>0).sum()), int(d[t[k]].max()) if t[k].any() else 0, int(t[k].sum())) if k in t else None
    for k in ('housing ring','letters ring','figure ring'):
        res[k]=(int((up[t[k]]>8).sum()), int(up[t[k]].max())) if k in t else None
    res['boxes']={k:t[k] for k in ('facebox','lettersbox','figurebox') if k in t}
    res['all']=round(float((d>8).mean())*100,2)
    return res,t
if __name__=='__main__':
    for f in sys.argv[3:]:
        r,_=measure(int(f),sys.argv[1],sys.argv[2]); print(r)
