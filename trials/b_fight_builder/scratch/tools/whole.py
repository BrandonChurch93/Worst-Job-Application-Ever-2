import sys, os
from PIL import Image, ImageDraw, ImageFont
# whole.py DIR PREFIX OUT WHOLE "n1,n2,n3,n4" "x0,y0,x1,y1" "h1" "h2" "h3"   (one frame whole at 960 on the left; four tiles of the given window, twice enlarged to 256 x 270, on the right)
d, pre, out, whole, tiles, win, h1, h2, h3 = sys.argv[1:10]
x0,y0,x1,y1=[int(v) for v in win.split(',')]
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
HD=72
sh=Image.new('RGB',(960+512,540+HD),(16,16,16)); dr=ImageDraw.Draw(sh)
dr.text((6,2),h1,fill=(255,255,255),font=F); dr.text((6,18),h2,fill=(255,255,255),font=F); dr.text((6,34),h3,fill=(255,255,255),font=F)
dr.text((6,52),"trial fist of the resume helper, uncommitted; trial fist light (grey sheen, the sky's edge line on the fist cut to a quarter)",fill=(255,220,120),font=F)
def lab(x,y,t):
    dr.rectangle((x,y,x+8*len(t)+8,y+17),fill=(0,0,0)); dr.text((x+4,y+1),t,fill=(255,255,0),font=FB)
im=Image.open(f'{d}/{pre}-f{int(whole):06d}.png').convert('RGB'); sh.paste(im,(0,HD)); lab(0,HD,f'{whole} whole at 960')
for i,n in enumerate(tiles.split(',')):
    t=Image.open(f'{d}/{pre}-f{int(n):06d}.png').convert('RGB').crop((x0,y0,x1,y1)).resize((256,270),Image.LANCZOS)
    ox,oy=960+(i%2)*256,HD+(i//2)*270; sh.paste(t,(ox,oy)); lab(ox,oy,f'{n} x2'); dr.rectangle((ox,oy,ox+255,oy+269),outline=(60,60,60))
sh.save(out); print(sh.size, sh.size[0]*sh.size[1]/1e6,'MP', os.path.getsize(out))
