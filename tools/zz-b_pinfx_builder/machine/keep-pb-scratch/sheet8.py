import sys
from PIL import Image, ImageDraw, ImageFont
T='/home/user/workspace/t1/tmp/'; P='/home/user/workspace/pb/tmp/'
C=188; LH=48; HEAD=56; COLS=6
cells=[
 (T+'h4',3882,524,324,95,'streetLand+ 366','BEFORE, rough'),
 (T+'r1',3882,524,324,95,'streetLand+ 366','after, rough'),
 (T+'f1',3882,524,324,95,'streetLand+ 366','after, FULL'),
 (T+'h4',4012,720,280,130,'bank.2+ 496','BEFORE, rough'),
 (T+'r1',4012,720,280,130,'bank.2+ 496','after, rough'),
 (T+'f1',4012,720,280,130,'bank.2+ 496','after, FULL'),
 (T+'r1',4082,410,320,110,'rampOn-6 566','after, rough'),
 (T+'r1',4084,410,320,110,'rampOn-4 568','after, rough'),
 (T+'f1',4084,410,320,110,'rampOn-4 568','after, FULL'),
 (T+'h1',4050,480,290,150,'click2 534','streak'),
 (T+'h1',4052,540,250,150,'click2+2 536','streak dying'),
 (T+'h1',4076,450,330,150,'click3 560','streak'),
 (T+'h3',4026,545,220,110,'steelHit 510','snuff'),
 (T+'h3',4028,530,226,110,'steelHit+2 512','snuff'),
 (T+'h3',4030,530,226,110,'steelHit+4 514','smoke only'),
 (T+'h3',3984,430,240,130,'houseKick+ 468','rough tail'),
 (T+'h3',3988,510,225,130,'houseKick+ 472','rough tail'),
 (T+'w2',4150,476,291,60,'hqStrike+26 634','glow off'),
 (T+'w5',4142,476,271,60,'hqStrike+18 626','glow, rim: true'),
 (T+'w5',4150,476,291,60,'hqStrike+26 634','glow, rim: true'),
 (T+'w1',4158,476,273,110,'windowsRoof+1','642, blow wash'),
 (T+'w4',4009,180,110,130,'embers edge','forced on 493'),
 (T+'w4',4013,165,100,130,'embers edge','forced on 497'),
 (T+'w4',4013,150,48,62,'embers edge','497, the rim'),
]
rows=(len(cells)+COLS-1)//COLS
W=Image.new('RGB',(C*COLS,HEAD+rows*(C+LH)),(18,18,18)); d=ImageDraw.Draw(W)
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',20)
fs=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',20)
d.text((6,4),'Effects kit, plane mend and offers. Frames on the 678 clock (same names on 694). Draft frames:',font=f,fill=(255,255,255))
d.text((6,30),'a doubled edge is the draft\u2019s two shutter moments. Scale of each cut: its top right corner.',font=f,fill=(255,255,255))
for i,(dr,fr,cx,cy,r,l1,l2) in enumerate(cells):
    im=Image.open(f'{dr}/f00{fr}.png').convert('RGB')
    s=im.size[0]/960
    box=(int((cx-r)*s),int((cy-r)*s),int((cx+r)*s),int((cy+r)*s))
    cut=im.crop(box).resize((C-4,C-4),Image.LANCZOS)
    x=(i%COLS)*C; y=HEAD+(i//COLS)*(C+LH)
    W.paste(cut,(x+2,y))
    sc=(C-4)/(2*r)
    t=f'x{sc:.1f}'; d.rectangle((x+C-58,y+2,x+C-3,y+26),fill=(0,0,0)); d.text((x+C-55,y+2),t,font=fs,fill=(255,255,255))
    d.text((x+4,y+C-3),l1,font=fs,fill=(255,255,255))
    d.text((x+4,y+C+20),l2,font=fs,fill=(255,220,120))
W.save(sys.argv[1]); print(W.size, W.size[0]*W.size[1]/1e6)
