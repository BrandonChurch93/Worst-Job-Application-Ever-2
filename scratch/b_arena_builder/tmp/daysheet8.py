# usage: daysheet8.py TAG NUM : day seams draft 8: 10250, 10310, 10370 whole at 960 each over the join; tile and cuts
from PIL import Image, ImageDraw
import sys
sys.path.insert(0,'/tmp')
from sheet76 import font
T,NUM=sys.argv[1:3]; HH=46
def lab(d,x,y,t):
    d.rectangle((x,y,x+len(t)*7+12,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font(11),fill=(255,220,150))
def head(d,lines):
    for i,t in enumerate(lines): d.text((8,4+14*i),t,font=font(12),fill=(240,240,240))
L2="Tree /tmp/c8s-j15 = join cb4be3a6 + sky far-strike patch + my flank + day seams draft 8, uncommitted. Join: clean tree /tmp/pv15."
L3="Light: the day back after the blast. Draft tier, 960."
im=lambda f,t: Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB')
for n,f in zip('abc',(10250,10310,10370)):
    S=Image.new('RGB',(960,HH+1080),(16,16,18)); d=ImageDraw.Draw(S)
    head(d,[f"ARENA sheet {NUM}{n}: DAY SEAMS DRAFT 8, {f} whole at 960: draft 8 (above), the join (below). SCRATCH ONLY.",L2,L3])
    S.paste(im(f,T),(0,HH)); S.paste(im(f,'Jp'),(0,HH+540)); lab(d,0,HH,f"{f} draft 8"); lab(d,0,HH+540,f"{f} join")
    S.save(f'/tmp/c8s-arena-sheet{NUM}{n}.png',optimize=True); print(NUM+n,S.size,round(S.size[0]*S.size[1]/1e6,3))
a=im(10250,T); j=im(10250,'Jp'); ap=Image.open('/tmp/v-approved960.png').convert('RGB'); d7=im(10250,'D7g')
S=Image.new('RGB',(1200,HH+300+200+170),(16,16,18)); d=ImageDraw.Draw(S)
head(d,[f"ARENA sheet {NUM}d: DAY SEAMS DRAFT 8 on 10250. Row 1: the tile at 1.5 times. Row 2: REAL SIZE at 960, the pale bank's edge along the slanting seam. Row 3: the seam over the words.",L2,L3+" SCRATCH ONLY. Rows 2 and 3 at real size."])
x=0
for imx,ca,n in ((a,(230,290,430,490),'draft 8, 1.5 times'),(d7,(230,290,430,490),'draft 7 lit heart, 1.5 times'),(ap,(230,70,430,270),'approved, a like place, 1.5 times'),(j,(230,290,430,490),'join, 1.5 times')):
    S.paste(imx.crop(ca).resize((300,300),Image.LANCZOS),(x,HH)); lab(d,x,HH,n); x+=300
cb=(260,340,560,540)
for i,(imx,n) in enumerate(((a,'draft 8, real size, x 260 to 560, y 340 to 540'),(j,'join, the same cut'))):
    S.paste(imx.crop(cb),(i*300,HH+300)); lab(d,i*300,HH+300,n)
cu=(60,140,360,340)
for i,(imx,n) in enumerate(((a,'draft 8, real size, x 60 to 360, y 140 to 340'),(j,'join, the same cut'))):
    S.paste(imx.crop(cu),(600+i*300,HH+300)); lab(d,600+i*300,HH+300,n)
S.paste(a.crop((380,0,960,160)),(0,HH+505)); lab(d,0,HH+505,"draft 8: seam over the words, x 380 to 960, y 0 to 160"); S.paste(j.crop((380,0,960,160)),(600,HH+505)); lab(d,600,HH+505,"join: the same cut")
S.save(f'/tmp/c8s-arena-sheet{NUM}d.png',optimize=True); print(NUM+'d',S.size,round(S.size[0]*S.size[1]/1e6,3))
