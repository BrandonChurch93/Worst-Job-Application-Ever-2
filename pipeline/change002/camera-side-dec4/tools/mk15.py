from PIL import Image, ImageDraw, ImageFont
f2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
CW,CH,WH=480,410,270
X,Y=170,250
frames=(9700,9740,9755)
H=66+18+WH+18+CH
S=Image.new('RGB',(3*CW,H),(18,18,18)); d=ImageDraw.Draw(S)
d.text((6,4),'R15  DARK ROOM  film frames 9700, 9740, 9755 (the charge), draft tier, local join 23b80ec9 (camera b7654e15 + fight 2dc7c1bb + acting 2c9d104e + wreck 1830147b)',font=f2,fill=(255,255,255))
d.text((6,24),'TRIAL lens, local only, never committed: row face, eye az -72 to -75, el 13, tall 175 to 160, fov 53 to 49; pane.0, pane.1, pillar.3 not drawn. The acting helper\'s new charge pose.',font=f2,fill=(255,255,255))
d.text((6,44),'Top: the WHOLE frames small (yellow box = the cut). Below: the hands and the ball at REAL SIZE, x %d..%d, y %d..%d of 1920 by 1080.'%(X,X+CW,Y,Y+CH),font=f2,fill=(255,255,255))
for c,f in enumerate(frames):
    im=Image.open('sd108/f%06d.png'%f).convert('RGB'); x0=c*CW
    d.text((x0+4,67),'%d whole frame'%f,font=f2,fill=(255,220,90))
    w=im.resize((CW,WH)); k=CW/1920; ImageDraw.Draw(w).rectangle((X*k,Y*k,(X+CW)*k,(Y+CH)*k),outline=(255,230,0))
    S.paste(w,(x0,84))
    d.text((x0+4,84+WH+1),'%d real size'%f,font=f2,fill=(255,220,90))
    S.paste(im.crop((X,Y,X+CW,Y+CH)),(x0,84+WH+18))
    d.line((x0,66,x0,H),fill=(18,18,18),width=2)
S.save('r15.png'); print(S.size,S.size[0]*S.size[1])
