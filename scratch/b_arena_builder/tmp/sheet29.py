from PIL import Image, ImageDraw
import numpy as np, sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
AP='/home/user/workspace/wjae/references/approved-002/finish-button-left.png'
def lum(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float)
    y=0.2126*a[:,:,0]+0.7152*a[:,:,1]+0.0722*a[:,:,2]
    w=y.shape[1]//3
    return 'mean %.1f; thirds %.1f, %.1f, %.1f'%(y.mean(), y[:,:w].mean(), y[:,w:2*w].mean(), y[:,2*w:].mean())
TW,TH=800,450
W=TW*3; H=50+TH+20+2*(380+20)
s=Image.new('RGB',(W,H),(16,16,18)); d=ImageDraw.Draw(s)
d.text((8,6),'ARENA sheet 29: pools by day (ruling 2 of 5:41 PM MT), ON THE JOIN (my cfcdd35d, the wreck helper 992f4a48, the sky helper e6ee844e; draft tier, 1920 by 1080).',font=font(13),fill=(240,240,240))
d.text((8,26),'Dark room until GONE, the day back after it; both frames are at full day. Top: the frames and the approved picture at one scale. Below: three pools at real size, now (upper row) and as they were (lower row: drawn on 7fc39fc9; the pools were the same in 74243e6e).',font=font(12),fill=(200,200,200))
y=50
for i,(p,label) in enumerate([('/tmp/s64-10166-join.png','10166 now: '),('/tmp/s64-10250-join.png','10250 now: '),(AP,'approved finish-button-left: ')]):
    s.paste(Image.open(p).convert('RGB').resize((TW,TH),Image.LANCZOS),(i*TW,y))
    d.rectangle((i*TW,y+TH,i*TW+TW,y+TH+20),fill=(0,0,0)); d.text((i*TW+5,y+TH+2),label+lum(p),font=font(12),fill=(255,220,150))
y+=TH+20
boxes=[(60,700,860,1080),(380,20,1180,400),(380,200,1180,580)]
names=['pool at the lower left','pools at the upper joint','pool on the left channel']
for row,(src,tag) in enumerate([('/tmp/s64-10250-join.png','NOW (cfcdd35d)'),('/tmp/s53-10250-join.png','BEFORE (7fc39fc9, the pools faded to a stain)')]):
    im=Image.open(src).convert('RGB')
    for i,b in enumerate(boxes):
        s.paste(im.crop(b),(i*TW,y))
        d.rectangle((i*TW,y+380,i*TW+TW,y+400),fill=(0,0,0)); d.text((i*TW+5,y+382),'%s, 10250, 1 to 1: %s'%(tag,names[i]),font=font(12),fill=(255,220,150))
    y+=400
s.save('/tmp/c8s-arena-sheet29-pools-day.png',optimize=True); print(s.size)
