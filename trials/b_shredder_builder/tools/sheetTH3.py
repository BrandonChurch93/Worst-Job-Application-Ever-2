import sys
from PIL import Image, ImageDraw, ImageFont
src='/tmp/slice-4284/frames'
f14=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',13)
TW,TH,L,HD=240,280,40,26
tiles=[(4748,(390,293),1,'played 4748\nreal size, draft'),(4750,(435,310),1,'played 4750\nreal size, draft'),(4750,(413,347),3,'played 4750\nthe ring, three times'),(4752,(470,343),1,'played 4752\nreal size, draft'),(4752,(487,383),3,'played 4752\nthe tail, three times'),(4754,(540,420),1,'played 4754\nreal size, draft')]
sheet=Image.new('RGB',(TW*6,HD+TH+L),(18,18,18)); d=ImageDraw.Draw(sheet)
d.text((8,5),sys.argv[2],font=f14,fill=(235,235,235))
for i,(f,(cx,cy),z,lab) in enumerate(tiles):
    im=Image.open(f'{src}/f-{f:05d}.png').convert('RGB'); assert im.size==(960,540)
    w,h=TW//z,round(TH/z)
    x0=min(max(cx-w//2,0),960-w); y0=min(max(cy-h//2,0),540-h)
    c=im.crop((x0,y0,x0+w,y0+h))
    if z>1: c=c.resize((TW,TH),Image.LANCZOS)
    sheet.paste(c,(i*TW,HD))
    if z>1: d.rectangle((i*TW,HD,i*TW+TW-1,HD+TH-1),outline=(255,255,0))
    d.text((i*TW+6,HD+TH+4),lab,font=f14,fill=(235,235,235))
sheet.save(sys.argv[1],optimize=True); print(sheet.size, sheet.size[0]*sheet.size[1]/1e6,'MP')
