import sys
from PIL import Image, ImageDraw, ImageFont
T='/home/user/workspace/t1/tmp/'
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',20)
W=Image.new('RGB',(1128,56+188+48+270+48),(18,18,18)); d=ImageDraw.Draw(W)
d.text((6,4),'Effects kit, the critic\u2019s fails mended (8:17 read) and the grit. 678 clock, same names on 694.',font=f,fill=(255,255,255))
d.text((6,30),'Draft frames: a doubled edge is the draft\u2019s two shutter moments. Scale: top right of each cut.',font=f,fill=(255,255,255))
def cell(dr,fr,cx,cy,r,x,y,S,l1,l2):
    im=Image.open(f'{T}{dr}/f00{fr}.png').convert('RGB')
    W.paste(im.crop((cx-r,cy-r,cx+r,cy+r)).resize((S-4,S-4),Image.LANCZOS),(x+2,y))
    t=f'x{(S-4)/(2*r):.1f}'; d.rectangle((x+S-58,y+2,x+S-3,y+26),fill=(0,0,0)); d.text((x+S-55,y+2),t,font=f,fill=(255,255,255))
    d.text((x+4,y+S-3),l1,font=f,fill=(255,255,255)); d.text((x+4,y+S+20),l2,font=f,fill=(255,220,120))
row=[('w6',4142,476,271,60,'hqStrike+18 626','glow, rim: true'),('w6',4150,476,291,60,'hqStrike+26 634','glow, rim: true'),
     ('w8',4009,180,110,130,'signHit+5 493','embers, edge 1'),('w8',4013,165,100,130,'signHit+9 497','embers, edge 1'),
     ('w8',4013,150,48,62,'signHit+9 497','the rim'),('g2',3922,500,150,94,'houseThump.2+2','406, grit 1.5')]
for i,c in enumerate(row): cell(c[0],c[1],c[2],c[3],c[4],i*188,56,188,c[5],c[6])
y=56+188+48
W.paste(Image.open(T+'w8/f004013.png').convert('RGB').resize((480,270)),(0,y))
d.text((4,y+270-3),'signHit+9 497, embers, the whole',font=f,fill=(255,255,255)); d.text((4,y+270+20),'frame at HALF the draft\u2019s size (x0.5)',font=f,fill=(255,220,120))
for i,(fr,l1,l2) in enumerate([(3920,'houseThump.2 404','grit 1.5'),(3924,'houseThump.2+4','408, grit 1.5'),(3928,'houseThump.2+8','412, grit 1.5')]):
    x=480+i*216
    im=Image.open(f'{T}g2/f00{fr}.png').convert('RGB')
    W.paste(im.crop((330,10,330+424,10+270*2-10)).resize((212,265),Image.LANCZOS),(x+2,y))
    d.rectangle((x+216-58,y+2,x+216-3,y+26),fill=(0,0,0)); d.text((x+216-55,y+2),'x0.5',font=f,fill=(255,255,255))
    d.text((x+4,y+270-3),l1,font=f,fill=(255,255,255)); d.text((x+4,y+270+20),l2,font=f,fill=(255,220,120))
W.save(sys.argv[1]); print(W.size, W.size[0]*W.size[1]/1e6)
