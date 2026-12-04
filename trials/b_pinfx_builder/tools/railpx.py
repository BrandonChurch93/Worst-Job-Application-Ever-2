# the fire before a rail: px where the body tested 0.6 balls nearer the lens (as kept) differs from the body tested at the ball's own depth. usage: railpx.py f...
import sys, json, numpy as np
from PIL import Image
for f in sys.argv[1:]:
    a=np.asarray(Image.open(f'd15/out/work/pinfx/r7d/{f}.png').convert('RGB')).astype(int); b=np.asarray(Image.open(f'd15/out/work/pinfx/r7p0/{f}.png').convert('RGB')).astype(int)
    c=json.load(open(f'd15/out/work/pinfx/r7d/{f}.json')); bx,by,r=c['ballX'],c['ballY'],c['ballScreenPx']/2
    yy,xx=np.mgrid[0:1080,0:1920]; dist=np.hypot(xx-bx,yy-by)
    d=np.abs(a-b).max(axis=2); m=d>8
    fire=(a[...,0]>190)&(a[...,0]-a[...,2]>90)&(dist<4*r)
    print(f, 'fire px', int(fire.sum()), '| px that differ by more than 8 levels: outside the outline', int((m&(dist>r+2)).sum()), ', inside it', int((m&(dist<=r+2)).sum()), '| largest difference', int(d.max()))
