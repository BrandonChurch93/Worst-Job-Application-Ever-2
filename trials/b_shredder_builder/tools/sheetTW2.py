import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h
from PIL import Image, ImageDraw
S=sys.argv[1]
KK='/home/user/workspace/scratch/keep/%s/frame-%06d-hd-draft.png'
W=1400; WH=(220,220,220); OR=(255,170,60)
head=eval(open('/home/user/workspace/scratch/headTW2.txt').read())
hl=h.headlines(head,W,10); y=len(hl)*13+8
aw,ah=233,131; bh=220
H=y+(ah+14)*2+(bh+14)
o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
for i,(t,c) in enumerate(hl): d.text((6,i*13+4),t,font=h.F(10),fill=c)
fr=(2700,2740,2800,2826,2833,2835)
for r,(set_,name,cap) in enumerate(((S,'THE SUM','ROW 1, THE SUM: wiring\'s tip + the shredder piece + the acting helper\'s fist stack, twin and tug pose, the four switches on. No sweat in it.'),('j4','AX SHEETS','ROW 2, AS ON THE AX SHEETS: the trial tree the sheets were drawn from, the same frames (with its sweat: beads on him in the paper tug, drops A at blow 2).'))):
    for i,f in enumerate(fr):
        im=Image.open(KK%(set_,f)).convert('RGB').crop((400,0,1360,540)).resize((aw,ah),Image.LANCZOS); o.paste(im,(i*aw,y)); h.tag(d,i*aw,y,'%d %s'%(f,name))
    d.text((4,y+ah+1),cap,font=h.F(9),fill=h.CAP); y+=ah+14
x=0
for set_,f,box,lab in ((S,2740,(800,220,1100,440),'2740 THE SUM, him, 1 for 1'),('j4',2740,(800,220,1100,440),'2740 AX sheets, him, 1 for 1'),(S,2833,(480,200,720,380),'2833 THE SUM, west hand, 1 for 1'),('j4',2833,(480,200,720,380),'2833 AX-6, west hand'),(S,2835,(480,200,720,380),'2835 THE SUM, west hand')):
    im=Image.open(KK%(set_,f)).convert('RGB').crop(box); o.paste(im,(x,y)); h.tag(d,x,y,lab); x+=im.size[0]+4
d.text((4,y+bh+1),'Real size. Left pair: him in the paper tug on the sum and on the sheets; the only difference is the beads of sweat, which are parked. Right: the west hand of blow 2 on the sum; against AX-6 it is 0 px on 2833 and on 2835.',font=h.F(9),fill=h.CAP)
assert W*H<=1150000,(W,H,W*H)
o.save('AU/sheetTW-2.png',optimize=True); print(W,H,round(W*H/1e6,3))
