# Before above, after below, at real size (1 px of the 1920 frame = 1 px here).
import sys, os
from PIL import Image, ImageDraw, ImageFont
D='/home/user/workspace/wja-scratch/c8/fight/b4/'
def font(n):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',):
        if os.path.exists(p): return ImageFont.truetype(p,n)
    return ImageFont.load_default()
F=font(13); FS=font(12)
def tag(d,x,y,s,f=F,fill=(255,255,255)):
    w=d.textlength(s,font=f); d.rectangle([x,y,x+w+6,y+f.size+4],fill=(0,0,0)); d.text((x+3,y+1),s,font=f,fill=fill)
def strip(out):
    cw,ch,head=247,189,16
    box=(780,335,780+cw,335+ch)
    im=Image.new('RGB',(cw*6,ch*4+head),(18,18,18)); d=ImageDraw.Draw(im)
    d.text((4,1),'C8-S9 fight, flurry 9180 to 9191, MY near lens (not the film\'s), real size. Rows 1, 3: BEFORE (dc9aa724). Rows 2, 4: AFTER (7c2d4b5a). * = contact',font=FS,fill=(255,255,255))
    hits={9180,9183,9186,9188,9190}
    for n,f in enumerate(range(9180,9192)):
        col,blk=n%6,n//6
        for k,t in enumerate(('H','A')):
            p=f'{D}{t}-f00{f}.png'; x,y=col*cw,head+(blk*2+k)*ch
            if os.path.exists(p): im.paste(Image.open(p).convert('RGB').crop(box),(x,y))
            else: d.text((x+40,y+80),'not drawn yet',font=F,fill=(255,120,120))
            tag(d,x+2,y+2,f"{f}{'*' if f in hits else ''} {'before' if k==0 else 'after'}",fill=(255,255,255) if k==0 else (255,230,120))
    for c in range(1,6): d.line([(c*cw,head),(c*cw,im.size[1])],fill=(18,18,18))
    for r in range(1,4): d.line([(0,head+r*ch),(im.size[0],head+r*ch)],fill=(18,18,18),width=2 if r==2 else 1)
    print(im.size, im.size[0]*im.size[1]/1e6); im.save(out)
def three(out,boxes,befores):
    cw,ch,head=480,380,16
    im=Image.new('RGB',(cw*3,ch*2+head),(18,18,18)); d=ImageDraw.Draw(im)
    d.text((4,1),'C8-S9 fight, 9200 (uppercut), 9219 (heel on the brow), 9551 (blast from both hands), MY near lens, real size. Above: BEFORE. Below: AFTER (7c2d4b5a)',font=FS,fill=(255,255,255))
    for n,f in enumerate((9200,9219,9551)):
        for k in range(2):
            p,lab=(befores[n] if k==0 else (f'{D}A-f00{f}.png',f'{f} after'))
            x,y=n*cw,head+k*ch
            if os.path.exists(p): im.paste(Image.open(p).convert('RGB').crop(boxes[n][k]),(x,y))
            else: d.text((x+160,y+180),'not drawn yet',font=F,fill=(255,120,120))
            tag(d,x+2,y+2,lab,fill=(255,255,255) if k==0 else (255,230,120))
    print(im.size, im.size[0]*im.size[1]/1e6); im.save(out)
if __name__=='__main__':
    if sys.argv[1]=='strip': strip(sys.argv[2])
