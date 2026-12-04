from PIL import Image, ImageDraw, ImageFont
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
def label(d,x,y,t,f=font):
    w=d.textlength(t,font=f); d.rectangle([x,y,x+w+8,y+f.size+6],fill=(0,0,0)); d.text((x+4,y+2),t,fill=(255,255,255),font=f)
W=1500; h1=105; h2=290; h3=260
sheet=Image.new('RGB',(W,2*h1+h2+h3),(0,0,0)); d=ImageDraw.Draw(sheet)
fr=list(range(9900,9927,2))
for i,f in enumerate(fr):
    im=Image.open(f's44/a5/f{f}.png').convert('RGB').resize((187,105),Image.LANCZOS)
    x=2+(i%8)*187; y=(i//8)*h1
    sheet.paste(im,(x,y)); label(d,x+1,y+1,str(f),small)
label(d,2+6*187+6,h1+30,'whole frames, low side lens,',small); label(d,2+6*187+6,h1+50,'every second frame 9900 to 9926',small)
for i,f in enumerate([9908,9918]):
    im=Image.open(f's44/a5/f{f}.png').convert('RGB').crop((0,185,750,185+h2))
    sheet.paste(im,(i*750,2*h1)); label(d,i*750+4,2*h1+4,f'{f} low side lens, real size (draft): thrown plates over the light')
import sys
box=tuple(int(v) for v in sys.argv[1].split(',')) if len(sys.argv)>1 else (210,140)
for i,f in enumerate([10010,10030]):
    im=Image.open(f's44/t5/f{f}.png').convert('RGB').crop((box[0],box[1],box[0]+750,box[1]+h3))
    sheet.paste(im,(i*750,2*h1+h2)); label(d,i*750+4,2*h1+h2+4,f'{f} from above, real size (draft)')
sheet.save('sheet52.png'); print(sheet.size, sheet.size[0]*sheet.size[1]/1e6)
