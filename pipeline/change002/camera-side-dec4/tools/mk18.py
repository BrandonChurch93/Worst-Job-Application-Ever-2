from PIL import Image, ImageDraw, ImageFont
f2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
W,H=360,203
fr=(9790,9830,9838,9845,9858,9864,9870,9900,9935,9945,9960,9975)
S=Image.new('RGB',(4*W,66+3*(18+H)),(18,18,18)); d=ImageDraw.Draw(S)
d.text((6,4),'R18  DARK ROOM  film frames 9790 to 9975, FIRST PASS of the near side, NOT the sheet you ordered. Draft tier, local join cafc03cd (camera 762d1e94 + fight 698f8afa',font=f2,fill=(255,255,255))
d.text((6,24),'+ acting 2c9d104e + wreck f81fa9ff + boss 53bd084d), never pushed. Local trial rows, nothing pushed. WHOLE frames small, no real-size cuts on this one.',font=f2,fill=(255,255,255))
d.text((6,44),'wide 9790, 9830: eye south-east, -42 degrees. behind 9838 to 9858: eye south-west, -158 degrees, pillar 3 drawn. room 9864 to 9900: -97, pillar 3 drawn. rise from 9930: -72.',font=f2,fill=(255,255,255))
for i,f in enumerate(fr):
    x0,y0=(i%4)*W,66+(i//4)*(18+H)
    d.text((x0+4,y0+1),'%d whole frame'%f,font=f2,fill=(255,220,90))
    S.paste(Image.open('sd115/f%06d.png'%f).convert('RGB').resize((W,H),Image.LANCZOS),(x0,y0+18))
S.save('r18.png'); print(S.size,S.size[0]*S.size[1])
