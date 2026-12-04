from PIL import Image, ImageDraw
import sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
o=lambda p: Image.open(p).convert('RGB')
W=1280; LB=16; HEAD=44
s=Image.new('RGB',(W,HEAD+2*(360+LB)),(16,16,18)); d=ImageDraw.Draw(s)
d.text((6,5),'ARENA sheet 58: THE FLAT GOLD FLOOR AT 9560 (low lens, two frames after FALL): WHAT MAKES IT. Switch draws only, nothing of mine changed; draft tier; NOT PUSHED.',font=font(12),fill=(240,240,240))
d.text((6,24),'DARK ROOM (the sky\'s dusk). Scratch join: wreck helper head 1830147b, camera fb655c61. Whole frames at one third size. Mean colour of the floor lower left (x 60..560, y 780..1040) on each label.',font=font(10),fill=(200,200,200))
def lab(x,y,w,t,c=(255,220,150)):
    d.rectangle((x,y,x+w,y+LB),fill=(0,0,0)); d.text((x+4,y+1),t,font=font(10),fill=c)
T=[('-all','1 AS IT IS, every layer. Floor (172, 113, 54)',(180,180,180)),
   ('-nopool','2 The boss\'s furnace pool of light OFF, all else as it is. Floor (123, 79, 43)',(255,220,150)),
   ('-pool30','3 The furnace pool at 0.3 of its strength. Floor (142, 92, 47)',(255,220,150)),
   ('-noboss','4 The whole boss hidden (boss-look1): the floor that lies under it. Floor (163, 108, 60)',(255,220,150))]
for i,(t,l,c) in enumerate(T):
    x=(i%2)*640; y=HEAD+(i//2)*(360+LB)
    s.paste(o('/tmp/s197-9560%s.png'%t).resize((640,360),Image.LANCZOS),(x,y)); lab(x,y+360,640,l,c)
s.save('/tmp/c8s-arena-sheet58-gold.png',optimize=True); print(s.size,s.size[0]*s.size[1]/1e6)
