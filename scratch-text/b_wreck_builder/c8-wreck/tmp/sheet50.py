from PIL import Image, ImageDraw, ImageFont
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
def label(d,x,y,t,f=font):
    w=d.textlength(t,font=f); d.rectangle([x,y,x+w+8,y+f.size+6],fill=(0,0,0)); d.text((x+4,y+2),t,fill=(255,255,255),font=f)
W=1440; sheet=Image.new('RGB',(W,270*2+255),(0,0,0)); d=ImageDraw.Draw(sheet)
tiles=[('b',8500,'film frame 8500 BEFORE, low lens beside the arrow'),('a3',8500,'film frame 8500 AFTER'),('b',8600,'film frame 8600 BEFORE, low lens behind the pillar'),('a3',8600,'film frame 8600 AFTER')]
for i,(dr,f,t) in enumerate(tiles):
    im=Image.open(f's42/{dr}/f{f}.png').convert('RGB').resize((480,270),Image.LANCZOS)
    x=(i%2)*480; y=(i//2)*270
    sheet.paste(im,(x,y)); label(d,x+2,y+2,t)
# real size: the blocks at 8500, before and after
for i,(dr,t) in enumerate((('b','film frame 8500 BEFORE, the blocks at real size'),('a3','film frame 8500 AFTER, the blocks at real size'))):
    im=Image.open(f's42/{dr}/f8500.png').convert('RGB').crop((480,170,960,440))
    sheet.paste(im,(960,i*270)); label(d,962,i*270+2,t)
# real size: the ground beside the arrow (the flat dark diamonds), before and after, and the chips at 8600
for i,(dr,f,box,t) in enumerate((('b',8500,(200,285,680,540),'8500 BEFORE, real size: flat dark diamonds by the arrow'),('a3',8500,(200,285,680,540),'8500 AFTER: my soot flecks; none near him now'),('a3',8600,(480,285,960,540),'8600 AFTER, real size: chips as small wedges'))):
    im=Image.open(f's42/{dr}/f{f}.png').convert('RGB').crop(box)
    sheet.paste(im,(i*480,540)); label(d,i*480+2,542,t)
sheet.save('sheet50.png'); print(sheet.size, sheet.size[0]*sheet.size[1]/1e6)
