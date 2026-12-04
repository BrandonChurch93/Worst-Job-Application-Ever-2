from PIL import Image, ImageDraw
import numpy as np, sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
o=lambda p: Image.open(p).convert('RGB')
W=1400; LB=16; HEAD=40
s=Image.new('RGB',(W,HEAD+LB+330+LB+220),(16,16,18)); d=ImageDraw.Draw(s)
def tx(y,t,c):
    assert d.textlength(t,font=font(12))<=W-12,(t,d.textlength(t,font=font(12)))
    d.text((6,y),t,font=font(12),fill=c)
tx(4,'ARENA sheet 63b: FRAME 9200 at REAL size, as it stands beside the new flames; and the button\'s cap at 9180, 9250, 9400. DARK ROOM (room light 1.0). Draft tier. NOT PUSHED.',(240,240,240))
tx(22,'Scratch join: wreck 1830147b, camera-arrowat fb655c61. Working tree over local 26b5c471. The arrow, the boss and the yellow threads over the arrow are NOT mine.',(255,170,150))
def lab(x,y,w,t,c=(140,255,140)):
    assert d.textlength(t,font=font(10))<=w-8,(t,d.textlength(t,font=font(10)),w)
    d.rectangle((x,y,x+w,y+LB),fill=(0,0,0)); d.text((x+4,y+1),t,font=font(10),fill=c)
B=(480,470,1180,800)
s.paste(o('/tmp/s197-9200-old.png').crop(B),(0,HEAD+LB)); s.paste(o('/tmp/s197-9200-p6.png').crop(B),(700,HEAD+LB))
lab(0,HEAD,700,'9200 AS IT STANDS (the committed lava and fire files: flames of cards), real size, x 480..1180, y 470..800',(255,220,150))
lab(700,HEAD,700,'9200 WORKING TREE (flames of puffs, button keep on for the whole fight), real size. The yellow threads are still there.',(255,220,150))
y=HEAD+LB+330
s.paste(o('/tmp/s197-9200-off.png').crop((655,560,1005,780)),(0,y+LB))
lab(0,y,350,'9200, ALL my lava and fire layers hidden: threads stay',(255,170,150))
pts={9180:(705,510),9250:(650,682),9400:(1250,577)}
res={9180:(1,3190,130),9250:(1,1688,7),9400:(145,11287,24)}
for i,(F,(cx,cy)) in enumerate(pts.items()):
    a=o('/tmp/s197-%d-p6.png'%F)
    s.paste(a.crop((cx-175,cy-110,cx+175,cy+110)),(350*(i+1),y+LB))
    r=res[F]
    lab(350*(i+1),y,350,'%d cap: %d of %d px changed by mine (max %d levels)'%(F,r[0],r[1],r[2]),(140,255,140) if r[0]<2 else (255,170,150))
out='/tmp/c8s-arena-sheet63b-9200-cap.png'; s.save(out,optimize=True); print(out,s.size,s.size[0]*s.size[1]/1e6)
