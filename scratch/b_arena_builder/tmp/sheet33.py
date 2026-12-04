from PIL import Image, ImageDraw
import sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
TW,TH=960,540
W=TW*2; H=50+(TH+20)*2
s=Image.new('RGB',(W,H),(16,16,18)); d=ImageDraw.Draw(s)
d.text((8,6),'ARENA sheet 33: THROWN DROPS as round drops (my tree, 54fe64a5; draft tier, 1920 by 1080, crops at 1 to 1). Drawn in the DARK ROOM (the sky helper e6ee844e).',font=font(13),fill=(240,240,240))
d.text((8,26),'Left: before (74243e6e). Right: now. Top: 8780 at the arrow, the low lens. Bottom: 9130.',font=font(12),fill=(200,200,200))
y=50
def cell(i,y,im,label):
    s.paste(im,(i*TW,y)); d.rectangle((i*TW,y+TH,i*TW+TW,y+TH+20),fill=(0,0,0)); d.text((i*TW+5,y+TH+2),label,font=font(12),fill=(255,220,150))
for F,box,bf in ((8780,(300,520,1260,1060),'/tmp/s58-8780.png'),(9130,(0,300,960,840),'/tmp/s54-9130.png')):
    a=Image.open(bf).convert('RGB'); b=Image.open('/tmp/s84-%d.png'%F).convert('RGB')
    cell(0,y,a.crop(box),'%d BEFORE, 1 to 1'%F); cell(1,y,b.crop(box),'%d NOW, 1 to 1'%F)
    y+=TH+20
s.save('/tmp/c8s-arena-sheet33-drops.png',optimize=True); print(s.size)
