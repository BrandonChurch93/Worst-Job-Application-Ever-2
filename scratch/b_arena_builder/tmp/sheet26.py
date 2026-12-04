from PIL import Image, ImageDraw
import numpy as np, sys
sys.path.insert(0,'/tmp')
from sheet4lib import font, sheet
AP='/home/user/workspace/wjae/references/approved-002/finish-button-left.png'
def lum(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float)
    y=0.2126*a[:,:,0]+0.7152*a[:,:,1]+0.0722*a[:,:,2]
    w=y.shape[1]//3
    return y.mean(), y[:,:w].mean(), y[:,w:2*w].mean(), y[:,2*w:].mean()
def num(p): m=lum(p); return 'mean %.1f; thirds left %.1f, middle %.1f, right %.1f'%m
out={}
# 26: the join, three frames, the approved picture beside each at one scale, and the button at real size
TW,TH=800,450
frames=[(10106,'10106 (day value 0.75)',(1144,720)),(10166,'10166 (day value 1)',(1321,810)),(10250,'10250 (day value 1)',(1321,810))]
W=TW*2+480; H=50+TH*3
s=Image.new('RGB',(W,H),(16,16,18)); d=ImageDraw.Draw(s)
d.text((8,6),'ARENA sheet 27: the day back after the blast, ON THE JOIN (my local 7fc39fc9, the wreck helper 992f4a48, the sky helper e6ee844e; draft tier, 1920 by 1080).',font=font(13),fill=(240,240,240))
d.text((8,26),'Dark room until GONE, the day back after it. Left the frame, middle the approved picture finish-button-left at the same scale, right the button at real size. Numbers: mean of 0.2126 R + 0.7152 G + 0.0722 B over the whole frame.',font=font(12),fill=(200,200,200))
y=50
ap=Image.open(AP).convert('RGB')
for f,label,(cx,cy) in frames:
    p='/tmp/s53-%d-join.png'%f
    im=Image.open(p).convert('RGB')
    s.paste(im.resize((TW,TH),Image.LANCZOS),(0,y)); s.paste(ap.resize((TW,TH),Image.LANCZOS),(TW,y))
    x0=max(0,min(1920-480,cx-240)); y0=max(0,min(1080-TH,cy-TH//2))
    s.paste(im.crop((x0,y0,x0+480,y0+TH)),(TW*2,y))
    d.rectangle((0,y+TH-20,W,y+TH),fill=(0,0,0))
    d.text((5,y+TH-18),'%s, the join: %s'%(label,num(p)),font=font(12),fill=(255,220,150))
    d.text((TW+5,y+TH-18),'approved: %s'%num(AP),font=font(12),fill=(255,220,150))
    d.text((TW*2+5,y+TH-18),'the button, 1 to 1',font=font(12),fill=(255,220,150))
    out[f]=lum(p)
    y+=TH
s.save('/tmp/c8s-arena-sheet27-join-day.png',optimize=True); print(s.size)
# 26b: my tree without the wreck's newest, and before
tiles=[]
for f,label,_ in frames:
    p='/tmp/s50-%d-mine.png'%f; tiles.append((p,'%s, my tree: %s'%(label,num(p)),None))
for f,label,_ in frames:
    p='/tmp/s45-%d-day.png'%f; tiles.append((p,'%s, sheet 25 tree: %s'%(label,num(p)),None))
sheet('/tmp/c8s-arena-sheet26b-mine-day.png','ARENA sheet 26b: the same three frames on my own tree (5000e5f0 plus the day work, the wreck helper as of my last merge). Top now, bottom as on sheet 25. Dark room until GONE, the day back after it.',tiles,3,640,360)
for k,v in out.items(): print(k,'join',[round(x,1) for x in v])
for f,_,_ in frames: print(f,'mine',[round(x,1) for x in lum('/tmp/s50-%d-mine.png'%f)])
print('approved',[round(x,1) for x in lum(AP)])
