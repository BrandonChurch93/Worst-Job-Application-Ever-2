# xsheet.py OUT SPEC : rows of crops; SPEC lines: label|path|x0,y0,x1,y1|scale ; a line "ROW" starts a new row; "FOOT|text" a foot line. Labels 16 pixels.
import sys,os
from PIL import Image, ImageDraw, ImageFont
out,spec=sys.argv[1],sys.argv[2]; lab=24; gap=4; rows=[[]]; foot=None
for ln in open(spec):
    ln=ln.rstrip('\n')
    if not ln or ln.startswith('#'): continue
    if ln=='ROW': rows.append([]); continue
    if ln.startswith('FOOT|'): foot=ln[5:]; continue
    l,p,b,s=ln.split('|'); b=tuple(int(v) for v in b.split(',')); s=float(s)
    im=Image.open(p).convert('RGB').crop(b)
    if s!=1.0: im=im.resize((round(im.size[0]*s),round(im.size[1]*s)),Image.LANCZOS)
    rows[-1].append((l,im))
rows=[r for r in rows if r]
W=max(sum(im.size[0] for _,im in r)+gap*(len(r)-1) for r in rows); H=sum(lab+max(im.size[1] for _,im in r) for r in rows)+gap*(len(rows)-1)+(lab if foot else 0)
assert W<=1500 and W*H<=1150000,(W,H,W*H)
sh=Image.new('RGB',(W,H),(20,20,20)); dr=ImageDraw.Draw(sh); font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16); y=0
for r in rows:
    x=0; h=max(im.size[1] for _,im in r)
    for l,im in r:
        assert dr.textlength(l,font=font)<=im.size[0]-4,(l,im.size)
        dr.text((x+3,y+2),l,fill=(235,235,235),font=font); sh.paste(im,(x,y+lab)); x+=im.size[0]+gap
    y+=lab+h+gap
if foot: dr.text((3,H-lab+2),foot,fill=(235,235,235),font=font)
sh.save(out,optimize=True); print(out,sh.size,sh.size[0]*sh.size[1],os.path.getsize(out))
