from PIL import Image, ImageDraw, ImageFont
K='/tmp/sess/K/'
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
def L(n,f): return Image.open(f'{K}{n}-f{f}.png').convert('RGB')
def crop(n,f,box,s): return L(n,f).crop(box).resize(((box[2]-box[0])*s,(box[3]-box[1])*s),Image.LANCZOS)
def sheet(name,head,rows):
    W=960; H=6+13*len(head)+sum(16+h for _,h in rows)
    im=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(im)
    for i,t in enumerate(head): d.text((6,4+i*13),t,fill=(235,235,235),font=F)
    y=6+13*len(head)
    for tiles,h in rows:
        x=0
        for label,img,col in tiles:
            d.text((x+6,y+2),label,fill=col,font=F); im.paste(img,(x,y+16)); x+=img.size[0]
        y+=16+h
    assert W*H<=1150000,(W,H,W*H); im.save(f'/tmp/sess/{name}.png'); print(name,W,H,W*H)
WH=(235,235,235); YE=(255,210,90)
sheet('sheet-z16a',
 ["SCRATCH DRAFT z16 (the Builder's 'z15'), sheet A of 3. On local head 9c5c93a3, nothing committed. Preview 960. Film frame 9562.",
  "The stroke now leans left and stands in open sky left of the near column; its foot is on the far ground. No second drawing over the smoke.",
  "Edge light: a 2 px cold line on edges that face the stroke, weaker with distance. No light on whole faces, no lift of the room.",
  "Foot: a small white core with four short spikes on 9562 only; a pale pool round it on 9562 and 9563; half the core on the second flash."],
 [([("9562 whole, AFTER",L('ynZ',9562),WH)],540),
  ([("9562 BEFORE: committed head 9c5c93a3, half size",L('ykN',9562).resize((480,270),Image.LANCZOS),YE),("9562 AFTER, the foot: x 700 to 820, y 150 to 217, four times",crop('ynZ',9562,(700,150,820,217),4),WH)],270)])
boxes=[('him',(600,205,840,385)),("the machine's top",(290,70,530,250)),('the far right plates',(720,360,960,540))]
sheet('sheet-z16b',
 ["SCRATCH DRAFT z16, sheet B of 3. Film frame 9562, preview 960, three pairs at twice size. LEFT = BEFORE, RIGHT = AFTER.",
  "BEFORE (yellow) is the committed head 9c5c93a3, drawn in the same session order. In these three boxes the pair differs by the edge light and the foot.",
  "Boxes: him x 600 to 840, y 205 to 385; the machine's top x 290 to 530, y 70 to 250; the far right plates x 720 to 960, y 360 to 540."],
 [([(f"{n}: BEFORE",crop('ykN',9562,b,2),YE),(f"{n}: AFTER",crop('ynZ',9562,b,2),WH)],360) for n,b in boxes])
box=(690,0,882,236)
r1=[(f"{f} after" if f>9562 else "9562 after",L('ynZ',f).crop(box),WH) for f in (9562,9563,9564,9565,9566)]
r2=[(f"{f} after",L('ynZ',f).crop(box),WH) for f in (9567,9568,9569,9570)]+[("9562 BEFORE (head)",L('ykN',9562).crop(box),YE)]
r3=[(f"{f} BEFORE (head)",L('ykN',f).crop(box),YE) for f in (9563,9564,9569,9570)]+[("9561 after (dark)",L('ynZ',9561).crop(box),WH)]
sheet('sheet-z16c',
 ["SCRATCH DRAFT z16, sheet C of 3. The stroke and the near column, film frames 9562 to 9570 as a row. Box x 690 to 882, y 0 to 236, real size, preview 960.",
  "AFTER: the stroke leans left and stands clear of the column on 9562 to 9564.",
  "On the second flash (9569, 9570) the lens has moved and the smoke covers the part it overlaps.",
  "BEFORE (yellow): committed head 9c5c93a3, where the stroke was drawn over the smoke's top and its foot ended in the air."],
 [(r1,236),(r2,236),(r3,236)])
