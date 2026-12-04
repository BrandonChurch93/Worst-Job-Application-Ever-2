from PIL import Image, ImageDraw, ImageFont
f2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
CW,CH=370,520; SW,SH=185,104
frames=(8866,8867,8868,8869)
cuts={8866:(310,420),8867:(310,420),8868:(40,440),8869:(40,440)}
H=66+18+SH+18+CH
S=Image.new('RGB',(4*CW,H),(18,18,18)); d=ImageDraw.Draw(S)
d.text((6,4),'R13  DARK ROOM  film frames 8866 to 8869, draft tier, local join c4fc9e55 (camera b7654e15 + fight 2dc7c1bb + acting 98c4e5a3), never pushed',font=f2,fill=(255,255,255))
d.text((6,24),'Strip: the WHOLE frames small, BEFORE (left four) and AFTER the arrowAt commit (right four; yellow box = the cut below).',font=f2,fill=(255,255,255))
d.text((6,44),'Below: AFTER at REAL SIZE, a cut of 370 by 520 px of the 1920 by 1080 frame. The lens cuts at 8868 (row split) in both.',font=f2,fill=(255,255,255))
for i,(dr,name) in enumerate((('sd104','BEFORE'),('sd105','AFTER'))):
    for c,f in enumerate(frames):
        im=Image.open('%s/f%06d.png'%(dr,f)).convert('RGB')
        x0=(i*4+c)*SW
        d.text((x0+4,67),'%s %d'%(name,f),font=f2,fill=(255,220,90))
        w=im.resize((SW,SH))
        if i==1:
            x,y=cuts[f]; k=SW/1920; ImageDraw.Draw(w).rectangle((x*k,y*k,(x+CW)*k,(y+CH)*k),outline=(255,230,0))
        S.paste(w,(x0,84))
        d.line((x0,66,x0,84+SH),fill=(18,18,18),width=2)
y0=84+SH
for c,f in enumerate(frames):
    im=Image.open('sd105/f%06d.png'%f).convert('RGB'); x,y=cuts[f]
    d.text((c*CW+6,y0+2),'AFTER %d  real size  x %d..%d  y %d..%d'%(f,x,x+CW,y,y+CH),font=f2,fill=(255,220,90))
    S.paste(im.crop((x,y,x+CW,y+CH)),(c*CW,y0+18))
    d.line((c*CW,y0,c*CW,H),fill=(18,18,18),width=2)
S.save('r13.png'); print(S.size,S.size[0]*S.size[1])
