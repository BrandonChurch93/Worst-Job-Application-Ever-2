import re,sys
from PIL import Image, ImageDraw, ImageChops
log=open('/tmp/job.log').read()
tiles=[]
for fr,n in ((9438,9),(9558,10),(9350,8)):
    m=re.search(r'DBG3 %d way %d:A at \S+ foot (\S+) top (\S+) cols (.*)'%(fr,n),log)
    foot=[float(v) for v in m.group(1).split(',')]; top=[float(v) for v in m.group(2).split(',')]
    cols=[[tuple(float(v) for v in c.split('/')) for c in l.split()] for l in m.group(3).split(' | ')]
    A=Image.open('K/ycA-f%d.png'%fr).convert('RGB'); H=Image.open('K/ycH-f%d.png'%fr).convert('RGB')
    W,Hh=A.size
    d=ImageChops.difference(A,H).convert('L').point(lambda v:255 if v>6 else 0)
    im=Image.merge('RGB',(d,d,d)); dr=ImageDraw.Draw(im)
    for l in cols:
        pts=[(c[0]*W,c[1]*Hh) for c in l]
        dr.line(pts,fill=(255,60,60),width=2)
        for c in l:
            r=c[2]*Hh
            dr.line([(c[0]*W-r,c[1]*Hh),(c[0]*W+r,c[1]*Hh)],fill=(60,160,255),width=1)
    dr.line([(foot[0]*W,foot[1]*Hh),(top[0]*W,top[1]*Hh)],fill=(60,255,60),width=2)
    dr.text((8,8),'f%d diff A vs columns hidden; red predicted line; blue guard half width; green bolt'%fr,fill=(255,255,0))
    tiles.append(im); tiles.append(A)
W,Hh=tiles[0].size
s=Image.new('RGB',(W*2,Hh*3))
for i,t in enumerate(tiles): s.paste(t,((i%2)*W,(i//2)*Hh))
s.thumbnail((1500,1500)); s.save('look-z0.png'); print(s.size, W, Hh)
