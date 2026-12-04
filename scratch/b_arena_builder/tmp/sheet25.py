from PIL import Image, ImageDraw
import sys; sys.path.insert(0,'/tmp')
from sheet4lib import font
rows=[('/tmp/s45-10106-day.png','10106 (WALK + 36; day value 0.75)',(1144,720)),('/tmp/s45-10166-day.png','10166 (GONE + 120; day value 1)',(1321,810)),('/tmp/s45-10250-day.png','10250 (day value 1)',(1321,810))]
W=960+640; H=34+540*4
s=Image.new('RGB',(W,H),(16,16,18)); d=ImageDraw.Draw(s)
d.text((8,8),'ARENA sheet 25: the day comes back after GONE (dark room until GONE, the day back after it; sky e6ee844e merged; draft tier; not pushed). Left whole at 960 wide, right the button at real size.',font=font(13),fill=(240,240,240))
y=34
for p,label,(cx,cy) in rows:
    im=Image.open(p).convert('RGB')
    s.paste(im.resize((960,540),Image.LANCZOS),(0,y))
    x0=max(0,min(1920-640,cx-320)); y0=max(0,min(1080-540,cy-270))
    s.paste(im.crop((x0,y0,x0+640,y0+540)),(960,y))
    d.rectangle((0,y+520,W,y+540),fill=(0,0,0)); d.text((5,y+522),label,font=font(12),fill=(255,220,150)); d.text((965,y+522),'the button at real size, 1 to 1',font=font(12),fill=(255,220,150))
    y+=540
ap=Image.open('/home/user/workspace/wjae/references/approved-002/finish-button-left.png').convert('RGB')
aw=960; ah=round(ap.size[1]*960/ap.size[0]); a2=ap.resize((aw,ah),Image.LANCZOS)
s.paste(a2.crop((0,0,960,min(ah,540))),(0,y))
old=Image.open('/tmp/s41-10250.png').convert('RGB').resize((640,360),Image.LANCZOS); s.paste(old,(960,y))
d.rectangle((0,y+520,W,y+540),fill=(0,0,0)); d.text((5,y+522),'the approved picture finish-button-left',font=font(12),fill=(255,220,150)); d.text((965,y+365),'10250 before this change (same tree, my lava as pushed)',font=font(12),fill=(255,220,150))
s.save('/tmp/c8s-arena-sheet25-day.png',optimize=True); print(s.size)
