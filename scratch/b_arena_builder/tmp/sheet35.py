from PIL import Image, ImageDraw
import sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
TW,TH=960,540
W=TW*2; H=50+(TH+20)*3
s=Image.new('RGB',(W,H),(16,16,18)); d=ImageDraw.Draw(s)
d.text((8,6),'ARENA sheet 35: SEAMS BY DAY, second pass (scratch join of my 83b5300d with the wreck helper d47c95ba, never pushed; draft tier, 1920 by 1080). Drawn in the sky helper\'s ROOM (dark room, day back after GONE). Frame 10250.',font=font(13),fill=(240,240,240))
d.text((8,26),'Top: sheet 34 (e05bbcf7 on wreck 85e7f27b) and now, 1 to 1. Middle: the approved picture, 1 to 1, and now at 2 to 1 (the joint). Bottom: now at 2 to 1 (pool crust and rim), and the whole frame at half size.',font=font(12),fill=(200,200,200))
def cell(i,r,im,label):
    y=50+r*(TH+20)
    s.paste(im,(i*TW,y)); d.rectangle((i*TW,y+TH,i*TW+TW,y+TH+20),fill=(0,0,0)); d.text((i*TW+5,y+TH+2),label,font=font(12),fill=(255,220,150))
o=lambda p: Image.open(p).convert('RGB')
box=(330,0,1290,540); now=o('/tmp/s93-10250-join.png')
cell(0,0,o('/tmp/s87-10250-join.png').crop(box),'SHEET 34 (e05bbcf7 on wreck 85e7f27b), 1 to 1: whole frame mean 149.9')
cell(1,0,now.crop(box),'NOW (83b5300d on wreck d47c95ba), 1 to 1: whole frame mean 147.4 (the wreck helper d47c95ba alone took it from 149.9 to 147.6)')
cell(0,1,o('/home/user/workspace/wjae/references/approved-002/finish-button-left.png').crop((960,0,1920,540)),'THE APPROVED PICTURE, 1 to 1: whole frame mean 156.1')
cell(1,1,now.crop((380,590,860,860)).resize((TW,TH),Image.LANCZOS),'NOW at 2 to 1: the joint of three channels and the heaved slab\'s clay edge')
cell(0,2,now.crop((380,90,860,360)).resize((TW,TH),Image.LANCZOS),'NOW at 2 to 1: pool crust by day and its rim of embers')
cell(1,2,now.resize((TW,TH),Image.LANCZOS),'NOW, whole frame at half size')
s.save('/tmp/c8s-arena-sheet35-seams2.png',optimize=True); print(s.size)
