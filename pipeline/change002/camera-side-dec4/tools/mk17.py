from PIL import Image, ImageDraw, ImageFont
f2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
WW,WH,CW,CH=284,160,212,160
frames=(9870,9935,9945)
rows=(('sd112','BEFORE'),('sd113','(a) NEAR SIDE'),('sd114','(b) NO BUTTON'))
mid={('sd112',9870):(600,788),('sd112',9935):(900,472),('sd112',9945):(820,508),('sd113',9870):(1170,692),('sd113',9935):(985,466),('sd113',9945):(1095,472),('sd114',9870):(106,1000),('sd114',9935):(106,1000),('sd114',9945):(400,1000)}
H=86+3*(18+WH)
S=Image.new('RGB',(1500,H),(18,18,18)); d=ImageDraw.Draw(S)
W=(255,255,255)
d.text((6,4),'R17  DARK ROOM  film frames 9870, 9935, 9945 (the beam, rows room and rise), draft tier, local join cafc03cd (camera 762d1e94 + fight 698f8afa + acting 2c9d104e',font=f2,fill=W)
d.text((6,24),'+ wreck f81fa9ff + boss 53bd084d), never pushed. Rows (a) and (b) are local trials, nothing of them is pushed. Each cell: the WHOLE frame small (yellow box = the cut), then the cut at REAL SIZE.',font=f2,fill=W)
d.text((6,44),'BEFORE: lens on the far (north) side, 97 then 72 degrees round. (a): the same lens on the near (south) side, -97 then -72 degrees round; pillar 3 not drawn in row room.',font=f2,fill=W)
d.text((6,64),'(b): far side kept, lens on the arrow, 300 to 280 px tall, the rise lifts at once. At 9945 in (b) the lens is 59 degrees up and the end of the button is in the corner.',font=f2,fill=W)
for i,(dr,name) in enumerate(rows):
    y0=86+i*(18+WH)
    for c,f in enumerate(frames):
        im=Image.open('%s/f%06d.png'%(dr,f)).convert('RGB'); x0=c*500
        mx,my=mid[(dr,f)]; x=max(0,min(1920-CW,mx-CW//2)); y=max(0,min(1080-CH,my-CH//2))
        d.text((x0+4,y0+1),'%s %d whole | real size x %d..%d y %d..%d'%(name,f,x,x+CW,y,y+CH),font=f2,fill=(255,220,90))
        w=im.resize((WW,WH),Image.LANCZOS); k=WW/1920
        ImageDraw.Draw(w).rectangle((x*k,y*k,(x+CW)*k-1,(y+CH)*k-1),outline=(255,230,0))
        S.paste(w,(x0,y0+18)); S.paste(im.crop((x,y,x+CW,y+CH)),(x0+WW+2,y0+18))
S.save('r17.png'); print(S.size,S.size[0]*S.size[1])
