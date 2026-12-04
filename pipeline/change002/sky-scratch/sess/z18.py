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
sheet('sheet-z18a',
 ["SCRATCH DRAFT z18, sheet A of 3. On local head 9c5c93a3, nothing committed. Preview 960. Film frame 9562 whole, full size.",
  "WITH the edge light above, WITHOUT below (the same draft with the edge light off: the pair differs by the edge light alone).",
  "Stacked, not side by side: two tiles of 960 side by side would pass the 1500 px limit of a sheet."],
 [([("9562 WITH the edge light",L('yrJ',9562),WH)],540),
  ([("9562 WITHOUT the edge light",L('yrH0',9562),YE)],540)])
h=lambda f:L('yrJ',f).resize((480,270),Image.LANCZOS)
sheet('sheet-z18b',
 ["SCRATCH DRAFT z18, sheet B of 3. Film frames 9561 to 9566, every frame, each at 480 (half of preview 960). Nothing committed.",
  "9561 dark; 9562 the stroke, edge light full, pool and spikes at the foot; 9563 half; 9564 a quarter, no pool; 9565, 9566 dark, sparks from the foot."],
 [([(f"{f}",h(f),WH) for f in (9561,9562,9563)],270),([(f"{f}",h(f),WH) for f in (9564,9565,9566)],270)],W=1440)
fb=(700,160,820,220)
sheet('sheet-z18c',
 ["SCRATCH DRAFT z18, sheet C of 3. Film frame 9569 whole at 960 (the second flash): the stroke ends soft where the smoke takes it; the column glows from within.",
  "Below: BEFORE in yellow = committed head 9c5c93a3, 9569, the column (x 690..882, y 0..236); the same box AFTER on 9569 and 9570;",
  "then the foot (x 700..820, y 160..220): 9562 at 1.6 times with the head's 9562 foot in yellow; 9563 to 9566 at twice size."],
 [([("9569 whole, AFTER",L('ysJ',9569),WH)],540),
  ([("9569 BEFORE (head)",L('ykN',9569).crop((690,0,882,236)),YE),("9569 AFTER",L('ysJ',9569).crop((690,0,882,236)),WH),("9570 AFTER",L('ysJ',9570).crop((690,0,882,236)),WH),
    ("9562 foot x1.6, BEFORE (head)",crop('ykN',9562,(700,160,820,220),1.6),YE),("9562 foot x1.6",crop('yrJ',9562,(700,160,820,220),1.6),WH)],236),
  ([("9563 foot x2",crop('yrJ',9563,fb,2),WH),("9564 foot x2",crop('yrJ',9564,fb,2),WH),("9565 foot x2",crop('yrJ',9565,fb,2),WH),("9566 foot x2",crop('yrJ',9566,fb,2),WH)],120)])
