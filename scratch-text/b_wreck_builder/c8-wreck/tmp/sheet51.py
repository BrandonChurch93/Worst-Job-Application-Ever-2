from PIL import Image, ImageDraw, ImageFont
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
def label(d,x,y,t,f=font):
    w=d.textlength(t,font=f); d.rectangle([x,y,x+w+8,y+f.size+6],fill=(0,0,0)); d.text((x+4,y+2),t,fill=(255,255,255),font=f)
# left: the whole band at real size, before over after; right: the upper edge twice as large, before over after
box=(230,130,960,540); cut=(380,215,620,351)
W=730+480; H=410*2
sheet=Image.new('RGB',(W,H),(0,0,0)); d=ImageDraw.Draw(sheet)
for i,(dr,t) in enumerate((('b','film frame 10250 from above, by day, BEFORE: the soot round the cut, real size'),('a4','film frame 10250 AFTER: brown and grey grit over 60 px, chips with a lit edge, no long veins'))):
    im=Image.open(f's43/{dr}/f10250.png').convert('RGB')
    sheet.paste(im.crop(box),(0,i*410)); label(d,2,i*410+2,t)
    z=im.crop(cut).resize((480,272),Image.NEAREST)
    sheet.paste(z,(730,i*410)); label(d,732,i*410+2,('10250 BEFORE' if i==0 else '10250 AFTER')+', the upper edge twice as large')
    z2=im.crop((370,440,610,508)).resize((480,136),Image.NEAREST)
    sheet.paste(z2,(730,i*410+274)); label(d,732,i*410+276,('BEFORE' if i==0 else 'AFTER')+', the lower edge left of the button, twice as large')
sheet.save('sheet51.png'); print(sheet.size, sheet.size[0]*sheet.size[1]/1e6)
