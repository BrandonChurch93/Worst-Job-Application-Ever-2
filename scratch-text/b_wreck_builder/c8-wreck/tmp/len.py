import sys, json
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',9); d=ImageDraw.Draw(Image.new('RGB',(4,4)))
sp=json.load(open(sys.argv[1]))
for s in sp['heads']+[t[k] for t in sp['tiles'] for k in ('l1','l2') if t.get(k)]:
    w=d.textlength(s,font=F)
    if w>=952: print('%.0f'%w, s[:60])
