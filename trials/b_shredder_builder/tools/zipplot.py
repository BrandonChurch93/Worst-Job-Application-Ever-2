import json,math,sys
from PIL import Image, ImageDraw
A=(0.409,0.912); O=[(0,0),(0,16.2),(3.9,12.6),(6.9,19),(9.6,17.8),(6.7,11.6),(11.8,11.6)]
N=15
def clip(poly,f,keep):
    out=[]
    for i in range(len(poly)):
        a=poly[i]; b=poly[(i+1)%len(poly)]
        fa=f(a); fb=f(b)
        if keep(fa): out.append(a)
        if keep(fa)!=keep(fb):
            u=fa/(fa-fb); out.append((a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u))
    return out
ac=lambda p:p[0]*A[1]-p[1]*A[0]
lo=min(map(ac,O)); hi=max(map(ac,O)); w=(hi-lo)/N
d=json.load(open('/home/user/workspace/scratch/zipdbg.json'))
UNIT=d['unit']; S=2.74*1.0
frames=d['out']; tw,th=230,260
img=Image.new('RGB',(tw*7,th*((len(frames)+6)//7)),'white'); dr=ImageDraw.Draw(img)
for n,o in enumerate(frames):
    ox=(n%7)*tw+70; oy=(n//7)*th+50
    for i in range(N):
        poly=clip(clip(O,lambda p:ac(p)-(lo+i*w),lambda v:v>=0),lambda p:ac(p)-(lo+(i+1)*w),lambda v:v<=0)
        if len(poly)<3: continue
        pts=[(p[0]*UNIT,-p[1]*UNIT) for p in poly]
        cx=sum(p[0] for p in pts)/len(pts); cy=sum(p[1] for p in pts)/len(pts)
        q=o['p'][i]; c=math.cos(q['rot']); s=math.sin(q['rot'])
        out=[]
        for x,y in pts:
            x-=cx;y-=cy
            X=c*x-s*y+cx+q['x']; Y=s*x+c*y+cy+q['y']
            out.append((ox+X*S,oy-Y*S))
        dr.polygon(out,fill=(235,235,235),outline=(20,20,20))
    dr.text((ox-60,oy-45),str(2828+o['f']),fill=(255,0,0))
img.save(sys.argv[1]); print(img.size)
