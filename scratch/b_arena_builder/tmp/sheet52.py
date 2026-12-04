from PIL import Image, ImageDraw
import sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
o=lambda p: Image.open(p).convert('RGB')
T=sys.argv[1]
def lab(d,x,y,w,t): d.rectangle((x,y,x+w,y+16),fill=(0,0,0)); d.text((x+4,y+1),t,font=font(11),fill=(255,220,150))
# 52a
W=1280; H=44+416+396
s=Image.new('RGB',(W,H),(16,16,18)); d=ImageDraw.Draw(s)
d.text((8,4),'ARENA sheet 52a: THE RIVER, POINTS 1 AND 3, low lens (my tree on f11d657e, uncommitted, NOT PUSHED; scratch join with the wreck helper 1830147b and the camera fb655c61; draft tier). Drawn IN THE DARK ROOM (room light 0.69).',font=font(11),fill=(230,230,230))
d.text((8,22),'Film only, without the moved jet of sheet 51. Arrow drawn with the acting helper\'s local trial line bounced(m, 1.35, 8, 0). All cuts at REAL SIZE. Row 2: one strip of six cuts ten frames apart (8450 to 8500), same place.',font=font(11),fill=(230,230,230))
box=(900,440,1540,840)
for i,f in enumerate([8400,8500]):
    s.paste(o('/tmp/s%s-%d.png'%(T,f)).crop(box),(i*640,44)); lab(d,i*640,44+400,640,'NOW, frame %d, film lens, REAL SIZE: the light lies as a band along the banks, brighter beside the open melt'%f)
sb=(1150,470,1363,850)
for i,f in enumerate([8450,8460,8470,8480,8490,8500]):
    s.paste(o('/tmp/s207-%d.png'%f).crop(sb),(i*213+1,44+416)); lab(d,i*213+1,44+416+380,213,'%d, REAL SIZE'%f)
s.save('/tmp/c8s-arena-sheet52a-river.png',optimize=True); print(s.size, s.size[0]*s.size[1])
# 52b
H=44+416+416
s=Image.new('RGB',(W,H),(16,16,18)); d=ImageDraw.Draw(s)
d.text((8,4),'ARENA sheet 52b: THE RIVER FROM ABOVE AND WHAT STANDS BESIDE IT (same state as 52a, without the moved jet, uncommitted, NOT PUSHED; scratch join; draft tier). Drawn IN THE DARK ROOM (room light 0.66 at 8300, 0.69 at 8500).',font=font(11),fill=(230,230,230))
d.text((8,22),'Left NOW, right BEFORE (sheet 49 state, pushed f11d657e). All cuts at REAL SIZE. Row 1: frame 8300 from above. Row 2: frame 8500, low lens, the foot of the pillar and the arrow.',font=font(11),fill=(230,230,230))
ba=(860,240,1500,640); bl=(640,400,1280,800)
s.paste(o('/tmp/s%s-8300.png'%T).crop(ba),(0,44)); lab(d,0,444,640,'NOW, frame 8300, from above, REAL SIZE: larger, darker rafts; a band at the banks')
s.paste(o('/tmp/s187-8300.png').crop(ba),(640,44)); lab(d,640,444,640,'BEFORE (sheet 49), frame 8300, from above, REAL SIZE: specks on a bright band')
s.paste(o('/tmp/s%s-8500.png'%T).crop(bl),(0,460)); lab(d,0,860,640,'NOW, frame 8500, low lens, REAL SIZE: the plate at the foot of the pillar now takes the river\'s light')
s.paste(o('/tmp/s187-8500.png').crop(bl),(640,460)); lab(d,640,860,640,'BEFORE (sheet 49), frame 8500, low lens, REAL SIZE: one soft round patch')
s.save('/tmp/c8s-arena-sheet52b-river.png',optimize=True); print(s.size, s.size[0]*s.size[1])
