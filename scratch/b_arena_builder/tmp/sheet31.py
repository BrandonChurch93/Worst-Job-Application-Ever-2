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
W=TW*3; H=50+TH+20+400
s=Image.new('RGB',(W,H),(16,16,18)); d=ImageDraw.Draw(s)
d.text((8,6),'ARENA sheet 31: 10250 ON THE JOIN with the newest of the wreck helper (my d40ed9e4, the wreck helper ad490e91, the sky helper e6ee844e; draft tier, 1920 by 1080).',font=font(13),fill=(240,240,240))
d.text((8,26),'Dark room until GONE, the day back after it; full day. Top: sheet 29 (wreck 992f4a48), now, the approved picture. Below: the pools at real size with the rougher crust and the fuller ember rim.',font=font(12),fill=(200,200,200))
y=50
for i,(p,label) in enumerate([('/tmp/s64-10250-join.png','10250 as on sheet 29: '),('/tmp/s71-10250-join.png','10250 NOW: '),(AP,'approved finish-button-left: ')]):
    s.paste(Image.open(p).convert('RGB').resize((TW,TH),Image.LANCZOS),(i*TW,y))
    d.rectangle((i*TW,y+TH,i*TW+TW,y+TH+20),fill=(0,0,0)); d.text((i*TW+5,y+TH+2),label+lum(p),font=font(12),fill=(255,220,150))
y+=TH+20
im=Image.open('/tmp/s71-10250-join.png').convert('RGB')
for i,(b,n) in enumerate([((60,700,860,1080),'pool at the lower left'),((380,20,1180,400),'pools at the upper joint'),((380,200,1180,580),'pool on the left channel')]):
    s.paste(im.crop(b),(i*TW,y))
    d.rectangle((i*TW,y+380,i*TW+TW,y+400),fill=(0,0,0)); d.text((i*TW+5,y+382),'NOW, 10250, 1 to 1: %s'%n,font=font(12),fill=(255,220,150))
s.save('/tmp/c8s-arena-sheet31-join-pools.png',optimize=True); print(s.size)
