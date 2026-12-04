# usage: smoke11sheet.py TAG NAME NUM : sheets of the walk's smoke, way (i), against the join; and the counts asked 6:36 AM MT
from PIL import Image, ImageDraw
import sys, numpy as np
sys.path.insert(0,'/tmp')
from sheet76 import font
T=sys.argv[1]; N=sys.argv[2]; NUM=sys.argv[3]; HH=46
def lab(d,x,y,t):
    d.rectangle((x,y,x+len(t)*7+12,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font(11),fill=(255,220,150))
def head(d,lines):
    for i,t in enumerate(lines): d.text((8,4+14*i),t,font=font(12),fill=(240,240,240))
L2="Tree /tmp/smk = join cb4be3a6 + src/arena/afterblast.ts and its callers, uncommitted. Light state: the day back after the blast. Tier draft, 960."
L3="Way (i): keep-off round the housing 60 px at 960 east and south, 130 toward his path and the words. Wind up and right. Three feet."
im=lambda f,t: Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB')
for n,(f1,f2) in (('a',(10140,10250)),('b',(10310,10370))):
    S=Image.new('RGB',(960,HH+1080),(16,16,18)); d=ImageDraw.Draw(S)
    head(d,[f"ARENA sheet {NUM}{n}: smoke of the walk, {N}, film frames {f1} (above) and {f2} (below) whole at 960. SCRATCH ONLY.",L2,L3])
    S.paste(im(f1,T),(0,HH)); S.paste(im(f2,T),(0,HH+540)); lab(d,0,HH,f"{f1} {N}"); lab(d,0,HH+540,f"{f2} {N}")
    S.save(f'/tmp/c8s-arena-sheet{NUM}{n}.png',optimize=True); print(NUM+n,S.size,round(S.size[0]*S.size[1]/1e6,3))
for n,f in (('c',10250),('d',10370)):
    S=Image.new('RGB',(1120,HH+540),(16,16,18)); d=ImageDraw.Draw(S)
    head(d,[f"ARENA sheet {NUM}{n}: CUT AT REAL SIZE, x 400 to 960 of film frame {f} at 960: the join cb4be3a6 (left) and {N} (right). SCRATCH ONLY.",L2,L3])
    S.paste(im(f,'Jp').crop((400,0,960,540)),(0,HH)); S.paste(im(f,T).crop((400,0,960,540)),(560,HH)); lab(d,0,HH,f"{f} join /tmp/pv15"); lab(d,560,HH,f"{f} {N}")
    S.save(f'/tmp/c8s-arena-sheet{NUM}{n}.png',optimize=True); print(NUM+n,S.size,round(S.size[0]*S.size[1]/1e6,3))
def br(x): R,G,B=x[...,0],x[...,1],x[...,2]; return int(((R>200)&(G>80)&(G<190)&(B<110)&(R-B>110))[:,760:].sum())
for f in (10140,10250,10310,10370):
    a=np.asarray(im(f,'Jp')).astype(int); b=np.asarray(im(f,T)).astype(int); L=(b-a).mean(axis=2); la=a.mean(axis=2); d=np.abs(a-b).max(axis=2)
    bed=(la<70)&(d>3); pale=(la>150)&(d>8); wb=d[76:121,545:781]; bb=d[344:419,566:753]; fl=lambda x: x[155:170,678:760].mean()
    print(f"{f} {N}: black bed (join under 70) px changed over 3 levels {int(bed.sum())}, mean {L[bed].mean() if bed.any() else 0:+.1f}, px over 40 lighter {int((L[la<70]>40).sum())}, most {L[la<70].max():+.0f}; pale floor (join over 150) px changed over 8: {int(pale.sum())}, mean {L[pale].mean() if pale.any() else 0:+.0f}; bright crack px right of x 760: join {br(a)}, draft {br(b)}; button box {int((bb>0).sum())} px; words box {int((wb>0).sum())} px, at a line of 3 levels {int((wb>3).sum())}; floor beside the words' right end (x 678 to 759, y 155 to 169) join {fl(a):.1f} draft {fl(b):.1f}; px over 8 by quarter UL {int((d[:270,:480]>8).sum())} UR {int((d[:270,480:]>8).sum())} LL {int((d[270:,:480]>8).sum())} LR {int((d[270:,480:]>8).sum())}; lower right corner (x 830 to 960, y 440 to 540) px over 8: {int((d[440:,830:]>8).sum())}")
