from PIL import Image, ImageDraw
import sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
TW,TH=800,450
W=TW*3; H=50+(TH+20)*3
s=Image.new('RGB',(W,H),(16,16,18)); d=ImageDraw.Draw(s)
d.text((8,6),'ARENA sheet 32: THE COLUMNS OF SMOKE as bodies (my tree on d40ed9e4 plus this piece; draft tier, 1920 by 1080). Drawn in the DARK ROOM (the sky helper e6ee844e).',font=font(13),fill=(240,240,240))
d.text((8,26),'Left: before (6385d5e4). Middle: now. Right: now at real size. Bottom row: four other camera rows now, at half size (9460 from above, 9560, 9760, 9950).',font=font(12),fill=(200,200,200))
y=50
def cell(i,y,im,label):
    s.paste(im,(i*TW,y)); d.rectangle((i*TW,y+TH,i*TW+TW,y+TH+20),fill=(0,0,0)); d.text((i*TW+5,y+TH+2),label,font=font(12),fill=(255,220,150))
for F,box in ((9700,(560,0,1360,450)),(9880,(1000,170,1800,620))):
    a=Image.open('/tmp/s55-%d.png'%F).convert('RGB'); b=Image.open('/tmp/s76-%d.png'%F).convert('RGB')
    cell(0,y,a.resize((TW,TH),Image.LANCZOS),'%d BEFORE, whole frame'%F)
    cell(1,y,b.resize((TW,TH),Image.LANCZOS),'%d NOW, whole frame'%F)
    cell(2,y,b.crop(box),'%d NOW, 1 to 1'%F)
    y+=TH+20
row=Image.new('RGB',(W,TH),(0,0,0))
for i,F in enumerate((9460,9560,9760,9950)):
    row.paste(Image.open('/tmp/s77-%d.png'%F).convert('RGB').resize((600,338),Image.LANCZOS),(i*600,56))
s.paste(row,(0,y)); d.rectangle((0,y+TH,W,y+TH+20),fill=(0,0,0)); d.text((5,y+TH+2),'NOW at 9460, 9560, 9760, 9950 (preview size)',font=font(12),fill=(255,220,150))
s.save('/tmp/c8s-arena-sheet32-columns.png',optimize=True); print(s.size)
