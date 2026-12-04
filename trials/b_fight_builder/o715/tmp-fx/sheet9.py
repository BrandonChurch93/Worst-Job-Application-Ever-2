from PIL import Image, ImageDraw, ImageFont
import os, sys
D='/home/user/workspace/wja-scratch/c8/fight/b4/'
W=1440; TW,TH=240,200; BW,BH=480,270
f1=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
f2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
H=40+2*(TH+16)+(BH+16)+34
out=Image.new('RGB',(W,H),(18,18,22)); d=ImageDraw.Draw(out)
d.text((8,4),'C9  FIGHT, through the FILM lens (hd 1920x1080). Local join dad55bde = fight ff05326c + camera b029f52a (lens not yet re-aimed) + boss 80137015 + arena 6587d79a',font=f1,fill=(255,255,255))
d.text((8,23),'Rows 1-2: twelve flurry frames 9180-9191 at REAL SIZE (1:1 cut x640..880, y390..590 of each frame, round the helm\'s face). HIT = a contact frame of BLOWS. All pictures MEASURED (rendered).',font=f2,fill=(210,210,210))
HITS={9180,9183,9186,9188,9190}
for i,f in enumerate(range(9180,9192)):
    x=(i%6)*TW; y=40+(i//6)*(TH+16)
    p=D+f'L-f00{f}.png'
    if os.path.exists(p):
        im=Image.open(p).convert('RGB').crop((640,390,880,590)); out.paste(im,(x,y+16))
    else: d.text((x+60,y+100),'not rendered',font=f2,fill=(255,120,120))
    d.text((x+4,y+1),f'film {f}'+('  HIT' if f in HITS else ''),font=f2,fill=(255,230,120) if f in HITS else (220,220,220))
    d.rectangle([x,y+16,x+TW-1,y+16+TH-1],outline=(70,70,80))
y=40+2*(TH+16)
for i,(f,name) in enumerate([(8944,'spear lands; he is at page (670,556) 41 up'),(9023,'rocket; he is at page (532,409) 56 up'),(9200,'uppercut, contact page (991,571) 140 up')]):
    x=i*BW; p=D+f'L-f00{f}.png'
    if os.path.exists(p):
        im=Image.open(p).convert('RGB').resize((BW,BH),Image.LANCZOS); out.paste(im,(x,y+16))
    else: d.text((x+180,y+140),'not rendered yet',font=f2,fill=(255,120,120))
    d.text((x+4,y+1),f'film {f}  whole frame at 1/4: {name}',font=f2,fill=(220,220,220))
    d.rectangle([x,y+16,x+BW-1,y+16+BH-1],outline=(70,70,80))
d.text((8,H-32),sys.argv[2] if len(sys.argv)>2 else '',font=f2,fill=(210,210,210))
d.text((8,H-16),sys.argv[3] if len(sys.argv)>3 else '',font=f2,fill=(210,210,210))
out.save(sys.argv[1]); print(out.size, out.size[0]*out.size[1]/1e6)
