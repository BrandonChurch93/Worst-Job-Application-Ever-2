from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f1=ImageFont.truetype(FB,13); f2=ImageFont.truetype(F,12); fh=ImageFont.truetype(F,13)
W=1320; head0=[
"5688 WITH THE BALL WHOLE (lobby move, a TRIAL, not committed), and the 6906 pair. Film frames written under each tile.",
"Row 1: frame 5688 whole, FINAL setting (24 samples), at 0.343 of real size. Left as it stands (feb6a5e6 + spread): the ball is cut by the lower frame edge. Right the trial (aim mend + lobby move).",
"Trial: the table-lobby shot (5688 to 5706) opens further back and lower so that the ball is whole (middle 1087, 887, radius 141 px) and pushes in, one eased move, to the place it has now by 5706. The cut stays on 5688.",
"Row 2: real size. Left the trial's ball. Middle and right 6906 at the DRAFT setting, as it stands and with the arrow's shadow casting switched off (scratch copy): 68 px of the frame differ by more than 8 of 255."]
import textwrap
head=[]
for l in head0:
    cur=''
    for w in l.split(' '):
        if fh.getlength(cur+' '+w)>W-10: head.append(cur); cur=w
        else: cur=(cur+' '+w).strip()
    head.append(cur)
HEAD=6+17*len(head); LH=34; h1=370; h2=300
S=Image.new('RGB',(W,HEAD+h1+LH+h2+LH),(18,18,18)); d=ImageDraw.Draw(S)
for i,l in enumerate(head): d.text((4,4+i*17),l,font=fh,fill=(230,230,230))
y=HEAD
for i,(p,l1,l2,col) in enumerate([('/tmp/d-f/ab-15.50.png','5688 table-lobby, AS IT STANDS, whole frame','ball r 215 px, a third of it under the frame edge',(255,170,150)),('/tmp/a2-f/ab-15.50.png','5688 table-lobby, TRIAL (aim mend + lobby move), whole frame','ball whole, r 141 px',(170,255,170))]):
    im=Image.open(p).convert('RGB').resize((658,370),Image.LANCZOS); S.paste(im,(i*660+1,y))
    d.text((i*660+4,y+h1+2),l1,font=f1,fill=col); d.text((i*660+4,y+h1+17),l2,font=f2,fill=col)
y+=h1+LH; x=1
for p,cx,cy,w,l1,l2,col in [('/tmp/a2-f/ab-15.50.png',1087,887,320,'5688 TRIAL, the ball, real size, FINAL','the dents are his beads of sweat',(170,255,170)),('/tmp/e-d/ab-35.80.png',1119,575,497,'6906 stand, AS IT STANDS, real size, DRAFT','the dark shape with two screw heads behind the arrow',(255,170,150)),('/tmp/sh-d/ab-35.80.png',1119,575,497,'6906 stand, HIS SHADOW OFF (scratch), real size, DRAFT','the dark shape is still there: it is not his shadow',(170,220,255))]:
    im=Image.open(p).convert('RGB'); x0=cx-w//2; y0=min(cy-h2//2, im.height-h2)
    S.paste(im.crop((x0,y0,x0+w,y0+h2)),(x,y)); d.text((x+3,y+h2+2),l1,font=f1,fill=col); d.text((x+3,y+h2+17),l2,font=f2,fill=col); x+=w+2
S.save('/tmp/sheet-lobby.png'); print(S.size,S.size[0]*S.size[1])
