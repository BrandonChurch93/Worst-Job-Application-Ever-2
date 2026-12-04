# python3 tmp/sheet67.py OUT "label|path" "label|path" ... ; a path "APPROVED" is his picture. Each tile: the cut at film px (850,400)-(1550,900), real size.
import sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
from scipy import ndimage as nd
import os
W,H,L=700,int(os.environ.get('H','500')),24
DY=int(os.environ.get('DY','0'))
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
rows=[]
for arg in sys.argv[2:]:
    t,pth=arg.split('|')
    if pth=='APPROVED': rows.append((Image.open('/home/user/workspace/wja-scratch/c8/wreck-wt/references/approved-002/finish-button-left.png').convert('RGB'),(850,320+DY),t))
    else:
        im=Image.open(pth).convert('RGB')
        if im.size==(960,540): im=im.resize((1920,1080),Image.BICUBIC)
        rows.append((im,(850,400+DY),t))
        a=np.asarray(Image.open(pth).convert('RGB')).astype(float); print(pth,'whole frame mean (plain)',a.mean().round(1))
out=Image.new('RGB',(W,len(rows)*(H+L)),(20,20,20)); d=ImageDraw.Draw(out)
for i,(im,(x,y),t) in enumerate(rows):
    cut=im.crop((x,y,x+W,y+H)); out.paste(cut,(0,i*(H+L)+L)); d.text((6,i*(H+L)+3),t,fill=(235,235,235),font=font)
    a=np.asarray(cut).astype(float); R,G,B=a[...,0],a[...,1],a[...,2]
    org=(R>180)&(G>60)&(G<170)&(B<90)
    lab,n=nd.label(org); sz=nd.sum(org,lab,range(1,n+1)); k=sz.argmax()+1; ys,xs=np.where(lab==k)
    bx=(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())); face=np.median(a[lab==k],0).round(0)
    sub=a[bx[1]:bx[3]+1,bx[0]:bx[2]+1]; white=((sub.min(2)>215)).sum(); wl,wn=nd.label(sub.min(2)>215)
    rest=np.sort(sz)[::-1][1:]
    best=0
    for j in range(1,n+1):
        if j==k: continue
        yy,xx=np.where(lab==j); best=max(best,int(np.hypot(xx.max()-xx.min(),yy.max()-yy.min()))+1)
    red=(R>90)&(R-B>45)&(R-G>25); rl,rn=nd.label(red); rs=nd.sum(red,rl,range(1,rn+1)); rk=rs.argmax()+1
    runs=sorted([int(np.hypot(s[0].stop-s[0].start,s[1].stop-s[1].start)) for q,s in enumerate(nd.find_objects(rl)) if q+1!=rk],reverse=True)
    Lm=a@[0.299,0.587,0.114]; sat=a.max(2)-a.min(2); dark=(Lm<115)&~((R>150)&(sat>90))
    m=nd.uniform_filter(Lm,9); m2=nd.uniform_filter(Lm*Lm,9); sp=np.sqrt(np.maximum(0,m2-m*m))
    print(i,t[:40],'| face',face,'word white px',int(white),'in',wn,'pieces | bright orange outside the button',int(rest.sum()),'px in',len(rest),'pieces, largest',int(rest.max()) if len(rest) else 0,'longest',best,'| glow with haze',int(red.sum()-rs.max()),'px in',rn-1,'pieces, longest runs',runs[:4],'| grain',round(float(np.median(sp[dark])),1),'dark ground median',np.median(a[dark],0).round(0),'dark share',round(100*dark.mean(),1))
out.save(sys.argv[1]); print(out.size, round(out.size[0]*out.size[1]/1e6,3),'MP')
