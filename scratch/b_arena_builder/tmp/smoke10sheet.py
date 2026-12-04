from PIL import Image, ImageDraw, ImageFilter
import sys, numpy as np
sys.path.insert(0,'/tmp')
from sheet76 import font
TA=sys.argv[1]; TB=sys.argv[2]; NA=sys.argv[3]; NB=sys.argv[4]; NUM=sys.argv[5] if len(sys.argv)>5 else '91'; HH=46
def lab(d,x,y,t):
    d.rectangle((x,y,x+len(t)*7+12,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font(11),fill=(255,220,150))
def head(d,lines):
    for i,t in enumerate(lines): d.text((8,4+14*i),t,font=font(12),fill=(240,240,240))
L2="Tree /tmp/smk = join cb4be3a6 + src/arena/afterblast.ts and its callers, uncommitted. Light state: the day back after the blast. Tier draft, 960."
im=lambda f,t: Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB')
for n,f in (('a',10250),('b',10310),('c',10370),('d',10140)):
    S=Image.new('RGB',(960,HH+1080),(16,16,18)); d=ImageDraw.Draw(S)
    head(d,[f"ARENA sheet {NUM}{n}: smoke of the walk, film frame {f} whole at 960: {NA} above, {NB} below. SCRATCH ONLY.",L2,"Way (i): the keep-off round the housing 60 px at 960 on its east and south; unchanged (130) toward his path and toward the words."])
    S.paste(im(f,TA),(0,HH)); S.paste(im(f,TB),(0,HH+540))
    lab(d,0,HH,f"{f} {NA}"); lab(d,0,HH+540,f"{f} {NB}")
    S.save(f'/tmp/c8s-arena-sheet{NUM}{n}.png',optimize=True); print(NUM+n,S.size,round(S.size[0]*S.size[1]/1e6,3))
# marked: with against without (the join)
W=560; H=315
S=Image.new('RGB',(3*W,HH+2*H),(16,16,18)); d=ImageDraw.Draw(S)
head(d,[f"ARENA sheet {NUM}e: WITH AGAINST WITHOUT, MARKED: where each trial changes the join by over 8 levels (blue outline), on 10140, 10250, 10370, tiles at 560 wide. Upper row: {NA}. Lower row: {NB}.",L2,"Green: the button's box and the words' box (must be 0 px). Yellow: the keep-off round the housing as each trial holds it. The outlines are marks on the sheet, not in the film."])
for j,(T,N,ring) in enumerate(((TA,NA,(439,217,879,545)),(TB,NB,(439,217,811,477)))):
    for i,f in enumerate((10140,10250,10370)):
        a=np.asarray(im(f,'Jp')).astype(int); b=np.asarray(im(f,T)).astype(int)
        m=Image.fromarray(((np.abs(a-b).max(axis=2)>8)*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))
        edge=np.asarray(m.filter(ImageFilter.MaxFilter(3))).astype(int)-np.asarray(m.filter(ImageFilter.MinFilter(3))).astype(int)
        p=np.asarray(im(f,T)).copy(); p[edge>0]=(40,120,255)
        t=Image.fromarray(p); dd=ImageDraw.Draw(t)
        dd.rectangle((566,344,752,418),outline=(0,220,90)); dd.rectangle((545,76,780,120),outline=(0,220,90)); dd.rectangle(ring,outline=(255,220,0))
        S.paste(t.resize((W,H),Image.LANCZOS),(i*W,HH+j*H)); lab(d,i*W,HH+j*H,f"{f} {N}")
S.save(f'/tmp/c8s-arena-sheet{NUM}e.png',optimize=True); print(NUM+'e',S.size,round(S.size[0]*S.size[1]/1e6,3))
for T,N in ((TA,NA),(TB,NB)):
    for f in (10140,10250,10310,10370):
        a=np.asarray(im(f,'Jp')).astype(int); b=np.asarray(im(f,T)).astype(int); L=(b-a).mean(axis=2); la=a.mean(axis=2); d8=np.abs(a-b).max(axis=2)>8
        pale=d8&(la>150); dark=d8&(la<70)
        print(f"{N} {f}: changed over 8 levels {100*d8.mean():.1f} per cent; on pale ground (join over 150) {int(pale.sum())} px, mean {L[pale].mean() if pale.any() else 0:.0f}; on dark ground (join under 70) {int(dark.sum())} px, mean {L[dark].mean() if dark.any() else 0:+.0f}; by quarter of the frame (px over 8): UL {int(d8[:270,:480].sum())}, UR {int(d8[:270,480:].sum())}, LL {int(d8[270:,:480].sum())}, LR {int(d8[270:,480:].sum())}")
