from PIL import Image, ImageDraw
import sys, numpy as np
sys.path.insert(0,'/tmp')
from sheet76 import font
T='S9'; Z='Z0'; HH=46
def lab(d,x,y,t):
    d.rectangle((x,y,x+len(t)*7+12,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font(11),fill=(255,220,150))
K={9562:1,9564:0.5,9570:0.25}
W=(240,240,240)
S=Image.new('RGB',(1920,HH+540),(16,16,18)); d=ImageDraw.Draw(S)
d.text((8,4),"ARENA sheet 88a: the far stroke's cold light on the near smoke column, round 3 (light added from the outline inward, in step with the stroke): 9562 WHOLE at 960, without | with. SCRATCH ONLY, not committed.",font=font(12),fill=W)
d.text((8,18),"Tree /tmp/c8s-j15 = join cb4be3a6 + the sky helper's far-strike-z16 patch (97df80f9, uncommitted) [+ my trial in src/arena/lava/fire.ts (uncommitted) where marked WITH]. Draws at 960, tier draft.",font=font(12),fill=W)
d.text((8,32),"Light state: the storm dusk of the fall (FALL 9558 to DOWN 9607); the stroke at strength 1 (farStrikeNow().k). Place and strength are read from farStrikeNow(), no frame number.",font=font(12),fill=W)
S.paste(Image.open(f'/tmp/p197-9562-{Z}.png').convert('RGB'),(0,HH)); S.paste(Image.open(f'/tmp/p197-9562-{T}.png').convert('RGB'),(960,HH)); lab(d,0,HH,"9562 WITHOUT, whole at 960"); lab(d,960,HH,"9562 WITH, whole at 960")
S.save('/tmp/c8s-arena-sheet88a.png',optimize=True); print('88a',S.size,round(S.size[0]*S.size[1]/1e6,3))
A=Image.open(f'/tmp/s197-9562-{Z}.png').convert('RGB'); B=Image.open(f'/tmp/s197-9562-{T}.png').convert('RGB')
c=(1390,0,1800,560); w=c[2]-c[0]; h=c[3]-c[1]
c2=(660,0,940,280); w2=c2[2]-c2[0]; h2=c2[3]-c2[1]
S=Image.new('RGB',(2*w+2*w2,HH+h),(16,16,18)); d=ImageDraw.Draw(S)
d.text((8,4),"ARENA sheet 88b: the column at REAL SIZE (1920 draw, cut x 1390 to 1800, y 0 to 560), 9562 without | with; right: 9564 and 9570 at 960 (cut x 660 to 940, y 0 to 280), without | with. SCRATCH ONLY.",font=font(12),fill=W)
d.text((8,18),"Tree /tmp/c8s-j15 = join cb4be3a6 + the sky helper's far-strike-z16 patch (uncommitted) [+ my trial in fire.ts where marked WITH].",font=font(12),fill=W)
d.text((8,32),"Light state: the storm dusk of the fall; the far stroke at strength 1 on 9562, 0.5 on 9564, 0.25 on 9570.",font=font(12),fill=W)
S.paste(A.crop(c),(0,HH)); S.paste(B.crop(c),(w,HH)); lab(d,0,HH,"9562 WITHOUT, real size"); lab(d,w,HH,"9562 WITH, real size")
for j,f in enumerate((9564,9570)):
    for i,t in enumerate((Z,T)):
        S.paste(Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB').crop(c2),(2*w+i*w2,HH+j*h2)); lab(d,2*w+i*w2,HH+j*h2,f"{f} {'WITHOUT' if t==Z else 'WITH'}, at 960, strength {K[f]}")
S.save('/tmp/c8s-arena-sheet88b.png',optimize=True); print('88b',S.size,round(S.size[0]*S.size[1]/1e6,3))
def count(a,b,name,scale):
    dd=np.abs(a-b).max(axis=2); ys,xs=np.nonzero(dd>0)
    L=(b-a).mean(axis=2); lifted=L[dd>25*0+8]
    print(f"{name}: {len(xs)} px differ, x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}; largest lift (any channel) {int(dd.max())}; largest lift of the mean of the three channels {L.max():.0f}; median lift of px lifted over 8: {np.median(lifted):.0f}; lowest row lifted over 8 levels {int(np.nonzero((dd>8).any(axis=1))[0].max())}; px changed below row {300*scale}: {int((dd[300*scale:]>0).sum())}; px changed outside x {700*scale} to {900*scale}: {int((dd[:, :700*scale]>0).sum()+(dd[:, 900*scale:]>0).sum())}")
for f in K:
    a=np.asarray(Image.open(f'/tmp/p197-{f}-{Z}.png').convert('RGB')).astype(int); b=np.asarray(Image.open(f'/tmp/p197-{f}-{T}.png').convert('RGB')).astype(int)
    count(a,b,f"{f} at 960 (strength {K[f]})",1)
count(np.asarray(A).astype(int),np.asarray(B).astype(int),"9562 at 1920 (strength 1)",2)
