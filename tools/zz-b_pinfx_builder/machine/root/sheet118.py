from PIL import Image, ImageDraw, ImageFont
import numpy as np, json
b='/home/user/workspace/'
B=b+'pin741/out/work/pinfx/stA/'; A=b+'pin741/out/work/pinfx/stC/'
TB='BEFORE: 0dbaf18d (local, the step taken on sheet 117), effects ON'
TA='AFTER: 0dbaf18d + this change (not committed), effects ON'
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
wh=(255,255,255)
MARK={6909:(336,172),6910:(331,182),6911:(326,196),6912:(322,196)}
def hot(p,f):
    a=np.asarray(Image.open(p+'%d.png'%f).convert('RGB')).astype(float)
    lum=0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
    j=json.load(open(p+'%d.json'%f)); x,y,r=j['ballX'],j['ballY'],j['ballScreenPx']/2
    m=lum[80:720,300:int(x-r)]>235
    return int(m.sum()), int(np.pi*r*r)
for f in (6909,6910,6911,6912):
    W=Image.new('RGB',(960,1128),(18,18,18)); d=ImageDraw.Draw(W)
    for k,(p,t) in enumerate(((B,TB),(A,TA))):
        y0=k*564
        n,area=hot(p,f)
        d.text((4,y0+3),'film %d | %s | whole frame at half size'%(f,t),fill=wh,font=font)
        im=Image.open(p+'%d.png'%f).convert('RGB').resize((960,540),Image.LANCZOS); W.paste(im,(0,y0+24))
        x,y=MARK[f]; y+=y0+24; r=78
        for sx in (-1,1):
            for sy in (-1,1):
                d.line([(x+sx*r,y+sy*r),(x+sx*(r-22),y+sy*r)],fill=wh,width=2); d.line([(x+sx*r,y+sy*r),(x+sx*r,y+sy*(r-22))],fill=wh,width=2)
        d.text((x-r,y+r+4),'steel ball 2, gone at 6910',fill=wh,font=font)
        d.text((4,y0+24+518),'px brighter than 235 left of the clear ball (of 1920 by 1080): %d | the clear ball: %d px'%(n,area),fill=wh,font=font)
    out=b+'repo/out/work/sheets/pinfx-stand118-burst-%d.png'%f; W.save(out); print(out,W.size,W.size[0]*W.size[1]/1e6)
W=Image.new('RGB',(1470,768),(18,18,18)); d=ImageDraw.Draw(W)
for k,(p,t) in enumerate(((B,TB),(A,TA))):
    for i,f in enumerate((6916,6917,6918)):
        j=json.load(open(p+'%d.json'%f)); x,y=round(j['ballX']),round(j['ballY'])
        x0=x-430 if f==6916 else x-110
        y1=y-500 if f==6916 else y-330
        W.paste(Image.open(p+'%d.png'%f).convert('RGB').crop((x0,y1,x0+490,y1+360)),(i*490,k*384+24))
        d.text((i*490+4,k*384+3),'film %d | %s | real size'%(f,t.split(':')[0]+(': 0dbaf18d' if k==0 else ': + this change')),fill=wh,font=font)
out=b+'repo/out/work/sheets/pinfx-stand118-flames.png'; W.save(out); print(out,W.size,W.size[0]*W.size[1]/1e6)
