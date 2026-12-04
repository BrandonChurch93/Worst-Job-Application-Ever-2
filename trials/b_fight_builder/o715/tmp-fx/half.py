import sys
from PIL import Image, ImageDraw
out=sys.argv[1]; note=sys.argv[2]; items=sys.argv[3:]
S=Image.new('RGB',(960,540*len(items)))
for i,it in enumerate(items):
    t,f=it.split(':')[:2]
    im=Image.open(f'b4/{t}-f00{f}.png').convert('RGB').resize((960,540),Image.LANCZOS); d=ImageDraw.Draw(im)
    txt=f'{f} whole frame, half size, {note}'; w=d.textlength(txt)+8; d.rectangle((0,526,w,540),fill=(0,0,0)); d.text((4,527),txt,fill=(255,255,255)); S.paste(im,(0,540*i))
S.save(out); print(out,S.size,S.size[0]*S.size[1]/1e6)
