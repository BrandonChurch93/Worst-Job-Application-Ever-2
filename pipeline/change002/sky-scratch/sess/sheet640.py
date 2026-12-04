from PIL import Image, ImageDraw, ImageFont
import os, sys
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
W,H,L=290,163,20
S=sys.argv[1]
lab=dict(l.rstrip('\n').split('|',1) for l in open('/tmp/sess/labels640.txt'))
tiles=[('j3-f7819','7819 BEFORE (6d68d97c): header in'),('k1-f7700','7700 AFTER: header still down'),('k1-f7740','7740 AFTER: header gone up'),('k1-f7780','7780 AFTER'),('k1-f7819','7819 AFTER: no header'),
 ('k1-f10366','10366 AFTER, before the press'),('k1-f10376','10376 AFTER, after the press'),('j3-f9190','9190 BEFORE: two discs by the bar'),('k1-f9190','9190 AFTER: discs gone'),('k2-f7819off','7819 AFTER, my plates OFF'),
 ('j3-f8928','8928 BEFORE: bolt at left edge'),(S+'-f8928',lab['8928']),(S+'-f8868',lab['8868']),(S+'-f9108',lab['9108']),(S+'-f9117',lab['9117']),
 (S+'-f7819',lab['7819']),(S+'-f8226',lab['8226']),(S+'-f9258',lab['9258']),(S+'-f9438',lab['9438']),(S+'-f9558',lab['9558'])]
cols=5; rows=4
im=Image.new('RGB',(cols*W,rows*(H+L)+L),(12,12,14)); d=ImageDraw.Draw(im)
for i,(n,t) in enumerate(tiles):
    p='/tmp/sess/K/%s.png'%n
    x=(i%cols)*W; y=(i//cols)*(H+L)
    if os.path.exists(p): im.paste(Image.open(p).convert('RGB').resize((W,H),Image.LANCZOS),(x,y+L))
    else: print('MISSING',n)
    d.text((x+4,y+3),t,fill=(235,235,235),font=F)
d.text((4,rows*(H+L)+3),sys.argv[2],fill=(235,235,235),font=F)
im.save('/tmp/sess/send/r2-chrome-strikes.png')
print(im.size, im.size[0]*im.size[1]/1e6)
