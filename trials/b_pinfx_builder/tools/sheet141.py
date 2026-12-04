import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFont
P='/home/user/workspace/pin741/out/work/pinfx/'
O='/home/user/workspace/repo/out/work/sheets/'
B=sys.argv[1]; tag=sys.argv[2]
fs=[6906,6910,6911,6912,6914,6918]
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
w=np.array([0.2126,0.7152,0.0722])
before_ring={6906:134,6910:142,6911:134,6912:115,6914:112,6918:121}
def ring(n,f):
    j=json.load(open(P+n+'/%d.json'%f)); x,y,r=j['ballX'],j['ballY'],j['ballScreenPx']/2
    a=np.asarray(Image.open(P+n+'/%d.png'%f).convert('RGB')).astype(float)
    yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]; d=np.hypot(xx-x,yy-y)
    return (a@w)[(d>1.05*r)&(d<1.5*r)].mean()
def origin(f):
    j=json.load(open(P+B+'/%d.json'%f)); x,y=round(j['ballX']),round(j['ballY'])
    return min(max(0,x-460),1920-750), min(max(0,y-470),1080-740), x, y
row=Image.new('RGB',(1500,2*(360+18)),(16,16,16)); rd=ImageDraw.Draw(row)
for i,f in enumerate(fs):
    x0,y0,x,y=origin(f)
    S=Image.new('RGB',(1500,764),(16,16,16)); d=ImageDraw.Draw(S)
    # BEFORE: the AFTER half of the stand140 sheet (the look of local commit 57af022d), the same cut
    bef=Image.open(O+'pinfx-stand140-%d.png'%f).convert('RGB').crop((750,24,1500,764))
    aft=Image.open(P+B+'/%d.png'%f).convert('RGB').crop((x0,y0,x0+750,y0+740))
    S.paste(bef,(0,24)); S.paste(aft,(750,24))
    rg=ring(B,f)
    d.text((6,4),'film frame %d  BEFORE (local commit 57af022d, stand140)  real size 1920x1080 cut  ring mean %d'%(f,before_ring[f]),font=small,fill=(255,255,255))
    d.text((756,4),'film frame %d  AFTER (uncommitted)  real size 1920x1080 cut  ring 1.05-1.5 radii mean %.0f'%(f,rg),font=small,fill=(255,255,255))
    S.save(O+'pinfx-%s-%d.png'%(tag,f)); print(f,S.size,round(S.size[0]*S.size[1]/1e6,3))
    # the row at half size: a cut of 250 x 360 from the frame at 960 x 540 (the AFTER), and the BEFORE cut shrunk the same way
    h=Image.open(P+B+'/%d.png'%f).convert('RGB').resize((960,540),Image.LANCZOS)
    hx=min(max(0,x//2-125),960-250); hy=min(max(0,y//2-235),540-360)
    row.paste(h.crop((hx,hy,hx+250,hy+360)),(i*250,378+18)); rd.text((i*250+3,378+2),'%d AFTER, half size'%f,font=small,fill=(255,255,255))
    bh=bef.resize((375,370),Image.LANCZOS)
    bx=min(max(0,(x-x0)//2-125),375-250); by=min(max(0,(y-y0)//2-235),370-360)
    row.paste(bh.crop((bx,by,bx+250,by+360)),(i*250,18)); rd.text((i*250+3,2),'%d BEFORE, half size'%f,font=small,fill=(255,255,255))
row.save(O+'pinfx-%s-row.png'%tag); print('row',row.size,round(row.size[0]*row.size[1]/1e6,3))
