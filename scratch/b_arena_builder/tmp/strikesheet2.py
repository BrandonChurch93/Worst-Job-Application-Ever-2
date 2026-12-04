from PIL import Image, ImageDraw
import sys, numpy as np
sys.path.insert(0,'/tmp')
from sheet76 import font
T='S7'; HH=46
def lab(d,x,y,t):
    d.rectangle((x,y,x+len(t)*7+12,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font(11),fill=(255,220,150))
K={9562:1,9563:0.7,9564:0.5,9569:0.5,9570:0.25}
S=Image.new('RGB',(2400,HH+270),(16,16,18)); d=ImageDraw.Draw(S)
d.text((8,4),"ARENA sheet 87a: the far stroke's cold light on the near smoke column, round 2 (rim, band, unlike billows, cut below the stroke's end): the five lit frames whole at 480, WITH the trial. SCRATCH ONLY, not committed.",font=font(12),fill=(240,240,240))
d.text((8,18),"Tree /tmp/c8s-j15 = join cb4be3a6 + the sky helper's far-strike patch (uncommitted) + my trial in src/arena/lava/fire.ts (uncommitted). Draws at 960, tier draft, shown at half size.",font=font(12),fill=(240,240,240))
d.text((8,32),"Light state: the storm dusk of the fall (FALL 9558 to DOWN 9607); the stroke's strength (farStrikeNow().k) is written on each tile. Place and strength are read from farStrikeNow(), no frame number.",font=font(12),fill=(240,240,240))
for i,f in enumerate(K):
    S.paste(Image.open(f'/tmp/p197-{f}-{T}.png').convert('RGB').resize((480,270),Image.LANCZOS),(i*480,HH)); lab(d,i*480,HH,f"{f} WITH, strength {K[f]}")
S.save('/tmp/c8s-arena-sheet87a.png',optimize=True); print('87a',S.size,round(S.size[0]*S.size[1]/1e6,3))
A=Image.open('/tmp/s197-9562-S0.png').convert('RGB'); B=Image.open(f'/tmp/s197-9562-{T}.png').convert('RGB')
c=(1390,0,1800,560); w=c[2]-c[0]; h=c[3]-c[1]
c2=(660,0,940,280); w2=c2[2]-c2[0]; h2=c2[3]-c2[1]
S=Image.new('RGB',(2*w+2*w2,HH+h),(16,16,18)); d=ImageDraw.Draw(S)
d.text((8,4),"ARENA sheet 87b: the column at REAL SIZE (1920 draw, cut x 1390 to 1800, y 0 to 560), 9562 without | with; right: 9564 and 9570 at 960 (cut x 660 to 940, y 0 to 280), without | with. SCRATCH ONLY.",font=font(12),fill=(240,240,240))
d.text((8,18),"Tree /tmp/c8s-j15 = join cb4be3a6 + the sky helper's far-strike patch (uncommitted) [+ my trial in fire.ts where marked WITH].",font=font(12),fill=(240,240,240))
d.text((8,32),"Light state: the storm dusk of the fall; the far stroke at strength 1 on 9562, 0.5 on 9564, 0.25 on 9570.",font=font(12),fill=(240,240,240))
S.paste(A.crop(c),(0,HH)); S.paste(B.crop(c),(w,HH)); lab(d,0,HH,"9562 WITHOUT, real size"); lab(d,w,HH,"9562 WITH, real size")
for j,f in enumerate((9564,9570)):
    for i,t in enumerate(('S0',T)):
        S.paste(Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB').crop(c2),(2*w+i*w2,HH+j*h2)); lab(d,2*w+i*w2,HH+j*h2,f"{f} {'WITHOUT' if t=='S0' else 'WITH'}, at 960")
S.save('/tmp/c8s-arena-sheet87b.png',optimize=True); print('87b',S.size,round(S.size[0]*S.size[1]/1e6,3))
# counts at 960
for f in K:
    a=np.asarray(Image.open(f'/tmp/p197-{f}-S0.png').convert('RGB')).astype(int); b=np.asarray(Image.open(f'/tmp/p197-{f}-{T}.png').convert('RGB')).astype(int)
    dd=np.abs(a-b).max(axis=2); ys,xs=np.nonzero(dd>0)
    # the stroke's end: lowest row with a near-white px of the bolt left of the column
    bolt=(a.min(axis=2)>235); bolt[:, :700]=False; bolt[:, 900:]=False; bolt[300:]=False
    by=np.nonzero(bolt.any(axis=1))[0]; end=int(by.max()) if len(by) else -1
    L=(b-a).mean(axis=2); col=L[:, 700:900].max(axis=1); lit=np.nonzero(col>8)[0]
    print(f"{f} (strength {K[f]}): {len(xs)} px differ, x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}, largest {int(dd.max())}; stroke's last white row {end}; lowest row lifted over 8 levels {int(lit.max()) if len(lit) else 'none'}; lowest row with any change {ys.max()}; px changed below row 300 (fire and floor): {int((dd[300:]>0).sum())}; px changed outside x 700 to 900: {int((dd[:, :700]>0).sum()+(dd[:, 900:]>0).sum())}")
