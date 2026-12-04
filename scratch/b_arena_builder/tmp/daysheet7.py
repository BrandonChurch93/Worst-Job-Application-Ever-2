# usage: daysheet6.py TAG NUM : day seams draft 7: 10250 whole at 960 over the approved; two cuts at real size beside the approved's and the join's
from PIL import Image, ImageDraw
import sys
sys.path.insert(0,'/tmp')
from sheet76 import font
T,NUM=sys.argv[1:3]; HH=46
def lab(d,x,y,t):
    d.rectangle((x,y,x+len(t)*7+12,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font(11),fill=(255,220,150))
def head(d,lines):
    for i,t in enumerate(lines): d.text((8,4+14*i),t,font=font(12),fill=(240,240,240))
L2="Tree /tmp/c8s-j15 = join cb4be3a6 + the sky's far-strike patch + my flank trial + day seams draft 7 (lava/index.ts, lava/under.ts, ground.ts), uncommitted."
a=Image.open(f'/tmp/p197-10250-{T}.png').convert('RGB'); j=Image.open('/tmp/p197-10250-Jp.png').convert('RGB'); ap=Image.open('/tmp/v-approved960.png').convert('RGB')
S=Image.new('RGB',(960,HH+1080),(16,16,18)); d=ImageDraw.Draw(S)
head(d,[f"ARENA sheet {NUM}a: DAY SEAMS DRAFT 7 (lit heart), 10250 whole at 960 (above) over the approved picture (below). SCRATCH ONLY.","Tree /tmp/c8s-j15 = join cb4be3a6 + sky far-strike patch + my flank trial + day seams draft 7, uncommitted.","Light: the day back after the blast. Draft tier. One seam, one look, over the words too (way (i))."])
S.paste(a,(0,HH)); S.paste(ap.resize((960,540),Image.LANCZOS) if ap.size!=(960,540) else ap,(0,HH+540)); lab(d,0,HH,"10250 draft 7"); lab(d,0,HH+540,"approved")
S.save(f'/tmp/c8s-arena-sheet{NUM}a.png',optimize=True); print(NUM+'a',S.size,round(S.size[0]*S.size[1]/1e6,3))
c1,c2=(200,280,400,480),(200,400,400,540); a1,a2=(200,60,400,260),(180,300,380,440)
aD=Image.open(f'/tmp/p197-10250-{sys.argv[3]}.png').convert('RGB')
S=Image.new('RGB',(1200,HH+200+140+300),(16,16,18)); d=ImageDraw.Draw(S)
head(d,[f"ARENA sheet {NUM}b: DAY SEAMS DRAFT 7 on 10250, REAL SIZE (960): near (290,380) (row 1), (300,490) (row 2). Row 3: 1.5 times, two hearts. Right: seam over the words.",L2,"Light: the day back after the blast. Draft tier. SCRATCH ONLY. Rows 1, 2 and right: the LIT heart. Columns: draft 7 | approved | join cb4be3a6."])
for i,(im,ca,cb,n) in enumerate(((a,c1,c2,'draft 7'),(ap,a1,a2,'approved'),(j,c1,c2,'join'))):
    S.paste(im.crop(ca),(i*200,HH)); lab(d,i*200,HH,n); S.paste(im.crop(cb),(i*200,HH+200)); lab(d,i*200,HH+200,n)
x=0
for im,ca,n in ((a,(230,290,430,490),'draft 7 LIT HEART, 1.5 times'),(aD,(230,290,430,490),'draft 7 DARK HEART, 1.5 times'),(ap,(230,70,430,270),'approved, 1.5 times'),(j,(230,290,430,490),'join, 1.5 times')):
    S.paste(im.crop(ca).resize((300,300),Image.LANCZOS),(x,HH+340)); lab(d,x,HH+340,n); x+=300
# right of rows 1-2: the top seam above the words, draft 7 over join, at real size
S.paste(a.crop((380,0,960,160)),(620,HH)); lab(d,620,HH,"draft 7: seam over the words, x 380 to 960, y 0 to 160"); S.paste(j.crop((380,0,960,160)),(620,HH+170)); lab(d,620,HH+170,"join: the same cut")
S.save(f'/tmp/c8s-arena-sheet{NUM}b.png',optimize=True); print(NUM+'b',S.size,round(S.size[0]*S.size[1]/1e6,3))
