from PIL import Image, ImageDraw, ImageFont
import os, sys
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
W,H,L=290,163,20
tiles=[
 ('vQ-f7700','7700 a quarter (as committed)'),('vQ-f7819','7819 if a quarter were held on'),('vQ-f7954','7954 if a quarter were held on'),('vN-f7620','7620 my dimming OFF: button still black'),('j3-f8226','8226 AFTER: no bolt in frame'),
 ('vD-f7700','7700 if at 0.42'),('vD-f7819','7819 at 0.42 (as committed)'),('vD-f7954','7954 at 0.42 (as committed)'),('j3-f8928','8928 AFTER: strike at left edge'),('j3-f9120','9120 AFTER: leaves by the corner'),
 ('t1-f9250','9250 BEFORE (3091a720)'),('j3-f9250off','9250 AFTER, plates OFF'),('j3-f9250','9250 AFTER, plates on'),('t1-f8258','8258 BEFORE (3091a720)'),('j3-f8258','8258 AFTER'),
 ('t1-f9398','9398 BEFORE (3091a720)'),('j3-f9398','9398 AFTER'),('j3-f9055','9055 AFTER'),('j3-f9190','9190 AFTER'),('j3-f9587','9587 AFTER'),
]
cols=5; rows=4
im=Image.new('RGB',(cols*W,rows*(H+L)),(12,12,14)); d=ImageDraw.Draw(im)
for i,(n,lab) in enumerate(tiles):
    p='/tmp/sess/K/%s.png'%n
    x=(i%cols)*W; y=(i//cols)*(H+L)
    if os.path.exists(p):
        im.paste(Image.open(p).convert('RGB').resize((W,H),Image.LANCZOS),(x,y+L))
    else: print('MISSING',n)
    d.text((x+4,y+3),lab,fill=(235,235,235),font=F)
im.save('/tmp/sess/send/r2-ruling618.png')
print(im.size, im.size[0]*im.size[1]/1e6)
