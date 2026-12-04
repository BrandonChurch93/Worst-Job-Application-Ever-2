from PIL import Image, ImageDraw
import sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
W=1280; TW,TH=426,240; LB=16; HEAD=44; RH=326
H=HEAD+2*(TH+LB)+RH+LB
s=Image.new('RGB',(W,H),(16,16,18)); d=ImageDraw.Draw(s)
d.text((6,5),'ARENA sheet 50: THE RING OF DUST AT 8755 TO 8790, film low lens (my tree on f11d657e, uncommitted, NOT PUSHED; scratch join: wreck 1830147b, camera fb655c61; draft tier).',font=font(12),fill=(240,240,240))
d.text((6,24),'Drawn IN THE DARK ROOM (room light about 0.71). Film only. Speed and lens unchanged. Wall of the front raised from 38..92 px to 66..132 px. Top: six frames whole, small. Bottom: 8790 at REAL SIZE.',font=font(11),fill=(200,200,200))
o=lambda p: Image.open(p).convert('RGB')
labels={'8755':'8755 ring 1 of 4, 165 px out','8762':'8762, 309 px out: it passes the lens (289 px from his feet)','8769':'8769, 454 px out, thinning (0.48)','8776':'8776 next ring, 41 px out: not drawn yet (kept off him)','8783':'8783 next ring, 186 px out','8790':'8790 next ring, 330 px out'}
for i,f in enumerate(('8755','8762','8769','8776','8783','8790')):
    x=(i%3)*427; y=HEAD+(i//3)*(TH+LB)
    s.paste(o(f'/tmp/s196-{f}.png').resize((TW,TH),Image.LANCZOS),(x,y))
    d.rectangle((x,y+TH,x+TW,y+TH+LB),fill=(0,0,0)); d.text((x+4,y+TH+1),labels[f],font=font(11),fill=(255,220,150))
y=HEAD+2*(TH+LB)
box=(640,340,1920,340+RH)
s.paste(o('/tmp/s196-8790.png').crop(box),(0,y))
d.rectangle((0,y+RH,W,y+RH+LB),fill=(0,0,0)); d.text((4,y+RH+1),'8790 REAL SIZE, picture x 640..1920, y 340..666: the wall of dust behind the rocks and round the foot of the boss. Flames round the arrow: the acting helper\'s (MEASURED).',font=font(11),fill=(255,220,150))
s.save('/tmp/c8s-arena-sheet50-ring.png',optimize=True); print(s.size, s.size[0]*s.size[1]/1e6)
