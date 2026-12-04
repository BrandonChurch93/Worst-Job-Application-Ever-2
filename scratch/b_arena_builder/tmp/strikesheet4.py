from PIL import Image, ImageDraw
import sys, numpy as np
sys.path.insert(0,'/tmp')
from sheet76 import font
Z='Z0'; HH=46
TA=sys.argv[1] if len(sys.argv)>1 else 'S10'; TB=sys.argv[2] if len(sys.argv)>2 else 'S11'
NA=sys.argv[3] if len(sys.argv)>3 else 'aim: mean lift 60, reach 0.4'; NB=sys.argv[4] if len(sys.argv)>4 else 'aim: mean lift 75, reach half'
def lab(d,x,y,t):
    d.rectangle((x,y,x+len(t)*7+12,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font(11),fill=(255,220,150))
K={9562:1,9564:0.5,9570:0.25}
W=(240,240,240)
def im(f,t): return Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB')
for nm,T,N in (('90a',TA,NA),('90b',TB,NB)):
    S=Image.new('RGB',(1920,HH+540),(16,16,18)); d=ImageDraw.Draw(S)
    d.text((8,4),f"ARENA sheet {nm}: the far stroke's cold light on the near smoke column, round 4 ({N}): 9562 WHOLE at 960, without | with. SCRATCH ONLY, not committed.",font=font(12),fill=W)
    d.text((8,18),"Tree /tmp/c8s-j15 = join cb4be3a6 + the sky helper's far-strike-z16 patch (97df80f9, uncommitted) [+ my trial in src/arena/lava/fire.ts (uncommitted) where marked WITH]. Draws at 960, tier draft.",font=font(12),fill=W)
    d.text((8,32),"Light state: the storm dusk of the fall (FALL 9558 to DOWN 9607); the stroke at strength 1 (farStrikeNow().k). Three whole tiles at 960 would pass 1.15 megapixels, so the two trials go as two pairs.",font=font(12),fill=W)
    S.paste(im(9562,Z),(0,HH)); S.paste(im(9562,T),(960,HH)); lab(d,0,HH,"9562 WITHOUT, whole at 960"); lab(d,960,HH,f"9562 WITH ({N}), whole at 960")
    S.save(f'/tmp/c8s-arena-sheet{nm}.png',optimize=True); print(nm,S.size,round(S.size[0]*S.size[1]/1e6,3))
c2=(660,0,940,280); w2=280; h2=280
S=Image.new('RGB',(6*w2,HH+2*h2),(16,16,18)); d=ImageDraw.Draw(S)
d.text((8,4),"ARENA sheet 90c: in step with the stroke: 9564 (strength 0.5, left three) and 9570 (strength 0.25, right three) at 960, cut x 660 to 940, y 0 to 280: without | 60 | 75. Lower row: 9562 (strength 1) and the lift alone.",font=font(12),fill=W)
d.text((8,18),"Tree /tmp/c8s-j15 = join cb4be3a6 + the sky helper's far-strike-z16 patch (uncommitted) [+ my trial in fire.ts where marked]. SCRATCH ONLY.",font=font(12),fill=W)
d.text((8,32),"Light state: the storm dusk of the fall. Lift tiles: with minus without, mean of channels, shown times 3 on black (not a picture of the film).",font=font(12),fill=W)
for j,f in enumerate((9564,9570)):
    for i,(t,n) in enumerate(((Z,'WITHOUT'),(TA,'60'),(TB,'75'))):
        S.paste(im(f,t).crop(c2),((j*3+i)*w2,HH)); lab(d,(j*3+i)*w2,HH,f"{f} {n}, k {K[f]}")
for i,(t,n) in enumerate(((Z,'WITHOUT'),(TA,'60'),(TB,'75'))):
    S.paste(im(9562,t).crop(c2),(i*w2,HH+h2)); lab(d,i*w2,HH+h2,f"9562 {n}, k 1")
a=np.asarray(im(9562,Z)).astype(int)
for i,(t,n) in enumerate(((TA,'60'),(TB,'75'))):
    b=np.asarray(im(9562,t)).astype(int); L=np.clip((b-a).mean(axis=2)*3,0,255).astype(np.uint8)
    S.paste(Image.fromarray(np.stack([L]*3,axis=2)).crop(c2),((3+i)*w2,HH+h2)); lab(d,(3+i)*w2,HH+h2,f"9562 lift alone x3, {n}")
S.save('/tmp/c8s-arena-sheet90c.png',optimize=True); print('90c',S.size,round(S.size[0]*S.size[1]/1e6,3))
def count(f,T):
    a=np.asarray(im(f,Z)).astype(int); b=np.asarray(im(f,T)).astype(int)
    dd=np.abs(a-b).max(axis=2); ys,xs=np.nonzero(dd>0); L=(b-a).mean(axis=2); m=L>8
    ys8,xs8=np.nonzero(m)
    # band width and peak place on rows 40, 100, 160
    rows=[]
    for r in (40,100,160):
        xr=np.nonzero(L[r]>8)[0]
        if len(xr): rows.append(f"row {r}: band x {xr.min()} to {xr.max()} ({xr.max()-xr.min()+1} px), peak {L[r].max():.0f} at x {int(L[r].argmax())}")
    # brightest of the lit column against the sky's lit cloud beside it: luminance
    lum=b.mean(axis=2)
    colmax=lum[m].max() if m.any() else 0
    print(f"{f} {T} (k {K[f]}): {len(xs)} px differ, {int(m.sum())} lifted over 8 (mean), box x {xs8.min()} to {xs8.max()}, y {ys8.min()} to {ys8.max()}; largest mean lift {L.max():.0f}, one channel {int(dd.max())}, median of lifted {np.median(L[m]):.0f}; darker px (mean under -3): {int((L<-3).sum())}; below row 300: {int((dd[300:]>0).sum())}; brightest lifted px (mean of channels) {colmax:.0f}; " + "; ".join(rows))
for T in (TA,TB):
    for f in K: count(f,T)
