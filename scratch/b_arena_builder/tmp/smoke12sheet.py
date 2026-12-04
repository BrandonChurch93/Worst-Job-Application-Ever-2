# usage: smoke12sheet.py T1 T2 NUM : way (1) against way (2) on 10250 and 10370 whole at 960; cuts of the strongest root; counts
from PIL import Image, ImageDraw
import sys, os, numpy as np
sys.path.insert(0,'/tmp')
from sheet76 import font
T1,T2,NUM=sys.argv[1:4]; HH=46
def lab(d,x,y,t):
    d.rectangle((x,y,x+len(t)*7+12,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font(11),fill=(255,220,150))
def head(d,lines):
    for i,t in enumerate(lines): d.text((8,4+14*i),t,font=font(12),fill=(240,240,240))
L2="Tree /tmp/smk = join cb4be3a6 + src/arena/afterblast.ts and its callers, uncommitted. Light: the day back after the blast. Draft tier, 960."
im=lambda f,t: Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB')
N1="WAY (1): two roots, smoke seen where it leaves the bed"; N2="WAY (2): a third root on the bed, strands lighter on the bed"
for n,(T,N) in (('a',(T1,N1)),('b',(T2,N2))):
    S=Image.new('RGB',(960,HH+1080),(16,16,18)); d=ImageDraw.Draw(S)
    head(d,[f"ARENA sheet {NUM}{n}: smoke of the walk, try 35, film frames 10250 (above) and 10370 (below) whole at 960. SCRATCH ONLY.",L2,N+". No join beside it on this sheet."])
    S.paste(im(10250,T),(0,HH)); S.paste(im(10370,T),(0,HH+540)); lab(d,0,HH,"10250"); lab(d,0,HH+540,"10370")
    S.save(f'/tmp/c8s-arena-sheet{NUM}{n}.png',optimize=True); print(NUM+n,S.size,round(S.size[0]*S.size[1]/1e6,3))
# cuts at real size: the strongest root with its strand, join beside; way 1 the upper left root, way 2 the roots east of the button
c1=(210,40,470,340); c2=(730,60,960,360)
W=2*(c1[2]-c1[0])+2*(c2[2]-c2[0]); S=Image.new('RGB',(W,HH+2*300),(16,16,18)); d=ImageDraw.Draw(S)
head(d,[f"ARENA sheet {NUM}c: CUTS AT REAL SIZE of the roots with their strands: upper row 10250, lower row 10370. SCRATCH ONLY.","Tree /tmp/smk = join cb4be3a6 + afterblast.ts and callers, uncommitted. Light: day back after the blast. Draft tier, 960.","Left pair: way (1), the root on the glowing upright seam; right pair: way (2), the roots east of the button. In each pair: the join, the try."])
for r,f in enumerate((10250,10370)):
    x=0
    for (c,T) in ((c1,'Jp'),(c1,T1),(c2,'Jp'),(c2,T2)):
        S.paste(im(f,T).crop(c),(x,HH+r*300)); lab(d,x,HH+r*300,f"{f} {'join' if T=='Jp' else 'try'} x {c[0]} to {c[2]}"); x+=c[2]-c[0]
S.save(f'/tmp/c8s-arena-sheet{NUM}c.png',optimize=True); print(NUM+'c',S.size,round(S.size[0]*S.size[1]/1e6,3))
def br(x): R,G,B=x[...,0],x[...,1],x[...,2]; return int(((R>200)&(G>80)&(G<190)&(B<110)&(R-B>110))[:,760:].sum())
for T,N in ((T1,'way (1)'),(T2,'way (2)')):
    for f in (10250,10310,10370):
        if not os.path.exists(f'/tmp/p197-{f}-{T}.png'): continue
        a=np.asarray(im(f,'Jp')).astype(int); b=np.asarray(im(f,T)).astype(int); L=(b-a).mean(axis=2); la=a.mean(axis=2); dd=np.abs(a-b).max(axis=2)
        bed=(la<70)&(dd>3); pale=(la>150)&(dd>8); wb=dd[76:121,545:781]; bb=dd[344:419,566:753]
        print(f"{N} {f}: black bed (join under 70) px changed over 3 levels {int(bed.sum())}, mean {L[bed].mean() if bed.any() else 0:+.1f}, px over 55 lighter {int((L[la<70]>55).sum())}, most {L[la<70].max():+.0f}; pale floor (join over 150) px changed over 8: {int(pale.sum())}, mean {L[pale].mean() if pale.any() else 0:+.0f}; bright crack px right of x 760: join {br(a)}, try {br(b)}; button box {int((bb>0).sum())} px; words box {int((wb>0).sum())} px; changed over 8 in the last 80 px before the right edge {int((dd[:,880:]>8).sum())} of {int((dd>8).sum())} in the frame")
