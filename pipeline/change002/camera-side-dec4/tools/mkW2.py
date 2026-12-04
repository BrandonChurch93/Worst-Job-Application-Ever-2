from PIL import Image, ImageDraw, ImageFont
bold = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
font = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
W,H=1400,60+18+300+18+256
im=Image.new('RGB',(W,H),(18,18,20)); d=ImageDraw.Draw(im)
d.text((6,4),'SHEET W2  THE WORD AT 10106 (the top view after the blast)  DARK ROOM  draft setting (2 steps a frame) beside FINAL (24 steps), shutter 180',font=bold(13),fill=(255,255,255))
d.text((6,24),'join 3f4fe0f2 plus my local near rows; nothing changed. Cuts round the word x 1010..1160, y 660..760, shown at three times real size (nearest pixel). Below: whole frames at 450 by 253.',font=font(12),fill=(210,210,210))
d.text((6,42),'MEASURED: the button moves 10 px right and 2 px down from 10105 to 10106 (the lens travels). Draft draws the word twice, 2.5 px apart; FINAL draws it 24 times over 5 px.',font=font(12),fill=(255,220,120))
items=[('sd143',10105,'10105 draft'),('sd143',10106,'10106 draft'),('sd144',10106,'10106 FINAL')]
for i,(s,f,t) in enumerate(items):
    a=Image.open(f'/tmp/k1/{s}/f0{f}.png').convert('RGB')
    x=10+i*465
    d.text((x,62),t+', word at 3 times real size',font=bold(12),fill=(255,220,120))
    im.paste(a.crop((1010,660,1160,760)).resize((450,300),Image.NEAREST),(x,78))
    d.text((x,78+300+2),t+' whole',font=bold(12),fill=(255,220,120))
    im.paste(a.resize((450,253),Image.LANCZOS),(x,78+300+18))
assert W*H<=1150000
im.save('/tmp/k1/sheetW2.png'); print(W,H,W*H)
