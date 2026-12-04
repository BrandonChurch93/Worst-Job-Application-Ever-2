from PIL import Image, ImageDraw, ImageFont
import os
W7='/tmp/cc_w7/out/work/'; S='/tmp/cc_s95/out/work/'
old=[('037-boss.unfold.1-0.png','frames 8518 to 8545'),('038-boss.unfold.1-1.png','frames 8546 to 8589'),('039-boss.unfold.1-2.png','frames 8590 to 8664')]
new=[('037-boss.unfold.1-0.png','frames 8518 to 8600'),('038-boss.unfold.1-1.png','frames 8601 to 8664')]
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
fb=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',19)
G=(58,62,70)
cw,ch=660,104
sheet=Image.new('RGB',(2*cw+60,60+3*(ch+34)+50+3*(60+34)+50),(18,19,22))
d=ImageDraw.Draw(sheet)
d.text((20,10),'LINE 7. BEFORE: 91e79041, three phrases',font=fb,fill=(235,235,235))
d.text((cw+40,10),'AFTER: the draft, two phrases, uncommitted',font=fb,fill=(235,235,235))
d.text((20,34),'Panels as the tool drew them, cut from its pictures and laid on a flat grey: not film frames. Frames are of the film at 91e79041.',font=f,fill=(190,190,190))
def tile(path,box,size):
    im=Image.open(path).convert('RGBA').crop(box)
    g=Image.new('RGBA',im.size,G+(255,)); g.alpha_composite(im); return g.convert('RGB')
y=64
d.text((20,y),'at 1920 by 1080, cut 660 by 104 at x 630, y 965, one to one',font=f,fill=(160,200,255)); y+=26
for i in range(3):
    p,t=old[i]; sheet.paste(tile(W7+'captions/'+p,(630,965,1290,1069),None),(20,y)); d.text((24,y+ch+4),t,font=f,fill=(235,235,235))
    if i<2:
        p,t=new[i]; sheet.paste(tile(S+'captions/'+p,(630,965,1290,1069),None),(cw+40,y)); d.text((cw+44,y+ch+4),t,font=f,fill=(235,235,235))
    y+=ch+34
d.text((20,y),'at 960 by 540, cut 660 by 60 at x 150, y 478, one to one',font=f,fill=(160,200,255)); y+=26
for i in range(3):
    p,t=old[i]; sheet.paste(tile(W7+'captions-960x540/'+p,(150,478,810,538),None),(20,y)); d.text((24,y+64),t,font=f,fill=(235,235,235))
    if i<2:
        p,t=new[i]; sheet.paste(tile(S+'captions-960x540/'+p,(150,478,810,538),None),(cw+40,y)); d.text((cw+44,y+64),t,font=f,fill=(235,235,235))
    y+=60+34
sheet=sheet.crop((0,0,sheet.width,y+6))
sheet.save('/tmp/sess/z44-line7-screen.png'); print(sheet.size, sheet.width*sheet.height/1e6, os.path.getsize('/tmp/sess/z44-line7-screen.png'))
