from PIL import Image, ImageDraw, ImageFont
F=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
fr=list(range(10469,10641,4)); assert len(fr)==43
W=960; cols=6; tw,th=160,90; lab=13; head=50
rows=(len(fr)+cols-1)//cols
cw=64; per=15; crow=(len(fr)+per-1)//per; ch=cw+12
H=head+rows*(th+lab)+14+crow*ch+4
im=Image.new('RGB',(W,H),(18,18,20)); d=ImageDraw.Draw(im)
d.text((6,4),'z35 ROW 88, the pause: scratch number at 68. Every fourth frame 10469 to 10637 (43 tiles), preview draft 960x540.',font=F(12),fill=(235,235,235))
d.text((6,19),'Drawn on a copy of the join cb4be3a6 with the scratch patch laid in (not a clean copy), one fresh session, ascending.',font=F(12),fill=(235,235,235))
d.text((6,34),'Orange number: one of the 68 added frames (10557 to 10624). Below: his box x 725 to 789, y 388 to 452, 1 to 1.',font=F(12),fill=(255,170,60))
for i,f in enumerate(fr):
    a=Image.open(f'C88/f{f}.png').convert('RGB')
    x=(i%cols)*tw; y=head+(i//cols)*(th+lab)
    im.paste(a.resize((tw,th),Image.LANCZOS),(x,y))
    add=10557<=f<=10624
    d.text((x+3,y+th),str(f)+(' added' if add else ''),font=F(10),fill=(255,170,60) if add else (220,220,220))
    cx=(i%per)*cw; cy=head+rows*(th+lab)+14+(i//per)*ch
    im.paste(a.crop((725,388,789,452)),(cx,cy))
    d.text((cx+2,cy+cw),str(f),font=F(9),fill=(255,170,60) if add else (220,220,220))
im.save('z35-row88-strip.png'); print(im.size, im.size[0]*im.size[1])
