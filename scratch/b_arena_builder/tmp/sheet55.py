from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage as ndi
import sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
W=1280; LB=16; HEAD=44
o=lambda p: Image.open(p).convert('RGB')
F=[10047,10076,10106,10166]
def button(im):
    b=np.asarray(im).astype(int)
    org=(b[...,0]>150)&(b[...,1]>40)&(b[...,1]<150)&(b[...,2]<100)&(b[...,0]>b[...,1]*1.6)
    lab,n=ndi.label(org); sizes=ndi.sum(org,lab,range(1,n+1)); k=int(np.argmax(sizes))+1
    ys,xs=np.nonzero(lab==k); return (xs.min()+xs.max())//2,(ys.min()+ys.max())//2,int(sizes[k-1])
LINE2='Scratch join: wreck helper OLD head 1830147b (WITHOUT its lip dust change), camera fb655c61. The room goes from dusk to day over these frames (the order is for the return of the day).'
# 55a: whole frames
TW,TH=640,360
H=HEAD+2*(TH+LB)
for part,frames in (('a',F[:2]),('b',F[2:])):
    s=Image.new('RGB',(W,H),(16,16,18)); d=ImageDraw.Draw(s)
    d.text((6,5),f'ARENA sheet 55{part}: THE WISPS OVER THE LAST BURN THIN WITH THE RETURN OF THE DAY, whole frames (film only; my tree on f11d657e, uncommitted, NOT PUSHED; draft tier).',font=font(12),fill=(240,240,240))
    d.text((6,24),LINE2,font=font(10),fill=(200,200,200))
    for r,(tag,name,col) in enumerate([('wb','BEFORE',(180,180,180)),('wa','AFTER',(255,220,150))]):
        y=HEAD+r*(TH+LB)
        for i,f in enumerate(frames):
            s.paste(o(f'/tmp/s197-{f}-{tag}.png').resize((TW,TH),Image.LANCZOS),(i*TW,y))
            d.rectangle((i*TW,y+TH,i*TW+TW,y+TH+LB),fill=(0,0,0)); d.text((i*TW+4,y+TH+1),f'{name} {f} whole',font=font(10),fill=col)
    s.save(f'/tmp/c8s-arena-sheet55{part}-wisps.png',optimize=True); print(part,s.size, s.size[0]*s.size[1]/1e6)
# 55c, 55d: cuts round the button at real size
CW,CH=640,400
H=HEAD+2*(CH+LB)
HAND={10047:(1210,580)}
for part,frames in (('c',F[:2]),('d',F[2:])):
    s=Image.new('RGB',(W,H),(16,16,18)); d=ImageDraw.Draw(s)
    d.text((6,5),f'ARENA sheet 55{part}: THE WISPS, cuts round the Submit button at REAL SIZE, before (top) and after (bottom) (film only; uncommitted, NOT PUSHED; draft tier).',font=font(12),fill=(240,240,240))
    d.text((6,24),LINE2,font=font(10),fill=(200,200,200))
    for i,f in enumerate(frames):
        cx,cy,n=button(o(f'/tmp/s197-{f}-wb.png'))
        if f in HAND: cx,cy=HAND[f]
        x0=max(0,min(1920-CW,cx-CW//2)); y0=max(0,min(1080-CH,cy-300))
        for j,(tag,name,col) in enumerate([('wb','BEFORE',(180,180,180)),('wa','AFTER',(255,220,150))]):
            y=HEAD+j*(CH+LB)
            s.paste(o(f'/tmp/s197-{f}-{tag}.png').crop((x0,y0,x0+CW,y0+CH)),(i*CW,y))
            d.rectangle((i*CW,y+CH,i*CW+CW,y+CH+LB),fill=(0,0,0)); d.text((i*CW+4,y+CH+1),f'{name} {f} REAL SIZE x {x0}..{x0+CW}, y {y0}..{y0+CH}' + (' (the button lies under the beam here)' if f in HAND else ''),font=font(10),fill=col)
        print(f,'button',cx,cy,n)
    s.save(f'/tmp/c8s-arena-sheet55{part}-wisps.png',optimize=True); print(part,s.size, s.size[0]*s.size[1]/1e6)
