import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
F=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
def sheet(out, head, rows, tw=480, th=270, lab=15):
    W=960; hh=6+14*len(head)+4; g=W-2*tw
    H=hh+len(rows)*(th+lab)
    im=Image.new('RGB',(W,H),(18,18,20)); d=ImageDraw.Draw(im)
    for i,l in enumerate(head): d.text((6,4+14*i),l,font=F(11),fill=(255,190,90) if l.startswith('PLAIN') else (235,235,235))
    for r,(left,right,ll,rl) in enumerate(rows):
        y=hh+r*(th+lab)
        for c,(p,l) in enumerate(((left,ll),(right,rl))):
            if p.endswith('.png'): im.paste(Image.open(p).convert('RGB').resize((tw,th),Image.LANCZOS),(c*(tw+g),y))
            else:
                for k,t in enumerate(p.split('|')): d.text((c*(tw+g)+14,y+70+16*k),t,font=F(12),fill=(235,235,235))
            d.text((c*(tw+g)+4,y+th+1),l,font=F(11),fill=(220,220,220) if c==0 else (255,190,90))
        if g==0: d.line([(tw,y),(tw,y+th)],fill=(18,18,20),width=2)
    im.save(out); print(out, im.size, im.size[0]*im.size[1])
K='/tmp/sess/K/'
if sys.argv[1]=='A':
    sheet('z36-row89-wayA.png',[
     'z36 ROW 89, way A, "the letter alone". Scratch, film only, uncommitted. No card. The sheet moved toward the middle (page x 380 to 1188),',
     'the block at rest beside it (x 1205 to 1600, centred on the sheet\'s height), the button under. Every word from the copy as it stands.',
     'Left: today, a clean copy of the join cb4be3a6. Right: way A, a copy of the join with the scratch patch (not a clean copy).',
     'Preview draft 960x540 shown at 464, each side one fresh session, ascending. Timed as today: the hold of row 88 is not in these.',
     'PLAIN WORDS: on 11052 with the view as it is, the block is cut by the right edge and the arrow is out of the picture (row 3).',
     'PLAIN WORDS: row 4 moves the view\'s x from 960 to 1240 (one more scratch number): mark, block and arrow are in; the print\'s left is cut more than today.'],
     [(K+'zx15-f10629.png',K+'wA1-f10629.png','today 10629: the letter landed, the card is in','way A 10629: the letter landed'),
      (K+'zx17-f10860.png',K+'wA2-f10860.png','today 10860: the block at rest, the count done','way A 10860: the block at rest (no count left to do)'),
      (K+'zx18-f11052.png',K+'wA3-f11052.png','today 11052: the closest view','way A 11052: the closest view, view x 960 as today'),
      ('Row 4 has no tile of today:|the view of today is the tile above.||The tile at right is way A at 11052|with the view\'s x at 1240 in place of 960.|The zoom (1.5) and the view\'s y (720) are as today.',K+'wAv0-f11052.png','','way A 11052: the closest view, view x 1240')], 464, 261, 14)
else:
    sheet('z37-row89-wayB.png',[
     'z37 ROW 89, way B, "the wait stays". Scratch, film only, uncommitted. A small wait panel stands in the card\'s box (page x 984 to 1792,',
     'y 296 to 618) and stays lit: label, counter and the line under it, every word from the copy as it stands. Nothing else is moved.',
     'Left: today, a clean copy of the join cb4be3a6. Right: way B, a copy of the join with the scratch patch (not a clean copy).',
     'Preview draft 960x540 shown at 480, each side one fresh session, ascending. Timed as today: the hold of row 88 is not in these.',
     'PLAIN WORDS: after the spin the panel truly reads "0-0 business months", not "6-8 business months". If the line he likes is 6-8, way B',
     'does not show it unless the spin is cut or the reading is set back (not built). How the big panel becomes the small one is not built:',
     'in these stills the big panel sinks as today and the small one rises where the card rose. On 11052 the reading is cut by the right edge.'],
     [(K+'zx15-f10629.png',K+'wB1-f10629.png','today 10629: the letter landed, the card is in','way B 10629: the letter landed, the small panel is in'),
      (K+'zx17-f10860.png',K+'wB2-f10860.png','today 10860: the block at rest, the count done','way B 10860: the block at rest (no count left to do)'),
      (K+'zx18-f11052.png',K+'wB3-f11052.png','today 11052: the closest view','way B 11052: the closest view')])

def big(out, head, top, bottom, tl, bl):
    hh=6+14*len(head)+4; H=hh+2*(540+15)
    im=Image.new('RGB',(960,H),(18,18,20)); d=ImageDraw.Draw(im)
    for i,l in enumerate(head): d.text((6,4+14*i),l,font=F(11),fill=(235,235,235))
    for k,(p,l,c) in enumerate(((top,tl,(255,190,90)),(bottom,bl,(220,220,220)))):
        y=hh+k*555; im.paste(Image.open(p).convert('RGB'),(0,y)); d.text((4,y+541),l,font=F(11),fill=c)
    im.save(out); print(out, im.size, im.size[0]*im.size[1])
if sys.argv[1]=='A':
    big('z38-row89-wayA-960.png',['z38 ROW 89, way A, "the letter alone": frame 10860 whole at 960 (top) and the page as it is today (bottom).','Scratch, film only. Way A: copy of the join cb4be3a6 with the scratch patch. Today: a clean copy of the join. Preview draft, fresh session, ascending.'],K+'wA2-f10860.png',K+'zx17-f10860.png','way A 10860','today 10860')
else:
    big('z39-row89-wayB-960.png',['z39 ROW 89, way B, "the wait stays": frame 10860 whole at 960 (top) and the page as it is today (bottom).','Scratch, film only. Way B: copy of the join cb4be3a6 with the scratch patch. Today: a clean copy of the join. Preview draft, fresh session, ascending.'],K+'wB2-f10860.png',K+'zx17-f10860.png','way B 10860: the panel reads "0-0 business months" after the spin','today 10860')
