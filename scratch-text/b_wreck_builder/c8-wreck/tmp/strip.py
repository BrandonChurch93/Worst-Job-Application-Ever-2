# strip.py NAME FIRST LAST TIME FREE DIR [DIR...]: a sheet of every tenth frame FIRST..LAST (at most 8), each at half size (the critic's ask), 2 by 4,
# the masked red count (walk.py's /tmp/wreck-walk.json) and Submit's measure on each tile.
import sys, os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
name,first,last,now,free=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5]; dirs=sys.argv[6:]
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
W=json.load(open('/tmp/wreck-walk.json'))['out']
OFFS=('o1','o2','o3')
def find(f,ds):
    for d in ds:
        p=S+d+'/f%d.png'%f
        if os.path.exists(p): return p
fs=list(range(first,last+1,10)); assert len(fs)<=8
heads=[
 "SHEET %s, the wreck helper, %s Dec 2, free disk %s MB. THE STRIP, own %d to %d, every tenth frame, heat ON, one state. Draft, each tile at HALF size. NOT A CANDIDATE, in no commit."%(name,now,free,first,last),
 "Join cb4be3a6: red 22,955 film px on own 10250, 23,711 on 10370. On each tile: red film px (R over 140, R over 1.6 B) outside the button's box + 12 and his joined box + 24, and the step.",
 os.environ['HEAD3']]
top=3+11*len(heads); LAB=20
H=top+((len(fs)+1)//2)*(270+LAB)
Sh=Image.new('RGB',(960,H),(18,18,20)); dr=ImageDraw.Draw(Sh)
for i,h in enumerate(heads):
    assert dr.textlength(h,font=F(9))<952,(dr.textlength(h,font=F(9)),h); dr.text((5,2+11*i),h,font=F(9),fill=(235,235,235))
prev=None
allf=sorted(int(k) for k in W)
for i,f in enumerate(fs):
    p=find(f,dirs); a=np.asarray(Image.open(p).convert('RGB')).astype(int)
    c=a[351:406,572:746]; og=int(((c[...,0]>200)&(c[...,1]>80)&(c[...,1]<150)&(c[...,2]<70)).sum()); wh=int((c.min(axis=2)>225).sum())
    po=find(f,OFFS); z='no OFF frame drawn'
    if po:
        o=np.asarray(Image.open(po).convert('RGB')).astype(int); d=np.abs(a-o).max(axis=2)
        z='ring box and words box against OFF: %d and %d film px'%(int((d[334:429,556:763]>0).sum()),int((d[89:109,570:751]>0).sum()))
    r=W[str(f)]['whole']; k=allf.index(f); st='' if k==0 else ' (%+d on own %d)'%(r-W[str(allf[k-1])]['whole'],allf[k-1])
    x=(i%2)*480; y=top+(i//2)*(270+LAB)
    l1='own %d, heat ON, draft, half size. Red outside his box: %s film px%s.'%(f,format(r,','),st)
    l2='Submit: %s orange, %d white film px; %s.'%(format(og,','),wh,z)
    for kk,l in enumerate((l1,l2)):
        assert dr.textlength(l,font=F(9))<474,(dr.textlength(l,font=F(9)),l); dr.text((x+3,y+10*kk),l,font=F(9),fill=(255,255,0))
    Sh.paste(Image.open(p).convert('RGB').resize((480,270),Image.LANCZOS),(x,y+LAB))
out='/home/user/workspace/wja-scratch/c8/wreck/sheet-%s.png'%name
Sh.save(out); print(out,Sh.size,round(Sh.size[0]*Sh.size[1]/1e6,3),'MP'); assert Sh.size[0]*Sh.size[1]<=1150000
