from PIL import Image, ImageDraw, ImageFont
import stumpgap
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); B=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); S=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
CW=340; FW,FH=320,180; G=6; W=G+2*(CW+G)+FW+G
head=[(B,"DARK ROOM. DRAFT SCRATCH, not committed, not pushed. Two frames at the REVIEW tier (8 samples) beside DRAFT (2 samples)."),
(F,"Join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + my scratch lens A9 + the wiring line. Lengths on, 960x540 preview."),
(F,"Review frames: chain c155, 18:16Z to 18:19Z Dec 2, fight trial 4 (md5 294204d6), each frame alone, the first of its own session."),
(F,"Draft frames: 9065 from chain c150 (trial 4); 9047 from chain c149 (trial 3; STATED by the fight helper: they differ on 9063 to 9065 only)."),
(F,"Cuts at real size; the whole review frame small at the right, the cut boxed. Green: my outline of the stump, traced by eye on the draft."),
(F,"Gap = stump outline to the nearest part of him that shows (he hidden and drawn again; counted over 8, 24, 48 of 255). RECKONED, the stump being by eye.")]
HH=8+len(head)*16+4
rows=[(9631,(240,110,580,360),'sd1013/none-f009631.png','sd1017/none-f009631.png',('DRAFT: gap 36 px at (428, 256), the doubled edge; solid 50',),('REVIEW: gap 34 px at (426, 257); 35 over 24; 38 over 48',)),
      (9613,(134,190,474,430),'pf/H-a/P-f009613.png','sd1018/none-f009613.png',('DRAFT: two outlines of the card and of the fist',),('REVIEW: one soft smear, no second outline',))]
RH=[r[1][3]-r[1][1]+16+16 for r in rows]
im=Image.new('RGB',(W,HH+sum(RH)+4),(18,18,18)); d=ImageDraw.Draw(im); y=6
for f,t in head:
    assert d.textlength(t,font=f)<W-12,(t,d.textlength(t,font=f)); d.text((6,y),t,font=f,fill=(240,240,240)); y+=16
yy=HH
for (f,box,dp,rp,cd,cr),rh in zip(rows,RH):
    ch=box[3]-box[1]
    for i,(p,nm,cap) in enumerate(((dp,'DRAFT',cd),(rp,'REVIEW',cr))):
        a=Image.open(p).convert('RGB')
        if f==9631:
            q=stumpgap.P[f]; ImageDraw.Draw(a).line(q+[q[0]],fill=(0,255,0),width=1)
        x=G+i*(CW+G); d.text((x+1,yy+1),f'{nm}: film {f-566} (played {f}), x {box[0]} to {box[2]}, y {box[1]} to {box[3]}',font=S,fill=(255,220,120)); im.paste(a.crop(box),(x,yy+16))
        for k,t in enumerate(cap):
            assert d.textlength(t,font=S)<CW+4,(t,d.textlength(t,font=S)); d.text((x+1,yy+16+ch+2),t,font=S,fill=(225,225,225))
    a=Image.open(rp).convert('RGB'); ImageDraw.Draw(a).rectangle(box,outline=(255,220,120),width=3)
    x=G+2*(CW+G); d.text((x+1,yy+1),f'REVIEW: whole frame {f-566}, the cut boxed',font=S,fill=(255,220,120)); im.paste(a.resize((FW,FH),Image.LANCZOS),(x,yy+16))
    yy+=rh
im.save('camera-review-tier-9065-9047.png'); print(im.size, im.size[0]*im.size[1]/1e6)
