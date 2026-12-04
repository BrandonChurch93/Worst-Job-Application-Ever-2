from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
def crop(t,box,w):
    a=Image.open(f'K/{t}-f9562.png').convert('RGB').crop(box); return a.resize((w,round(w*a.height/a.width)),Image.NEAREST)
cols=[('zhA','commit 9d78fd1f, draft (2 samples)'),('ztreviewA','commit 9d78fd1f, review (8 samples)'),('zwA','legs take no band, draft (2)'),('zwrA','legs take no band, review (8)')]
w=320; g=8
rows=[((60,400,220,560),'frame 9562, 960 px picture, x 60..220, y 400..560 (the near leg, called the near gun before)'),((420,300,600,540),'frame 9562, x 420..600, y 300..540 (the leg before the far plates)')]
hs=[w, round(w*240/180)]
S=Image.new('RGB',(4*w+3*g, sum(hs)+2*40+g),(16,16,16)); d=ImageDraw.Draw(S); y=0
for (box,lab),h in zip(rows,hs):
    d.text((4,y+2),lab,font=F,fill=(235,235,235))
    for i,(t,l) in enumerate(cols):
        d.text((i*(w+g)+4,y+21),l,font=F,fill=(200,200,200)); S.paste(crop(t,box,w),(i*(w+g),y+40))
    y+=h+40+g
S.save('sheet-z24b.png'); print(S.size,S.size[0]*S.size[1]/1e6)
