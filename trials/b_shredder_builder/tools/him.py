import json, math, numpy as np
from PIL import Image
W,H=1920,1080
def rows(path='/home/user/workspace/scratch/cam.jsonl'):
    return {r['frame']:r for r in map(json.loads,open(path))}
def cam(c):
    eye=np.array(c['eye'],float); tgt=np.array(c['target'],float); up=np.array(c['up'],float)
    f=tgt-eye; f/=np.linalg.norm(f)
    r=np.cross(f,up); r/=np.linalg.norm(r); u=np.cross(r,f)
    return eye,f,r,u,(H/2)/math.tan(math.radians(c['fov'])/2)
def proj(c,px,py,z=0):
    eye,f,r,u,k=c
    p=np.array([px-960,540-py,z])-eye; zc=p@f
    return (W/2+k*(p@r)/zc, H/2-k*(p@u)/zc)
# his outline in his own px from the tip (x east, y south), 70 tall at 1080: tip, right wing, notch, tail right, tail left, notch, left wing
OUT=[(0,0),(46,46),(27,47),(38,72),(27,77),(15,52),(0,65)]
def outline(r,c):
    a=r['lean']+r['spin']; pts=[]
    for x,y in OUT:
        y2=y*r['squash']
        X=r['x']+x*math.cos(a)-y2*math.sin(a); Y=r['y']+x*math.sin(a)+y2*math.cos(a)
        pts.append(proj(c,X,Y,r['z']+3))
    return pts
def middle(r,c):
    a=r['lean']+r['spin']; x,y=13,36*r['squash']
    return proj(c,r['x']+x*math.cos(a)-y*math.sin(a), r['y']+x*math.sin(a)+y*math.cos(a), r['z']+3)
def luma(im): 
    a=np.asarray(im.convert('RGB'),float); return a@np.array([0.2126,0.7152,0.0722])
def measure(path,r,c,share=0.22):
    im=Image.open(path); L=luma(im); pts=outline(r,c)
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
    m=middle(r,c); rad=max(3,share*min(max(xs)-min(xs),max(ys)-min(ys)))
    yy,xx=np.mgrid[0:H,0:W]; mask=(xx-m[0])**2+(yy-m[1])**2<=rad*rad
    v=L[mask]
    return dict(mid=(round(m[0]),round(m[1])),box=(round(min(xs)),round(min(ys)),round(max(xs)),round(max(ys))),wide=round(max(xs)-min(xs)),tall=round(max(ys)-min(ys)),median=float(np.median(v)) if v.size else None,n=int(v.size))
def head(path,r,c,shrink=0.5):
    # median luma inside the head's triangle (tip, right wing, left wing), shrunk toward its middle
    from PIL import ImageDraw
    im=Image.open(path); L=luma(im); pts=outline(r,c)
    tri=[pts[0],pts[1],pts[6]]; cx=sum(p[0] for p in tri)/3; cy=sum(p[1] for p in tri)/3
    tri=[(cx+(p[0]-cx)*shrink, cy+(p[1]-cy)*shrink) for p in tri]
    m=Image.new('L',(W,H),0); ImageDraw.Draw(m).polygon(tri,fill=255)
    v=L[np.asarray(m)>0]
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
    return dict(median=float(np.median(v)) if v.size else None,n=int(v.size),wide=round(max(xs)-min(xs)),tall=round(max(ys)-min(ys)),top=round(min(ys)),box=(round(min(xs)),round(min(ys)),round(max(xs)),round(max(ys))))
