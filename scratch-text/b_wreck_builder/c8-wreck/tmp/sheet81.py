from PIL import Image, ImageDraw, ImageFont
F=lambda s,b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),s)
TW=576; box=(0,216,960,540); TH=round(TW*324/960)
tiles=[(8232,'8232: wall 200 page px from the feet'),(8236,'8236: wall 400 px out'),(8240,'8240: wall 600 px out, 22 short of him'),(8241,'8241: wall at him; slab pieces begin to rise'),(8242,'8242: he is lifted'),(8244,'8244: he flies'),(8247,'8247: he lands')]
heads=["Sheet 81s: the slam's floor through the camera's trial 10 lens, boss's slam puffs off. Draft, 960 by 540. Each tile: film y 216 to 540 of the frame, at 0.6.",
       "Slam tree 730adf04 on 7b4c3150 (slam 8217, feet land 8229, wall at him 8240.6). NOT cb4be3a6: the join has no such lens; no px count against the join on this sheet.",
       "New since 79s: tipped plates as solid wedges; slab he lay on in 3 pieces; the glowing ball (slam crack knotted by his rests) cut out. Submit button: not in this view."]
top=6+13*len(heads); rows=4
S=Image.new('RGB',(TW*2,top+rows*TH),(18,18,20)); d=ImageDraw.Draw(S)
for i,h in enumerate(heads): d.text((6,3+13*i),h,font=F(10),fill=(235,235,235))
def lab(x,y,t):
    w=int(d.textlength(t,font=F(11)))+8; d.rectangle((x,y,x+w,y+15),fill=(0,0,0)); d.text((x+4,y+1),t,font=F(11),fill=(255,255,0))
for i,(f,t) in enumerate(tiles):
    x,y=(i%2)*TW,top+(i//2)*TH
    im=Image.open(f's47/l10s/f{f}.png').convert('RGB').crop(box).resize((TW,TH),Image.LANCZOS); S.paste(im,(x,y)); lab(x,y,t+'. Draft.')
x,y=TW,top+3*TH
b2=(548,286,548+192,286+65)
im=Image.open('s47/l10s/f8244.png').convert('RGB').crop(b2).resize((TW,TH),Image.NEAREST); S.paste(im,(x,y)); lab(x,y,'8244 at 3 times, film x 548-740, y 286-351: the slab he lay on, 3 pieces. Draft.')
S.save('sheet-81s.png'); print(S.size, S.size[0]*S.size[1]/1e6)
