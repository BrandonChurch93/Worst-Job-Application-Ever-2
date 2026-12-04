# The wreck helper's five zones, rebuilt from its words (its mail of 03:41Z; its script is not in this sandbox).
# Its sizes are for a draft of 960 by 540 with the button 175 px wide; here every size is scaled by the button's width over 175.
import numpy as np
from scipy import ndimage
def wzones(J, A):
    r,g,b=J[...,0],J[...,1],J[...,2]; H,W=r.shape; out={}
    orange=(r>200)&(g>70)&(g<140)&(b<70)
    lab,n=ndimage.label(orange)
    if not n: return out
    sz=ndimage.sum(orange,lab,range(1,n+1)); k=int(np.argmax(sz))+1
    piece=lab==k; button=ndimage.binary_fill_holes(piece)
    ys,xs=np.nonzero(button); x0,y0,x1,y1=int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())
    s=(x1-x0+1)/175.0; out['scale']=round(s,2); out['box']=(x0,y0,x1,y1)
    px=lambda v,least=1: max(least,int(round(v*s)))
    mn=J.min(axis=2); mx=J.max(axis=2)
    inner=ndimage.binary_erosion(button,iterations=px(2))
    white=mn>150
    out['face']=inner&~white
    out['word']=button&white
    hw=max(px(9),int(round(4*s/ (s if s<1 else 1))) if False else max(px(9),4))
    grown=ndimage.binary_dilation(button,iterations=hw)
    out['housing']=grown&~inner&~(button&white)
    out['housing ring']=ndimage.binary_dilation(grown,iterations=px(10))&~grown
    cx=(x0+x1)/2
    box=np.zeros((H,W),bool); ya,yb=max(0,int(y0-300*s)),max(0,int(y0-250*s)); box[ya:yb, max(0,int(cx-110*s)):min(W,int(cx+110*s))]=True
    let=(mx<120)&box
    if let.any():
        out['letters']=let; out['letters ring']=ndimage.binary_dilation(let,iterations=px(10))&~let
    cx=(x0+x1)/2
    pw=(mn>238)&(A.min(axis=2)>238); pw[:, int(x0):]=False
    lab2,n2=ndimage.label(pw)
    if n2:
        sz2=ndimage.sum(pw,lab2,range(1,n2+1))
        # The largest pure white piece may be a patch of the pale floor (seen at 10176 and 10248: a piece at the left edge).
        # The arrow is taken as the pure white piece nearest the button's middle among those large enough and not at the picture's edge.
        best=None; k2=int(np.argmax(sz2))+1; objs=ndimage.find_objects(lab2); cy0=(y0+y1)/2
        for kk in np.nonzero(sz2>=600*s*s/4)[0]:
            sl=objs[kk]
            if sl[1].start<3 or sl[0].start<3 or sl[0].stop>H-3: continue
            far=abs((sl[1].start+sl[1].stop)/2-cx)+abs((sl[0].start+sl[0].stop)/2-cy0)
            if best is None or far<best: best=far; k2=int(kk)+1
        if sz2[k2-1]>=200*s*s/4:
            body=lab2==k2
            near=ndimage.binary_dilation(body,iterations=px(70))
            blk=(mx<30)&near
            lab3,n3=ndimage.label(blk|ndimage.binary_dilation(body,iterations=2))
            ids=np.unique(lab3[body]); ids=ids[ids>0]
            arrow=np.isin(lab3,ids)&(body|blk)
            out['arrow']=arrow; out['arrow ring']=ndimage.binary_dilation(arrow,iterations=px(10))&~arrow&~grown
    return out
def wcount(A,J):
    d=np.abs(A-J).max(axis=2); up=(A-J).max(axis=2); z=wzones(J,A); res={'scale':z.get('scale'),'box':z.get('box')}
    for k in ('face','word','housing','letters','arrow'):
        res[k]=(int((d[z[k]]>0).sum()), int(d[z[k]].max()) if z[k].any() else 0, int(z[k].sum())) if k in z else None
    for k in ('housing ring','letters ring','arrow ring'):
        res[k]=(int((up[z[k]]>8).sum()), int(up[z[k]].max()) if z[k].any() else 0, int(z[k].sum())) if k in z else None
    return res,z
if __name__=='__main__':
    import sys
    from PIL import Image
    ld=lambda f,t: np.asarray(Image.open(f'/tmp/s197-{f}-{t}.png').convert('RGB')).astype(int)
    for f in sys.argv[3:]:
        r,_=wcount(ld(f,sys.argv[1]),ld(f,sys.argv[2])); print(f,r)
