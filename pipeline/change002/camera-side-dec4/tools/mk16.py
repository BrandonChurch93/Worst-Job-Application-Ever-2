from PIL import Image, ImageDraw, ImageFont
f2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
CW,CH,WH=360,250,203
frames=(8868,8869,8884,8888)
mid={8868:(392,606),8869:(385,596),8884:(346,601),8888:(727,440)}
H=66+2*(18+WH)+18+CH
S=Image.new('RGB',(4*CW,H),(18,18,18)); d=ImageDraw.Draw(S)
d.text((6,4),'R16  DARK ROOM  film frames 8868 to 8888 (row split, the first 24 frames of round two), draft tier, local join 23b80ec9 (camera 1d9d53cb + fight 2dc7c1bb + acting 2c9d104e + wreck 1830147b), never pushed',font=f2,fill=(255,255,255))
d.text((6,24),'Row 1 BEFORE, row 2 AFTER: the WHOLE frames small (yellow box = the cut). Row 3: AFTER at REAL SIZE, 360 by 250 px of 1920 by 1080.',font=f2,fill=(255,255,255))
d.text((6,44),'BEFORE: aim (500, 480), eye 120 degrees round, 340 px tall. AFTER: aim (560, 520), eye 110 degrees round, 520 px tall. Field 56 degrees in both.',font=f2,fill=(255,255,255))
for i,(dr,name) in enumerate((('sd111','BEFORE'),('sd110','AFTER'))):
    y0=66+i*(18+WH)
    for c,f in enumerate(frames):
        im=Image.open('%s/f%06d.png'%(dr,f)).convert('RGB'); x0=c*CW
        d.text((x0+4,y0+1),'%s %d whole frame'%(name,f),font=f2,fill=(255,220,90))
        w=im.resize((CW,WH))
        if i==1:
            x,y=mid[f][0]-CW//2,mid[f][1]-CH//2; k=CW/1920; ImageDraw.Draw(w).rectangle((x*k,y*k,(x+CW)*k,(y+CH)*k),outline=(255,230,0))
        S.paste(w,(x0,y0+18)); d.line((x0,y0,x0,y0+18+WH),fill=(18,18,18),width=2)
y0=66+2*(18+WH)
for c,f in enumerate(frames):
    im=Image.open('sd110/f%06d.png'%f).convert('RGB'); x,y=mid[f][0]-CW//2,mid[f][1]-CH//2
    d.text((c*CW+4,y0+1),'AFTER %d real size x %d..%d y %d..%d'%(f,x,x+CW,y,y+CH),font=f2,fill=(255,220,90))
    S.paste(im.crop((x,y,x+CW,y+CH)),(c*CW,y0+18)); d.line((c*CW,y0,c*CW,H),fill=(18,18,18),width=2)
S.save('r16.png'); print(S.size,S.size[0]*S.size[1])
