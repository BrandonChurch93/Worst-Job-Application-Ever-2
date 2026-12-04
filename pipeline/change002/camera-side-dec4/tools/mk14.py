from PIL import Image, ImageDraw, ImageFont
f2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
CW,CH,WH=246,380,138
X,Y=1674,290
frames=(8181,8182,8183)
H=66+18+WH+CH
S=Image.new('RGB',(6*CW,H),(18,18,18)); d=ImageDraw.Draw(S)
d.text((6,4),'R14  DARK ROOM  film frames 8181 to 8183 (row hit1), draft tier, local join 23b80ec9 (camera b7654e15 + fight 2dc7c1bb + acting 2c9d104e + wreck 1830147b), never pushed',font=f2,fill=(255,255,255))
d.text((6,24),'Left three BEFORE, right three AFTER (pillar.3 added to the row\'s list of things not drawn; its stump follows by the wreck helper\'s 1830147b).',font=f2,fill=(255,255,255))
d.text((6,44),'Each cell: the WHOLE frame small (yellow box = the cut), under it the right edge at REAL SIZE, x %d..1920, y %d..%d.'%(X,Y,Y+CH),font=f2,fill=(255,255,255))
for i,(dr,name) in enumerate((('sd106','BEFORE'),('sd107','AFTER'))):
    for c,f in enumerate(frames):
        im=Image.open('%s/f%06d.png'%(dr,f)).convert('RGB'); x0=(i*3+c)*CW
        d.text((x0+4,67),'%s %d'%(name,f),font=f2,fill=(255,220,90))
        w=im.resize((CW,WH)); k=CW/1920; ImageDraw.Draw(w).rectangle((X*k,Y*k,CW-1,(Y+CH)*k),outline=(255,230,0))
        S.paste(w,(x0,84)); S.paste(im.crop((X,Y,1920,Y+CH)),(x0,84+WH))
        d.line((x0,66,x0,H),fill=(18,18,18),width=2)
S.save('r14.png'); print(S.size,S.size[0]*S.size[1])
