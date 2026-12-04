from PIL import Image, ImageDraw
import sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
o=lambda p: Image.open(p).convert('RGB')
W=1280; LB=16; HEAD=44
s=Image.new('RGB',(W,HEAD+2*(400+LB)),(16,16,18)); d=ImageDraw.Draw(s)
d.text((6,5),'ARENA sheet 56: THE RIVER, point 4, THE BANKS (bites out of the lip, crust over it, a width that changes). Film only; my tree on f11d657e, uncommitted, NOT PUSHED; draft tier.',font=font(12),fill=(240,240,240))
d.text((6,24),'DARK ROOM (the sky\'s dusk). Scratch join: wreck helper head 1830147b, camera fb655c61. Left: now. Right: before, as on sheets 52b and 52a. All cuts at REAL SIZE.',font=font(10),fill=(200,200,200))
old=o('/tmp/c8s-arena-sheet52b-river.png')
def lab(x,y,w,t,c=(255,220,150)):
    d.rectangle((x,y,x+w,y+LB),fill=(0,0,0)); d.text((x+4,y+1),t,font=font(10),fill=c)
s.paste(o('/tmp/s197-8300-bk.png').crop((860,240,1500,640)),(0,HEAD)); lab(0,HEAD+400,640,'NOW, frame 8300, from above, REAL SIZE x 860..1500, y 240..640')
s.paste(old.crop((0,44,640,444)),(640,HEAD)); lab(640,HEAD+400,640,'BEFORE (sheet 52b), frame 8300, from above, REAL SIZE, the same cut',(180,180,180))
olda=o('/tmp/c8s-arena-sheet52a-river.png')
s.paste(o('/tmp/s197-8500-bk.png').crop((900,440,1540,840)),(0,HEAD+416)); lab(0,HEAD+816,640,'NOW, frame 8500, low lens, REAL SIZE x 900..1540, y 440..840')
s.paste(olda.crop((640,44,1280,444)),(640,HEAD+416)); lab(640,HEAD+816,640,'BEFORE (sheet 52a), frame 8500, low lens, REAL SIZE, the same cut',(180,180,180))
s.save('/tmp/c8s-arena-sheet56-banks.png',optimize=True); print(s.size,s.size[0]*s.size[1]/1e6)
