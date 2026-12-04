from PIL import Image, ImageDraw, ImageFont
import sys
W=1500
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
def label(d,x,y,t,f=font):
    w=d.textlength(t,font=f); d.rectangle([x,y,x+w+8,y+f.size+6],fill=(0,0,0)); d.text((x+4,y+2),t,fill=(255,255,255),font=f)
sheet=Image.new('RGB',(W,754),(0,0,0)); d=ImageDraw.Draw(sheet)
frames=list(range(9884,9927,2))
for i,f in enumerate(frames):
    im=Image.open(f's34/f/f{f}.png').convert('RGB').resize((136,77),Image.LANCZOS)
    x=2+(i%11)*136; y=(i//11)*77
    sheet.paste(im,(x,y)); label(d,x+1,y+1,str(f),small)
label(d,2+2*136,154-18,'after, low side lens, every second frame 9884 to 9926',small)
big=[(9908,(100,150)),(9918,(0,150))]
for i,(f,box) in enumerate(big):
    im=Image.open(f's34/f/f{f}.png').convert('RGB').crop((box[0],box[1],box[0]+750,box[1]+300))
    sheet.paste(im,(i*750,154)); label(d,i*750+4,154+4,f'{f} after, low side lens, real size of the 960 by 540 draft')
cb=(440,240)
for i,(p,t) in enumerate([('s33/f/f10020.png','10020 from above BEFORE (pushed d1c02c56), real size'),('s34/f/f10020.png','10020 from above AFTER, real size')]):
    im=Image.open(p).convert('RGB').crop((cb[0],cb[1],cb[0]+500,cb[1]+300))
    sheet.paste(im,(i*500,454)); label(d,i*500+4,454+4,t)
for i,(p,t) in enumerate([('s33/f/f9968.png','9968 from above BEFORE'),('s34/f/f9968.png','9968 from above AFTER')]):
    im=Image.open(p).convert('RGB').resize((500,281),Image.LANCZOS).crop((0,65,500,215))
    sheet.paste(im,(1000,454+i*150)); label(d,1004,454+i*150+4,t)
sheet.save('sheet47.png'); print(sheet.size, sheet.size[0]*sheet.size[1]/1e6)
