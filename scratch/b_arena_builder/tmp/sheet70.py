import sys
from PIL import Image, ImageDraw
sys.path.insert(0,'/tmp')
from sheet4lib import font
before, after, name, head1, head2 = sys.argv[1:6]
frames=(9556,9558,9560,9562,9564,9566)
box=(1294,450,1566,750); w=box[2]-box[0]; h=box[3]-box[1]
H0=58; L=22
W=w*6; Ht=H0+2*(h+L)
s=Image.new('RGB',(W,Ht),(16,16,18)); d=ImageDraw.Draw(s)
d.text((8,6),head1,font=font(15),fill=(235,235,235))
d.text((8,30),head2,font=font(15),fill=(255,200,120))
for r,(t,lab) in enumerate(((before,'BEFORE'),(after,'AFTER'))):
    y=H0+r*(h+L)
    for i,f in enumerate(frames):
        im=Image.open(f'/tmp/s197-{f}-{t}.png').convert('RGB').crop(box)
        s.paste(im,(i*w,y+L))
        d.text((i*w+6,y+3),f"{lab} {f}",font=font(14),fill=(235,235,235))
print(W,Ht,W*Ht/1e6)
s.save(f'/tmp/c8s-arena-sheet{name}.png')
