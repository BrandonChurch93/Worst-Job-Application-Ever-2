import json, numpy as np
from PIL import Image, ImageDraw, ImageFont
P='/home/user/workspace/pin741/out/work/pinfx/'
O='/home/user/workspace/repo/out/work/sheets/'
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
w=np.array([0.2126,0.7152,0.0722])
for f in [6910,6914]:
    j=json.load(open(P+'stE/%d.json'%f)); x,y,r=j['ballX'],j['ballY'],j['ballScreenPx']/2
    x0=min(max(0,round(x)-460),1920-750); y0=min(max(0,round(y)-390),1080-740)
    S=Image.new('RGB',(1500,764),(16,16,16)); d=ImageDraw.Draw(S)
    for k,(n,name) in enumerate([('bkOff','BEFORE: backing disc on (as committed)'),('stE','AFTER: backing follows the band (one line)')]):
        im=Image.open(P+n+'/%d.png'%f).convert('RGB'); a=np.asarray(im).astype(float)
        yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]; dd=np.hypot(xx-x,yy-y); lum=a@w
        ins=lum[dd<0.9*r].mean(); rg=lum[(dd>1.05*r)&(dd<1.5*r)].mean()
        S.paste(im.crop((x0,y0,x0+750,y0+740)),(k*750,24))
        d.text((k*750+6,4),'film frame %d  fire ON  %s  inside glass %.0f  ring %.0f'%(f,name,ins,rg),font=small,fill=(255,255,255))
        print(f,n,'inside %.0f ring %.0f'%(ins,rg))
    S.save(O+'pinfx-back135-%d.png'%f)
