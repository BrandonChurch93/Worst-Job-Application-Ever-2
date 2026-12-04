from PIL import Image, ImageDraw
import sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
W=1280; LB=16; HEAD=44
TW,TH=426,240; RH=330
H=HEAD+(TH+LB)+(RH+LB)+(180+LB)
s=Image.new('RGB',(W,H),(16,16,18)); d=ImageDraw.Draw(s)
d.text((6,5),'ARENA sheet 54: THE JETS AT THE SLAM, THE LOW LENS AGAIN (my tree on f11d657e, uncommitted, NOT PUSHED; scratch join: wreck 1830147b, camera fb655c61; draft tier).',font=font(12),fill=(240,240,240))
d.text((6,24),'Drawn IN THE DARK ROOM (room light about 0.66). Film only. The moved jet: seam o.l1, page (422, 377), bursts 8244. Cyan cross: the arrow. Green crosses: the place of the blow.',font=font(10),fill=(200,200,200))
o=lambda p: Image.open(p).convert('RGB')
def cross(x,y,c):
    d.line((x-7,y,x+7,y),fill=c,width=1); d.line((x,y-7,x,y+7),fill=c,width=1)
def tile(f,tag,x,y,tw,th,label,marks,col=(255,220,150)):
    s.paste(o(f'/tmp/s197-{f}-{tag}.png').resize((tw,th),Image.LANCZOS),(x,y))
    k=tw/1920
    for (mx,my,c) in marks: cross(x+mx*k,y+my*k,c)
    d.rectangle((x,y+th,x+tw,y+th+LB),fill=(0,0,0)); d.text((x+4,y+th+1),label,font=font(10),fill=col)
def cut(f,tag,box,x,y,label,col=(255,220,150)):
    s.paste(o(f'/tmp/s197-{f}-{tag}.png').crop(box),(x,y))
    d.rectangle((x,y+RH,x+box[2]-box[0],y+RH+LB),fill=(0,0,0)); d.text((x+4,y+RH+1),label,font=font(10),fill=col)
CY=(0,255,255); GR=(90,255,90)
low=[(503,575,GR),(309,567,GR)]; top=[(960,563,CY)]
y=HEAD
tile('8259','t',0,y,TW,TH,'8259 low row, whole',low)
tile('8262','t',427,y,TW,TH,'8262 from above, whole. Arrow (960, 563). Blow OUTSIDE the picture.',top)
tile('8275','t',854,y,TW,TH,'8275 from above, whole: it falls back. Arrow (960, 564).',top)
y+=TH+LB
cut('8259','t',(0,20,426,20+RH),0,y,'REAL SIZE 8259 low row, x 0..426, y 20..350: ribbon, crown, drops')
cut('8260','t',(0,370,426,370+RH),427,y,'REAL SIZE 8260 low row, x 0..426, y 370..700: its foot')
cut('8262','t',(1420,520,1846,520+RH),854,y,'REAL SIZE 8262 from above, x 1420..1846, y 520..850')
y+=RH+LB
# before (sheet 53 state) and the wreck's veil
A=(0,440,426,620)
s.paste(o('/tmp/s197-8259-p.png').crop(A),(0,y)); s.paste(o('/tmp/s197-8259-t.png').crop(A),(427,y)); s.paste(o('/tmp/v230.png').crop((0,0,600,800)).resize((300,400),Image.LANCZOS).crop((0,60,300,240)),(854,y))
d.rectangle((0,y+180,W,y+180+LB),fill=(0,0,0))
d.text((4,y+181),'SHEET 53 STATE, real size 8259 x 0..426, y 440..620',font=font(10),fill=(180,180,180))
d.text((431,y+181),'NOW, the same cut',font=font(10),fill=(255,220,150))
d.text((858,y+181),'SWITCH DRAW, x 0..300 (older shader): wreck layer arena-wounds off',font=font(10),fill=(150,220,255))
s.save('/tmp/c8s-arena-sheet54-jets.png',optimize=True); print(s.size, s.size[0]*s.size[1]/1e6)
