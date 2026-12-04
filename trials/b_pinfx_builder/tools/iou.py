import sys, json, numpy as np
from PIL import Image
P='/home/user/workspace/pin741/out/work/pinfx/'
def mask(n,f):
    a=np.asarray(Image.open(P+n+'/%d.png'%f).convert('RGB')).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
    j=json.load(open(P+n+'/%d.json'%f)); x,y=round(j['ballX']),round(j['ballY'])
    m=(r>=170)&(g>=50)&(b<=0.6*r)&(r-b>=90)
    x0,y0=min(max(0,x-460),1920-750), min(max(0,y-470),1080-740)
    out=np.zeros((900,900),bool); c=m[max(0,y-450):y+60, max(0,x-450):x+450]
    oy=450-(y-max(0,y-450)); ox=450-(x-max(0,x-450)); out[oy:oy+c.shape[0], ox:ox+c.shape[1]]=c
    deep=(r>=100)&(r<=215)&(g<=0.38*r)&(b<=0.25*r)
    return out, a, x, y, int(deep[max(0,y-450):y+60, max(0,x-450):x+450].sum())
for n in sys.argv[1:]:
    ms={}
    for f in (6906,6910,6911,6912,6914,6918):
        try: ms[f]=mask(n,f)
        except Exception as e: pass
    for f in ms: print(n,f,'deep red px (r 100-215, g<=0.38r, b<=0.25r), thousands: %.1f'%(ms[f][4]/1e3))
    for a,b in ((6910,6911),(6911,6912),(6912,6914)):
        if a in ms and b in ms:
            A,B=ms[a][0],ms[b][0]; print(n,a,b,'shape shared (both / either): %d in 100'%round(100*(A&B).sum()/max(1,(A|B).sum())))
