import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFont
P='/home/user/workspace/pin741/out/work/pinfx/'
O='/home/user/workspace/repo/out/work/sheets/'
A,B,tag,LA,LB=sys.argv[1:6]
fs=[6906,6910,6911,6912,6914,6918]
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
w=np.array([0.2126,0.7152,0.0722])
def ring(n,f):
    j=json.load(open(P+n+'/%d.json'%f)); x,y,r=j['ballX'],j['ballY'],j['ballScreenPx']/2
    a=np.asarray(Image.open(P+n+'/%d.png'%f).convert('RGB')).astype(float)
    yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]; d=np.hypot(xx-x,yy-y)
    return (a@w)[(d>1.05*r)&(d<1.5*r)].mean()
def cut(n,f,ref):
    j=json.load(open(P+ref+'/%d.json'%f)); x,y=round(j['ballX']),round(j['ballY'])
    x0=min(max(0,x-460),1920-750); y0=min(max(0,y-470),1080-740)
    return Image.open(P+n+'/%d.png'%f).convert('RGB').crop((x0,y0,x0+750,y0+740))
row=Image.new("RGB",(1494,2*(246+18)),(16,16,16)); rd=ImageDraw.Draw(row)
for i,f in enumerate(fs):
    S=Image.new('RGB',(1500,764),(16,16,16)); d=ImageDraw.Draw(S)
    for k,(n,name) in enumerate([(A,''+LA+''),(B,''+LB+'')]):
        c=cut(n,f,B); S.paste(c,(k*750,24))
        rg=ring(n,f)
        d.text((k*750+6,4),'film frame %d  %s  real size 1920x1080 cut  ring 1.05-1.5 radii mean %.0f'%(f,name,rg),font=small,fill=(255,255,255))
        row.paste(c.resize((249,246),Image.LANCZOS),(i*249,k*264+18))
        rd.text((i*249+3,k*264+2),'%d %s ring %.0f'%(f,'BEFORE' if k==0 else 'AFTER',rg),font=small,fill=(255,255,255))
    S.save(O+'pinfx-%s-%d.png'%(tag,f)); print(f,S.size,S.size[0]*S.size[1]/1e6)
row.save(O+'pinfx-%s-row.png'%tag); print('row',row.size)
