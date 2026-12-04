from PIL import Image, ImageDraw
import sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
TW,TH=960,540
W=TW*2; H=50+(TH+20)*4
s=Image.new('RGB',(W,H),(16,16,18)); d=ImageDraw.Draw(s)
d.text((8,6),'ARENA sheet 48: THE LAVA BESIDE THE ARROW AND ITS BOUNCE (my aecf1549 on the scratch join with the wreck helper 1830147b and the camera fb655c61, never pushed; draft tier, 1920 by 1080). Drawn IN THE DARK ROOM (room light 0.66 to 0.69).',font=font(13),fill=(240,240,240))
d.text((8,26),'Film only. The warm side of the arrow needs ONE LINE of the acting helper (src/cursor/model/material.ts: return bounced(m)), applied here locally and uncommitted. Rows 1 and 3: before (sheet 47, 50ad018a) and now, half size. Rows 2 and 4: now at real size.',font=font(12),fill=(200,200,200))
def cell(i,r,im,label):
    y=50+r*(TH+20)
    s.paste(im,(i*TW,y)); d.rectangle((i*TW,y+TH,i*TW+TW,y+TH+20),fill=(0,0,0)); d.text((i*TW+5,y+TH+2),label,font=font(12),fill=(255,220,150))
o=lambda p: Image.open(p).convert('RGB')
h=lambda im: im.resize((TW,TH),Image.LANCZOS)
cell(0,0,h(o('/tmp/s156-8500.png')),'BEFORE, frame 8500, low lens, half size (50ad018a): no lava surface seen, the arrow plain white')
cell(1,0,h(o('/tmp/s180-8500.png')),'NOW, frame 8500, low lens, half size: the channel filled to 0.8 beside the arrow, cue table untouched')
cell(0,1,o('/tmp/s180-8500.png').crop((380,330,1340,870)),'NOW, frame 8500, REAL SIZE: the arrow, the pillar foot and the near end of the channel')
cell(1,1,o('/tmp/s180-8500.png').crop((960,400,1920,940)),'NOW, frame 8500, REAL SIZE: the river, the crust plates at its sides, the near rocks')
cell(0,2,h(o('/tmp/s156-8400.png')),'BEFORE, frame 8400, low lens, half size (50ad018a)')
cell(1,2,h(o('/tmp/s180-8400.png')),'NOW, frame 8400, low lens, half size')
cell(0,3,h(o('/tmp/s157-8300.png')),'BEFORE, frame 8300, from above, half size (50ad018a)')
cell(1,3,h(o('/tmp/s180-8300.png')),'NOW, frame 8300, from above, half size: the stretch beside the arrow is full, the rest stays at the cue table level')
s.save('/tmp/c8s-arena-sheet48-beside.png',optimize=True); print(s.size)
