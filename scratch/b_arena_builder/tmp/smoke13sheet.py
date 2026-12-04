# usage: smoke13sheet.py TAG NUM TRY : way (1): 10250 and 10370 whole at 960; the three roots cut at real size with the join beside; the drift on four frames ten apart
from PIL import Image, ImageDraw
import sys
sys.path.insert(0,'/tmp')
from sheet76 import font
T,NUM,TRY=sys.argv[1:4]; HH=46
def lab(d,x,y,t):
    d.rectangle((x,y,x+len(t)*7+12,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font(11),fill=(255,220,150))
def head(d,lines):
    for i,t in enumerate(lines): d.text((8,4+14*i),t,font=font(12),fill=(240,240,240))
L2="Tree /tmp/smk = join cb4be3a6 + src/arena/afterblast.ts and its callers, uncommitted. Light: the day back after the blast. Draft tier, 960."
im=lambda f,t: Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB')
S=Image.new('RGB',(960,HH+1080),(16,16,18)); d=ImageDraw.Draw(S)
head(d,[f"ARENA sheet {NUM}a: smoke of the walk, try {TRY}, WAY (1), film frames 10250 (above) and 10370 (below) whole at 960. SCRATCH ONLY.",L2,"Three roots: two on the glowing seam west of his path, about (175, 398) and (110, 425); one on the bed's rim east of the button, (828, 258)."])
S.paste(im(10250,T),(0,HH)); S.paste(im(10370,T),(0,HH+540)); lab(d,0,HH,"10250"); lab(d,0,HH+540,"10370")
S.save(f'/tmp/c8s-arena-sheet{NUM}a.png',optimize=True); print(NUM+'a',S.size,round(S.size[0]*S.size[1]/1e6,3))
cuts=(('west roots',(40,160,300,440)),('east root',(760,50,950,330)))
S=Image.new('RGB',(900,HH+2*280),(16,16,18)); d=ImageDraw.Draw(S)
head(d,[f"ARENA sheet {NUM}b: THE ROOTS CUT AT REAL SIZE, each with the join (cb4be3a6) to its left: upper row 10250, lower row 10370. Try {TRY}. SCRATCH ONLY.",L2,"Left pair: the two roots on the seam west of his path (x 40 to 300, y 160 to 440). Right pair: the root on the bed's rim east of the button (x 760 to 950, y 50 to 330)."])
for r,f in enumerate((10250,10370)):
    x=0
    for name,c in cuts:
        for TT in ('Jp',T):
            S.paste(im(f,TT).crop(c),(x,HH+r*280)); lab(d,x,HH+r*280,f"{f} {'join' if TT=='Jp' else 'try '+TRY}"); x+=c[2]-c[0]
S.save(f'/tmp/c8s-arena-sheet{NUM}b.png',optimize=True); print(NUM+'b',S.size,round(S.size[0]*S.size[1]/1e6,3))
cw=(20,60,380,440); ce=(600,40,960,300)
S=Image.new('RGB',(4*360,HH+380+260),(16,16,18)); d=ImageDraw.Draw(S)
head(d,[f"ARENA sheet {NUM}c: THE DRIFT on four frames ten apart (10250, 10260, 10270, 10280), cuts at real size. Try {TRY}. SCRATCH ONLY.",L2,"Upper row: the two roots west (x 20 to 380, y 60 to 440). Lower row: the root east of the button (x 600 to 960, y 40 to 300)."])
for i,f in enumerate((10250,10260,10270,10280)):
    S.paste(im(f,T).crop(cw),(i*360,HH)); lab(d,i*360,HH,str(f)); S.paste(im(f,T).crop(ce),(i*360,HH+380)); lab(d,i*360,HH+380,str(f))
S.save(f'/tmp/c8s-arena-sheet{NUM}c.png',optimize=True); print(NUM+'c',S.size,round(S.size[0]*S.size[1]/1e6,3))
