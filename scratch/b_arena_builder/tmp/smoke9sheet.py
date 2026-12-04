from PIL import Image, ImageDraw
import sys, numpy as np
sys.path.insert(0,'/tmp')
from sheet76 import font
T='E34'; TRY='try 25'; HH=46
def lab(d,x,y,t):
    d.rectangle((x,y,x+len(t)*7+12,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font(11),fill=(255,220,150))
def head(d,lines):
    for i,t in enumerate(lines): d.text((8,4+14*i),t,font=font(12),fill=(240,240,240))
L2="Tree /tmp/smk = join cb4be3a6 + src/arena/afterblast.ts and its callers uncommitted (smoke draft 8, "+TRY+"). Join pictures: /tmp/pv15, clean cb4be3a6."
L3="Light state: the day back after the blast (the walk; WALK 10070 to PRESS 10370). Tier draft, drawn at 960."
im=lambda f,t: Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB')
for n,f in (('89a',10250),('89b',10310),('89d',10370)):
    S=Image.new('RGB',(960,HH+1080),(16,16,18)); d=ImageDraw.Draw(S)
    head(d,[f"ARENA sheet {n}: smoke on the ground, draft 8 ({TRY}), film frame {f} whole at 960: the join above, draft 8 below. SCRATCH.",L2[:150],L3])
    S.paste(im(f,'Jp'),(0,HH)); S.paste(im(f,T),(0,HH+540))
    lab(d,0,HH,f"{f} JOIN cb4be3a6"); lab(d,0,HH+540,f"{f} SMOKE DRAFT 8 ({TRY})")
    S.save(f'/tmp/c8s-arena-sheet{n}.png',optimize=True); print(n,S.size,round(S.size[0]*S.size[1]/1e6,3))
fr=(10140,10200,10260,10320)
S=Image.new('RGB',(1920,HH+540),(16,16,18)); d=ImageDraw.Draw(S)
head(d,[f"ARENA sheet 89c: smoke on the ground, draft 8 ({TRY}), four frames of the walk at 480: the join above, draft 8 below. SCRATCH.",L2,L3])
for i,f in enumerate(fr):
    S.paste(im(f,'Jp').resize((480,270),Image.LANCZOS),(i*480,HH)); S.paste(im(f,T).resize((480,270),Image.LANCZOS),(i*480,HH+270))
    lab(d,i*480,HH,f"{f} JOIN"); lab(d,i*480,HH+270,f"{f} DRAFT 8")
S.save('/tmp/c8s-arena-sheet89c.png',optimize=True); print('89c',S.size,round(S.size[0]*S.size[1]/1e6,3))
# 89e: does it move: the two places where the ground smokes, at real size of the 960 draw, on 10250, 10310, 10370
A=(0,0,340,300); B=(790,50,960,350); wa=A[2]-A[0]; wb=B[2]-B[0]
S=Image.new('RGB',(3*(wa+wb),HH+300),(16,16,18)); d=ImageDraw.Draw(S)
head(d,[f"ARENA sheet 89e: does the smoke move. The two places where the ground smokes ({TRY}), real size of the 960 draw: upper left (x 0 to 340, y 0 to 300) and right edge (x 790 to 960, y 50 to 350), on 10250, 10310, 10370. SCRATCH.",L2,L3])
for i,f in enumerate((10250,10310,10370)):
    p=im(f,T); S.paste(p.crop(A),(i*(wa+wb),HH)); S.paste(p.crop(B),(i*(wa+wb)+wa,HH)); lab(d,i*(wa+wb),HH,f"{f} upper left"); lab(d,i*(wa+wb)+wa,HH,f"{f} right edge")
S.save('/tmp/c8s-arena-sheet89e.png',optimize=True); print('89e',S.size,round(S.size[0]*S.size[1]/1e6,3))
lay=lambda f: np.asarray(im(f,T)).astype(int)-np.asarray(im(f,'Jp')).astype(int)
for a,b in ((10250,10310),(10310,10370)):
    dd=np.abs(lay(a)-lay(b)).max(axis=2)
    print(f"smoke layer (draft minus join) {a} against {b}: px differing by over 3 levels: upper left {int((dd[A[1]:A[3],A[0]:A[2]]>3).sum())}, right edge {int((dd[B[1]:B[3],B[0]:B[2]]>3).sum())}; largest {int(dd.max())}")
for f in (10250,10310,10370):
    l=np.abs(lay(f)).max(axis=2)
    print(f"{f}: px of the frame the draft changes by over 8 levels: {int((l>8).sum())} ({100*(l>8).mean():.1f} per cent of 518,400); inside the 130 px ring (x 439 to 879, y 217 to 545): any {int((l[217:546,439:880]>0).sum())}, over 3 levels {int((l[217:546,439:880]>3).sum())}, over 8 levels {int((l[217:546,439:880]>8).sum())}, largest {int(l[217:546,439:880].max())}")
