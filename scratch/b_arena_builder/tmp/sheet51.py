from PIL import Image, ImageDraw
import sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
W=1280; LB=16; HEAD=44; RH=250
H=HEAD+(180+LB)+(360+LB)+RH+LB
s=Image.new('RGB',(W,H),(16,16,18)); d=ImageDraw.Draw(s)
d.text((6,5),'ARENA sheet 51: THE JETS AT THE SLAM ACROSS THE CUT AT 8261 (my tree on f11d657e, uncommitted, NOT PUSHED; scratch join: wreck 1830147b, camera fb655c61; draft tier).',font=font(12),fill=(240,240,240))
d.text((6,24),'Drawn IN THE DARK ROOM (room light about 0.66). Film only. One jet moved to seam o.l1, page (422, 377), bursts 8244. Cyan cross: the arrow. Green crosses: the place of the blow (craters of the slam in the list of breaks).',font=font(10),fill=(200,200,200))
o=lambda p: Image.open(p).convert('RGB')
def cross(x,y,c):
    d.line((x-7,y,x+7,y),fill=c,width=1); d.line((x,y-7,x,y+7),fill=c,width=1)
def tile(f,x,y,tw,th,label,marks):
    s.paste(o(f'/tmp/s195-{f}.png').resize((tw,th),Image.LANCZOS),(x,y))
    k=tw/1920
    for (mx,my,c) in marks: cross(x+mx*k,y+my*k,c)
    d.rectangle((x,y+th,x+tw,y+th+LB),fill=(0,0,0)); d.text((x+4,y+th+1),label,font=font(10),fill=(255,220,150))
CY=(0,255,255); GR=(90,255,90)
low=[(503,575,GR),(309,567,GR)]; top=[(960,563,CY)]
y=HEAD
tile('8245',0,y,320,180,'8245 low row: moved jet 2 percent up',low)
tile('8259',320,y,320,180,'8259 low row, whole',low)
tile('8260',640,y,320,180,'8260 low row: last before the cut',low)
tile('8261',960,y,320,180,'8261 from above: first after the cut',top)
y+=180+LB
tile('8262',0,y,640,360,'8262 from above, whole. Arrow at (960, 563). Place of the blow OUTSIDE the picture: (4197, 2686), (5041, 2302)',top)
tile('8275',640,y,640,360,'8275 from above, whole. Arrow at (960, 564). Place of the blow OUTSIDE the picture: (4379, 2807), (5249, 2392)',top)
y+=360+LB
s.paste(o('/tmp/s195-8260.png').crop((0,530,640,530+RH)),(0,y))
s.paste(o('/tmp/s195-8262.png').crop((1280,620,1920,620+RH)),(640,y))
d.rectangle((0,y+RH,W,y+RH+LB),fill=(0,0,0))
d.text((4,y+RH+1),'REAL SIZE 8260 low row, x 0..640, y 530..780: its foot, just over the arrow (the pale shape)',font=font(11),fill=(255,220,150))
d.text((644,y+RH+1),'REAL SIZE 8262 from above, x 1280..1920, y 620..870: its foot and how it leaves at the right edge',font=font(11),fill=(255,220,150))
s.save('/tmp/c8s-arena-sheet51-jets.png',optimize=True); print(s.size, s.size[0]*s.size[1]/1e6)
