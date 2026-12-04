from PIL import Image, ImageDraw
import sys, numpy as np
sys.path.insert(0,'/tmp')
from sheet76 import font
T='S14'; Z='Z0'; HH=46
def lab(d,x,y,t):
    d.rectangle((x,y,x+len(t)*7+12,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font(11),fill=(255,220,150))
K={9562:1,9564:0.5}
W=(240,240,240)
S=Image.new('RGB',(1920,HH+540),(16,16,18)); d=ImageDraw.Draw(S)
d.text((8,4),"ARENA sheet 92a: the far stroke's cold light on the near smoke column, trial 60 with the lower end falling off over 35 px above the stroke's foot: 9562 WHOLE at 960, without | with. SCRATCH ONLY, not committed.",font=font(12),fill=W)
d.text((8,18),"Tree /tmp/c8s-j15 = join cb4be3a6 + the sky helper's far-strike-z16 patch (97df80f9, uncommitted) [+ my trial in src/arena/lava/fire.ts (uncommitted) where marked WITH]. Draws at 960, tier draft.",font=font(12),fill=W)
d.text((8,32),"Light state: the storm dusk of the fall (FALL 9558 to DOWN 9607); the stroke at strength 1 (farStrikeNow().k). Place and strength are read from farStrikeNow(), no frame number.",font=font(12),fill=W)
S.paste(Image.open(f'/tmp/p197-9562-{Z}.png').convert('RGB'),(0,HH)); S.paste(Image.open(f'/tmp/p197-9562-{T}.png').convert('RGB'),(960,HH)); lab(d,0,HH,"9562 WITHOUT, whole at 960"); lab(d,960,HH,"9562 WITH, whole at 960")
S.save('/tmp/c8s-arena-sheet92a.png',optimize=True); print('88a',S.size,round(S.size[0]*S.size[1]/1e6,3))
def count(a,b,name,scale):
    dd=np.abs(a-b).max(axis=2); ys,xs=np.nonzero(dd>0)
    L=(b-a).mean(axis=2); lifted=L[dd>25*0+8]
    print(f"{name}: {len(xs)} px differ, x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}; largest lift (any channel) {int(dd.max())}; largest lift of the mean of the three channels {L.max():.0f}; median lift of px lifted over 8: {np.median(lifted):.0f}; lowest row lifted over 8 levels {int(np.nonzero((dd>8).any(axis=1))[0].max())}; px changed below row {300*scale}: {int((dd[300*scale:]>0).sum())}; px changed outside x {700*scale} to {900*scale}: {int((dd[:, :700*scale]>0).sum()+(dd[:, 900*scale:]>0).sum())}")
for f in K:
    a=np.asarray(Image.open(f'/tmp/p197-{f}-{Z}.png').convert('RGB')).astype(int); b=np.asarray(Image.open(f'/tmp/p197-{f}-{T}.png').convert('RGB')).astype(int)
    count(a,b,f"{f} at 960 (strength {K[f]})",1)
