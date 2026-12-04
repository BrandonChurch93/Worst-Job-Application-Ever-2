from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
F2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
H=66; W=1480
S=Image.new('RGB',(W,H+277+150+208),(16,16,16)); d=ImageDraw.Draw(S)
d.text((8,4),'R12  HIT1 ROW 8178 to 8217: pillar.0 kept out of the left frame edge, and the shake mend at the REVIEW setting.',font=F2,fill=(255,255,255))
d.text((8,24),'DARK ROOM. Local join: camera b7654e15 + fight 2dc7c1bb + acting 98c4e5a3. Rows 1 and 2 draft (2 samples); row 3 review (8 samples).',font=F2,fill=(255,255,255))
d.text((8,44),'Row 1: three frames in a row, whole. Row 2: real-size cuts of the left edge (x 0 to 246, y 850 to 1000). Row 3: 8179 whole and real-size cut.',font=F2,fill=(255,255,255))
def lab(x,y,t): d.rectangle((x,y,x+len(t)*8.3+10,y+18),fill=(0,0,0)); d.text((x+5,y+1),t,font=F,fill=(255,230,120))
o=lambda p: Image.open(p).convert('RGB')
for i,f in enumerate((8181,8182,8183)):
    S.paste(o('sd99/f%06d.png'%f).resize((493,277)),(i*493,H)); lab(i*493,H,'%d AFTER, pillar.0 not drawn'%f)
y=H+277
for i,(dn,f,w) in enumerate((('sd94',8179,'BEFORE'),('sd99',8179,'AFTER'),('sd98',8182,'BEFORE'),('sd99',8182,'AFTER'),('sd98',8183,'BEFORE'),('sd99',8183,'AFTER'))):
    S.paste(o('%s/f%06d.png'%(dn,f)).crop((0,850,246,1000)),(i*247,y)); lab(i*247,y,'%d %s'%(f,w))
y+=150
for i,(dn,w) in enumerate((('sd101','BEFORE the shake mend'),('sd100','AFTER the shake mend'))):
    a=o('%s/f008179.png'%dn)
    S.paste(a.resize((370,208)),(i*740,y)); lab(i*740,y,'8179 review %s'%w)
    S.paste(a.crop((795,300,1165,508)),(i*740+370,y)); lab(i*740+370,y,'cut, real size')
S.save('r12.png'); print(S.size,S.size[0]*S.size[1]/1e6)
