from PIL import Image, ImageDraw, ImageFont
def font(n): return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',n)
def im(w,f): return Image.open(f'K/yh{w}-f{f}.png').convert('RGB')
f11=font(11); f12=font(12)
lines=['Draft, scratch, preview 960. STRIKE ON 9562 (taken at draft), second flash 9569, 9570. Top: film frame 9562 whole, AFTER.',
 'STRIKES: the far ground; the foot stands ON it at the far line (picture 760, 202), with a flat hard streak and a small hard core for the frames it burns. No ball.',
 'LIGHTS, from its own place, falling off with distance: his edge toward it, the machine\'s upper edges toward it, the far plates, the floor a little.',
 'The even lift of the whole room is off on this strike. NOT lit: the near smoke column (the arena helper\'s layer).']
top=8+len(lines)*17+4; H=top+540+24+270+24+250
s=Image.new('RGB',(960,H),(18,18,18)); d=ImageDraw.Draw(s)
for i,l in enumerate(lines):
    assert d.textlength(l,font=f11)<950,(i,d.textlength(l,font=f11)); d.text((6,6+i*17),l,font=f11,fill=(235,235,235))
s.paste(im('Y',9562),(0,top))
y=top+540
def lab(x,t,c=(235,235,235)): 
    assert d.textlength(t,font=f12)<1000; d.text((x+4,y+5),t,font=f12,fill=c)
lab(0,'9562 BEFORE: draft z13b (no rim, even lift), whole at half size',(255,220,120)); lab(480,'9562 after: the foot, x2'); lab(720,'9562 after: him, x2')
s.paste(im('P',9562).resize((480,270),Image.LANCZOS),(0,y+24))
s.paste(im('Y',9562).crop((700,140,820,275)).resize((240,270),Image.LANCZOS),(480,y+24))
s.paste(im('Y',9562).crop((640,185,760,320)).resize((240,270),Image.LANCZOS),(720,y+24))
y+=24+270
for i,(w,f,t) in enumerate((('Y',9563,'9563 after (box x 640 to 960, y 0 to 250)'),('Y',9564,'9564 after'),('Y',9569,'9569 after, second flash 1'))):
    lab(i*320,t); s.paste(im(w,f).crop((640,0,960,250)),(i*320,y+24))
s.save('sheet-z14.png'); print(s.size,s.size[0]*s.size[1])
