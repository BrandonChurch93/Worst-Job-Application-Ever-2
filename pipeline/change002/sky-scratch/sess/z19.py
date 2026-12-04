from PIL import Image, ImageDraw, ImageFont
K='/tmp/sess/K/'
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
def L(n,f): return Image.open(f'{K}{n}-f{f}.png').convert('RGB')
def crop(n,f,box,s,how=Image.LANCZOS): return L(n,f).crop(box).resize((int((box[2]-box[0])*s),int((box[3]-box[1])*s)),how)
def sheet(name,head,rows,W=960):
    H=6+13*len(head)+sum(16+h for _,h in rows)
    im=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(im)
    for i,t in enumerate(head): d.text((6,4+i*13),t,fill=(235,235,235),font=F)
    y=6+13*len(head)
    for tiles,h in rows:
        x=0
        for label,img,col in tiles:
            d.text((x+6,y+2),label,fill=col,font=F); im.paste(img,(x,y+16)); x+=img.size[0]
        y+=16+h
    assert W*H<=1150000 and W<=1500,(W,H,W*H); im.save(f'/tmp/sess/{name}.png'); print(name,W,H,W*H)
WH=(235,235,235); YE=(255,210,90)

import sys
A,N,H0=sys.argv[1],sys.argv[2],'ykN'
sheet('sheet-z19a',
 ["SCRATCH DRAFT z19, sheet A of 5 (proof f). On local head 9c5c93a3, nothing committed. Preview 960. Film frame 9562 whole, full size.",
  "WITH the edge light above, WITHOUT below (the same draft with the edge light off: the pair differs by the edge light alone).",
  "Stacked: two tiles of 960 side by side would pass the 1500 px limit of a sheet."],
 [([("9562 WITH the edge light",L(A,9562),WH)],540),
  ([("9562 WITHOUT the edge light",L(N,9562),YE)],540)])
hb=(600,205,840,385); mb=(290,70,530,250)
sheet('sheet-z19b',
 ["SCRATCH DRAFT z19, sheet B of 5 (proof f). Film frame 9562, cuts at twice size (preview 960 doubled). Nothing committed.",
  "Left: him (x 600 to 840, y 205 to 385). Right: the machine's top (x 290 to 530, y 70 to 250). WITH the edge light above, WITHOUT below."],
 [([("9562 him, WITH",crop(A,9562,hb,2),WH),("9562 machine top, WITH",crop(A,9562,mb,2),WH)],360),
  ([("9562 him, WITHOUT",crop(N,9562,hb,2),YE),("9562 machine top, WITHOUT",crop(N,9562,mb,2),YE)],360)])
sheet('sheet-z19c',
 ["SCRATCH DRAFT z19, sheet C of 5 (proof f). Film frame 9569 whole (the second flash, behind the near column of smoke). Nothing committed.",
  "AFTER (this draft) above; BEFORE (the committed head 9c5c93a3) below."],
 [([("9569 AFTER, draft z19",L(A,9569),WH)],540),
  ([("9569 BEFORE, head 9c5c93a3",L(H0,9569),YE)],540)])
tb=(560,0,860,110); fb=(700,150,820,240)
sheet('sheet-z19d',
 ["SCRATCH DRAFT z19, sheet D of 5 (proof g and ask e). The stroke's top at twice size (x 560 to 860, y 0 to 110), draft left, committed head right.",
  "Bottom row: the foot at 2.5 times size (x 700 to 820, y 150 to 240) on 9562 to 9565, this draft. Nothing committed."],
 [([("9562 top, draft z19",crop(A,9562,tb,2),WH),("9562 top, head 9c5c93a3",crop(H0,9562,tb,2),YE)],220),
  ([("9563 top, draft z19",crop(A,9563,tb,2),WH),("9563 top, head 9c5c93a3",crop(H0,9563,tb,2),YE)],220),
  ([(f"{f} foot, draft z19",crop(A,f,fb,2.5),WH) for f in (9562,9563,9564,9565)],225)],W=1200)
h=lambda f:L(A,f).resize((480,270),Image.LANCZOS)
sheet('sheet-z19e',
 ["SCRATCH DRAFT z19, sheet E of 5. Film frames 9561 to 9566, every frame, each at 480 (half of preview 960). Nothing committed.",
  "9561 dark; 9562 the stroke, edge light full; 9563 half; 9564 a quarter; 9565, 9566 dark."],
 [([(f"{f}",h(f),WH) for f in (9561,9562,9563)],270),([(f"{f}",h(f),WH) for f in (9564,9565,9566)],270)],W=1440)
