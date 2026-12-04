import numpy as np
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); B=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); S=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
FW,FH=340,191; CW,CH=340,240; G=6; W=G+4*(FW+G); CUT=(200,285)
head=[(B,"DARK ROOM. DRAFT SCRATCH, not committed, not pushed. The acting helper's crater patch (md5 203a8d09) on the camera's lenses: BEFORE beside AFTER."),
(F,"Join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + my scratch lens A9 + the wiring line + fight trial 4 (md5 294204d6). Lengths on, 960x540, draft tier."),
(F,"Chain c154, drawn 18:02Z to 18:12Z Dec 2: one session a side, the same 15 frames in the same order, both begun on played 9103. Counts: px differing by more than 8 of 255 at 960."),
(F,"Top and middle: whole frames small. Bottom: real size, x 200 to 540, y 285 to 525 of the 960 frame (boxed on the frame above)."),
(F,"0 px before to after on file 8760, 8800, 8867, 9667 (ARMS), 10250, 10310, 10370. Film 9060 to 9065: 12,282; 16,834; 21,351; 26,462; 29,117; 30,662 px.")]
HH=8+len(head)*16+4; R1=FH+16; R3=CH+16+14
im=Image.new('RGB',(W,HH+2*R1+R3+4),(18,18,18)); d=ImageDraw.Draw(im); y=6
for f,t in head:
    assert d.textlength(t,font=f)<W-12,(t,d.textlength(t,font=f)); d.text((6,y),t,font=f,fill=(240,240,240)); y+=16
g=lambda s,f: Image.open(f'pf/K-{s}/P-f{f:06d}.png').convert('RGB')
rows=[[('before',9433,'BEFORE = AFTER (0 px): file 8867 (played 9433)',0),('before',9434,'BEFORE: file 8868 (played 9434), A1 first frame',0),('after',9434,'AFTER: file 8868 (played 9434): 22,314 px',0),('before',13148,'BEFORE: file 9666 (played 13148)',0)],
      [('before',9629,'BEFORE: film 9063 (played 9629), A9',1),('after',9629,'AFTER: film 9063 (played 9629): 26,462 px',1),('after',13148,'AFTER: file 9666 (played 13148): 2,883 px',0),('after',13149,'BEFORE = AFTER (0 px): file 9667, ARMS (13149)',0)]]
for j,r in enumerate(rows):
    for i,(s,f,t,box) in enumerate(r):
        a=g(s,f)
        if box: ImageDraw.Draw(a).rectangle((CUT[0],CUT[1],CUT[0]+CW,CUT[1]+CH),outline=(255,220,120),width=3)
        x=G+i*(FW+G); assert d.textlength(t,font=S)<FW,t; d.text((x+1,HH+j*R1+1),t,font=S,fill=(255,220,120)); im.paste(a.resize((FW,FH),Image.LANCZOS),(x,HH+j*R1+16))
for i,(s,f,t) in enumerate((('before',9629,'BEFORE, real size: film 9063 (played 9629)'),('after',9629,'AFTER, real size: film 9063 (played 9629)'),('before',9631,'BEFORE, real size: film 9065 (played 9631)'),('after',9631,'AFTER, real size: film 9065 (played 9631)'))):
    x=G+i*(FW+G); d.text((x+1,HH+2*R1+1),t,font=S,fill=(255,220,120)); im.paste(g(s,f).crop((CUT[0],CUT[1],CUT[0]+CW,CUT[1]+CH)),(x,HH+2*R1+16))
im.save('camera-crater-patch-before-after-c154.png'); print(im.size, im.size[0]*im.size[1]/1e6)
a=np.asarray(g('before',9629)).astype(int); b=np.asarray(g('after',9629)).astype(int); D=np.abs(a-b).max(axis=2)>8
print('slab box changed', int(D[314:347,389:439].sum()), 'of', 33*50)
