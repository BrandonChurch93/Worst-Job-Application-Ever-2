from PIL import Image, ImageDraw
import sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
TW,TH=960,540
W=TW*2; H=50+(TH+20)*3
s=Image.new('RGB',(W,H),(16,16,18)); d=ImageDraw.Draw(s)
d.text((8,6),'ARENA sheet 34: SEAMS BY DAY as channels (scratch join of my e05bbcf7 with the wreck helper 85e7f27b, never pushed; draft tier, 1920 by 1080). Drawn in the sky helper\'s ROOM (dark room, day back after GONE).',font=font(13),fill=(240,240,240))
d.text((8,26),'Top: 10250 before and now, 1 to 1. Middle: the approved picture, 1 to 1, and 10370 now, 1 to 1. Bottom: 10106 and 10166 whole, at half size.',font=font(12),fill=(200,200,200))
def cell(i,r,im,label):
    y=50+r*(TH+20)
    s.paste(im,(i*TW,y)); d.rectangle((i*TW,y+TH,i*TW+TW,y+TH+20),fill=(0,0,0)); d.text((i*TW+5,y+TH+2),label,font=font(12),fill=(255,220,150))
o=lambda p: Image.open(p).convert('RGB')
box=(330,0,1290,540)
cell(0,0,o('/tmp/s71-10250-join.png').crop(box),'10250 BEFORE (e2a95c8b on wreck ad490e91), 1 to 1: whole frame mean 147.8')
cell(1,0,o('/tmp/s87-10250-join.png').crop(box),'10250 NOW, 1 to 1: whole frame mean 149.9, thirds 177.9, 147.6, 124.1')
cell(0,1,o('/home/user/workspace/wjae/references/approved-002/finish-button-left.png').crop((960,0,1920,540)),'THE APPROVED PICTURE, 1 to 1: whole frame mean 156.1, thirds 171.1, 142.9, 154.3')
cell(1,1,o('/tmp/s88-10370-join.png').crop(box),'10370 NOW, 1 to 1: whole frame mean 151.2')
cell(0,2,o('/tmp/s88-10106-join.png').resize((TW,TH),Image.LANCZOS),'10106 NOW, whole frame at half size: mean 101.9 (the day is on its way back)')
cell(1,2,o('/tmp/s88-10166-join.png').resize((TW,TH),Image.LANCZOS),'10166 NOW, whole frame at half size: mean 145.6, thirds 173.1, 141.4, 122.3')
s.save('/tmp/c8s-arena-sheet34-seams.png',optimize=True); print(s.size)
