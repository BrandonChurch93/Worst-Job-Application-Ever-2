import sys
from PIL import Image, ImageDraw, ImageFont
d=sys.argv[1]; a=int(sys.argv[2]); b=int(sys.argv[3]); out=sys.argv[4]; head=sys.argv[5]
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
fr=list(range(a,b+1)); cols=4; rows=(len(fr)+3)//4
S=Image.new('RGB',(1280,22+rows*198),(18,18,18)); dr=ImageDraw.Draw(S)
dr.text((4,3),head,font=f,fill=(240,240,240))
for i,F in enumerate(fr):
    im=Image.open('%s/p-%d.png'%(d,F)).convert('RGB').resize((320,180),Image.LANCZOS)
    x=(i%4)*320; y=22+(i//4)*198
    S.paste(im,(x,y)); dr.text((x+3,y+181),'played %d'%F,font=f,fill=(230,230,230))
S.save(out); print(S.size)
