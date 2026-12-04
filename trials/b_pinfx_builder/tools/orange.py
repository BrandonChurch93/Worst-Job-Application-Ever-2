import sys, json, numpy as np
from PIL import Image
P='/home/user/workspace/pin741/out/work/pinfx/'
O='/home/user/workspace/repo/out/work/sheets/'
def count(c):
    a=np.asarray(c).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
    return int(((r>=170)&(g>=50)&(g<=0.8*r)&(b<=0.45*r)&(r-b>=100)).sum())
B=sys.argv[1]
for f in [6906,6910,6911,6912,6914,6918]:
    j=json.load(open(P+B+'/%d.json'%f)); x,y=round(j['ballX']),round(j['ballY'])
    x0,y0=min(max(0,x-460),1920-750), min(max(0,y-470),1080-740)
    top=y-y0   # rows above the ball's middle
    bef=Image.open(O+'pinfx-stand140-%d.png'%f).convert('RGB').crop((750,24,1500,24+top))
    b41=Image.open(O+'pinfx-stand141-%d.png'%f).convert('RGB').crop((750,24,1500,24+top))
    aft=Image.open(P+B+'/%d.png'%f).convert('RGB').crop((x0,y0,x0+750,y0+top))
    print(f,'orange px above the ball middle, thousands: BEFORE(57af022d) %.1f  stand141 %.1f  AFTER %.1f'%(count(bef)/1e3,count(b41)/1e3,count(aft)/1e3))
