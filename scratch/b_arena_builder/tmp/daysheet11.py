# usage: daysheet11.py TAG NUM : day seams draft 11: 10250 and 10370 whole at 960 each over the join; cuts beside draft 9 and the join
from PIL import Image, ImageDraw
import sys
sys.path.insert(0,'/tmp')
from sheet76 import font
T,NUM=sys.argv[1:3]; HH=46
def lab(d,x,y,t):
    d.rectangle((x,y,x+len(t)*7+12,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font(11),fill=(255,220,150))
def head(d,lines):
    for i,t in enumerate(lines): d.text((8,4+14*i),t,font=font(12),fill=(240,240,240))
L2="Tree /tmp/c8s-j15 = join cb4be3a6 + sky far-strike patch + my flank + day seams draft 11, uncommitted. Join: clean tree /tmp/pv15."
L3="Light: the day back after the blast. Draft tier, 960. The wreck helper's heat bed is NOT on: its patch has not come."
im=lambda f,t: Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB')
for n,f in zip('ab',(10250,10370)):
    S=Image.new('RGB',(960,HH+1080),(16,16,18)); d=ImageDraw.Draw(S)
    head(d,[f"ARENA sheet {NUM}{n}: DAY SEAMS DRAFT 11, {f} whole at 960: draft 11 (above), the join (below). SCRATCH ONLY.",L2,L3])
    S.paste(im(f,T),(0,HH)); S.paste(im(f,'Jp'),(0,HH+540)); lab(d,0,HH,f"{f} draft 11"); lab(d,0,HH+540,f"{f} join")
    S.save(f'/tmp/c8s-arena-sheet{NUM}{n}.png',optimize=True); print(NUM+n,S.size,round(S.size[0]*S.size[1]/1e6,3))
a=im(10250,T); j=im(10250,'Jp'); d9=im(10250,'D9d')
S=Image.new('RGB',(1140,HH+160+400+380),(16,16,18)); d=ImageDraw.Draw(S)
head(d,[f"ARENA sheet {NUM}c: DAY SEAMS DRAFT 11 on 10250, CUTS: draft 11, draft 9 (sheet 104), the join. Row 1 REAL SIZE; rows 2 and 3 at 2 times. SCRATCH ONLY.",L2,L3])
for i,(imx,n) in enumerate(((a,'draft 11'),(d9,'draft 9'),(j,'join'))):
    S.paste(imx.crop((500,0,880,160)),(i*380,HH)); lab(d,i*380,HH,n+": seam over the words, real size")
    S.paste(imx.crop((230,340,420,540)).resize((380,400),Image.LANCZOS),(i*380,HH+160)); lab(d,i*380,HH+160,n+": the fork and the south east seam, 2 times")
    S.paste(imx.crop((200,150,390,340)).resize((380,380),Image.LANCZOS),(i*380,HH+560)); lab(d,i*380,HH+560,n+": the upright, x 200 to 390, y 150 to 340, 2 times")
S.save(f'/tmp/c8s-arena-sheet{NUM}c.png',optimize=True); print(NUM+'c',S.size,round(S.size[0]*S.size[1]/1e6,3))
