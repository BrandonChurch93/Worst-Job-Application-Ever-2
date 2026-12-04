from PIL import Image, ImageDraw, ImageFont
K='/tmp/sess/K/'; P='/tmp/cc_s95/out/work/captions-960x540/'
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
T=[('zt0-f100','000-marketing.stroll.0-0',100),('zt1-f300','001-marketing.stroll.0-1',300),('zt2-f400','002-marketing.stroll.0-2',400),('zt3-f1400','003-step1.firstName.0-0',1400),('zt4-f3000','005-step1.shredded.0-0',3000),('zt5-f4900','007-pinball.seal.0-0',4900),('zt6-f7700','009-boss.verify.0-1',7700),('zt7-f9620','012-boss.finish.0-0',9620),('zt8-f9800','014-boss.finish.0-2',9800),('zt9-f10900','015-decision.letter.0-0',10900)]
def comp(s,p):
    im=Image.open(K+s+'.png').convert('RGBA'); im.alpha_composite(Image.open(P+p+'.png').convert('RGBA')); return im.convert('RGB')
for i in range(0,10,2):
    s=Image.new('RGB',(960,1152),(18,18,18)); d=ImageDraw.Draw(s)
    for r in range(2):
        st,p,fr=T[i+r]; s.paste(comp(st,p),(0,r*576+36)); d.text((5,r*576+10),f'LOOK ONLY, my own tree 91e79041 + draft, frame {fr} of its count (11,224), draft tier; panel {p}',font=f,fill=(235,235,235))
    s.save(f'look{i//2}.png')
