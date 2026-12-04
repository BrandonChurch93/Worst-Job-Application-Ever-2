import sys
from PIL import Image, ImageDraw, ImageFont
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',32)
d0=sys.argv[1]; out=sys.argv[2]; cols=int(sys.argv[3]); names=sys.argv[4].split(',')
labels=sys.argv[5].split(',') if len(sys.argv)>5 else names
ims=[Image.open(f'{d0}/f0{n}.png').convert('RGB').resize((960,540)) for n in names]
rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(960*cols,540*rows))
for i,(n,im) in enumerate(zip(labels,ims)):
    d=ImageDraw.Draw(im); w=d.textlength(str(n),font=f); d.rectangle([0,0,w+14,42],fill=(0,0,0)); d.text((6,3),str(n),font=f,fill=(255,255,255))
    S.paste(im,((i%cols)*960,(i//cols)*540))
S.save(out,quality=85)
