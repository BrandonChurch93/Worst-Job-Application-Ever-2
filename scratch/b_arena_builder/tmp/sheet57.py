from PIL import Image, ImageDraw
import sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
o=lambda p: Image.open(p).convert('RGB')
W=1280; LB=16; HEAD=44
s=Image.new('RGB',(W,HEAD+2*(400+LB)),(16,16,18)); d=ImageDraw.Draw(s)
d.text((6,5),'ARENA sheet 57: THE RIVER, point 5, THE STONE BESIDE THE CHANNEL (the warmth falls off up each face, grey left in it). Film only; uncommitted, NOT PUSHED; draft tier.',font=font(12),fill=(240,240,240))
d.text((6,24),'DARK ROOM (the sky\'s dusk). Scratch join: wreck helper head 1830147b, camera fb655c61. The stones are the wreck helper\'s bodies; the light on them is mine (src/arena/lava/under.ts).',font=font(10),fill=(200,200,200))
def lab(x,y,w,t,c=(255,220,150)):
    d.rectangle((x,y,x+w,y+LB),fill=(0,0,0)); d.text((x+4,y+1),t,font=font(10),fill=c)
A8,B8=o('/tmp/s197-8300-st.png'),o('/tmp/s197-8300-bk.png')
A5,B5=o('/tmp/s197-8500-st.png'),o('/tmp/s197-8500-bk.png')
c1=(1100,560,1740,960)
s.paste(A8.crop(c1),(0,HEAD)); lab(0,HEAD+400,640,'NOW, frame 8300, from above, REAL SIZE x 1100..1740, y 560..960')
s.paste(B8.crop(c1),(640,HEAD)); lab(640,HEAD+400,640,'BEFORE, frame 8300, from above, REAL SIZE, the same cut',(180,180,180))
y=HEAD+416
z=(1260,380,1340,480)
s.paste(A8.crop(z).resize((320,400),Image.LANCZOS),(0,y)); lab(0,y+400,320,'NOW 8300, the stone of point 5, ENLARGED 4 times')
s.paste(B8.crop(z).resize((320,400),Image.LANCZOS),(320,y)); lab(320,y+400,320,'BEFORE 8300, ENLARGED 4 times',(180,180,180))
c5=(1440,620,1760,1020)
s.paste(A5.crop(c5),(640,y)); lab(640,y+400,320,'NOW 8500, low lens, REAL SIZE x 1440..1760')
s.paste(B5.crop(c5),(960,y)); lab(960,y+400,320,'BEFORE 8500, low lens, REAL SIZE',(180,180,180))
s.save('/tmp/c8s-arena-sheet57-stone.png',optimize=True); print(s.size,s.size[0]*s.size[1]/1e6)
