from PIL import Image, ImageDraw, ImageFont
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
def label(d,x,y,t,f=font):
    w=d.textlength(t,font=f); d.rectangle([x,y,x+w+8,y+f.size+6],fill=(0,0,0)); d.text((x+4,y+2),t,fill=(255,255,255),font=f)
sheet=Image.new('RGB',(1500,754),(0,0,0)); d=ImageDraw.Draw(sheet)
for i,f in enumerate(range(9884,9927,2)):
    im=Image.open(f's39/f/f{f}.png').convert('RGB').resize((136,77),Image.LANCZOS)
    x=2+(i%11)*136; y=(i//11)*77
    sheet.paste(im,(x,y)); label(d,x+1,y+1,str(f),small)
label(d,2+2*136,154-18,'AFTER, low side lens, every second frame 9884 to 9926',small)
old=Image.open('sheet47.png').convert('RGB')
big=[(9908,(100,150)),(9918,(0,150))]
for i,(f,box) in enumerate(big):
    sheet.paste(old.crop((i*750,154,i*750+750,454)),(i*750,154))
    d.rectangle([i*750,154,i*750+560,154+24],fill=(0,0,0))
    label(d,i*750+4,154+4,f'{f} BEFORE (as on sheet 47), low side lens, real size')
    im=Image.open(f's39/f/f{f}.png').convert('RGB').crop((box[0],box[1],box[0]+750,box[1]+300))
    sheet.paste(im,(i*750,454)); label(d,i*750+4,454+4,f'{f} AFTER, thrown plates dark with a hot broken rim, real size')
sheet.save('sheet49.png'); print(sheet.size, sheet.size[0]*sheet.size[1]/1e6)
