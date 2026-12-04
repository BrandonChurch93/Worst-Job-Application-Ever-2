import sys, glob, os, json
from PIL import Image, ImageDraw, ImageFont
# strip.py DIR OUT "header" "line2" cw ch  a2:x,y a3:x,y ...
d, out, h1, h2, cw, ch = sys.argv[1:7]; cw=int(cw); ch=int(ch)
org={a.split(':')[0]:tuple(int(v) for v in a.split(':')[1].split(',')) for a in sys.argv[7:]}
fs=sorted(glob.glob(d+'/*.png'), key=lambda p:int(p.split('-f')[1][:6]))
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
except Exception: F=FB=ImageFont.load_default()
cols=int(os.environ.get('COLS','5')); lo=int(os.environ.get('LO','0')); hi=int(os.environ.get('HI','999999')); fs=[p for p in fs if lo<=int(p.split('-f')[1][:6])<=hi]; rows=(len(fs)+cols-1)//cols; HD=52
sh=Image.new('RGB',(cw*cols,ch*rows+HD),(16,16,16)); dr=ImageDraw.Draw(sh)
dr.text((6,2),h1,fill=(255,255,255),font=F); dr.text((6,18),h2,fill=(255,255,255),font=F)
dr.text((6,34),'trial fist of the resume helper, uncommitted; trial fist light (grey sheen, the sky\'s edge line on the fist cut to a quarter)',fill=(255,220,120),font=F)
for i,p in enumerate(fs):
    n=int(p.split('-f')[1][:6]); tag=os.path.basename(p).split('-')[0]
    x,y=org[tag]; im=Image.open(p).convert('RGB').crop((x,y,x+cw,y+ch))
    ox,oy=(i%cols)*cw,(i//cols)*ch+HD; sh.paste(im,(ox,oy))
    t=f'{n} {tag.upper()}'; dr.rectangle((ox,oy,ox+8*len(t)+8,oy+18),fill=(0,0,0)); dr.text((ox+4,oy+1),t,fill=(255,255,0),font=FB)
    dr.rectangle((ox,oy,ox+cw-1,oy+ch-1),outline=(60,60,60))
sh.save(out); print(sh.size, sh.size[0]*sh.size[1]/1e6,'MP', os.path.getsize(out))
