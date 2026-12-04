from PIL import Image, ImageDraw
import sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
TW,TH=960,540
W=TW*2; H=50+(TH+20)*3
s=Image.new('RGB',(W,H),(16,16,18)); d=ImageDraw.Draw(s)
d.text((8,6),'ARENA sheet 49: THE RIVER BESIDE THE ARROW (my tree on aecf1549, uncommitted, NOT PUSHED; scratch join with the wreck helper 1830147b and the camera fb655c61; draft tier, 1920 by 1080). Drawn IN THE DARK ROOM (room light 0.66 to 0.69).',font=font(13),fill=(240,240,240))
d.text((8,26),'Film only. The arrow is drawn with the acting helper\'s trial line (return bounced(m, 1.35, 0, 0)), applied here locally and uncommitted. Rows 1 and 2 left: 8400, 8450, 8500 at REAL SIZE through the film lens (same crop). Row 2 right and row 3: 8300 from above.',font=font(12),fill=(200,200,200))
def cell(i,r,im,label):
    y=50+r*(TH+20)
    s.paste(im,(i*TW,y)); d.rectangle((i*TW,y+TH,i*TW+TW,y+TH+20),fill=(0,0,0)); d.text((i*TW+5,y+TH+2),label,font=font(12),fill=(255,220,150))
o=lambda p: Image.open(p).convert('RGB')
h=lambda im: im.resize((TW,TH),Image.LANCZOS)
box=(860,380,1820,920)
cell(0,0,o('/tmp/s187-8400.png').crop(box),'NOW, frame 8400, film lens, REAL SIZE')
cell(1,0,o('/tmp/s187-8450.png').crop(box),'NOW, frame 8450, film lens, REAL SIZE (50 frames on: the rafts have drifted down the channel)')
cell(0,1,o('/tmp/s187-8500.png').crop(box),'NOW, frame 8500, film lens, REAL SIZE')
cell(1,1,h(o('/tmp/s187-8300.png')),'NOW, frame 8300, from above, half size: the level and the brightness ease over 1320 px, no step')
cell(0,2,o('/tmp/s187-8300.png').crop((760,180,1720,720)),'NOW, frame 8300, from above, REAL SIZE: the river beside him')
cell(1,2,o('/tmp/s180-8500.png').crop(box),'BEFORE (sheet 48, aecf1549), frame 8500, REAL SIZE: one even stripe, the arrow cream all over')
s.save('/tmp/c8s-arena-sheet49-river.png',optimize=True); print(s.size)
