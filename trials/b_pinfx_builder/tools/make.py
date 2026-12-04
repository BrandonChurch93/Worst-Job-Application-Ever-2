import sys, json, numpy as np
from PIL import Image
O='/home/user/workspace/repo/out/work/sheets/'
def stats(c, top):
    a=np.asarray(c).astype(int)[:top]; r,g,b=a[...,0],a[...,1],a[...,2]
    fire=(r>=150)&(r-b>=80)&(g<=0.92*r)
    deep=(r>=100)&(r<=215)&(g<=0.38*r)&(b<=0.25*r)
    L=(0.2126*r+0.7152*g+0.0722*b)
    pale=fire&(L>=200)
    Lf=L[fire]
    return dict(fire=int(fire.sum()), deep=int(deep.sum()), pale=int(pale.sum()), paleB=int(np.median(b[pale])) if pale.sum() else -1, spread=(int(np.percentile(Lf,10)),int(np.percentile(Lf,90))) if fire.sum() else None, bmed=int(np.median(b[fire&(L>=170)])) if (fire&(L>=170)).sum() else -1)
P='/home/user/workspace/pin741/out/work/pinfx/'
tag=sys.argv[1]
for f in [6906,6910,6911,6912,6914,6918]:
    j=json.load(open(P+'stF2/%d.json'%f)); x,y=round(j['ballX']),round(j['ballY']); y0=min(max(0,y-470),1080-740); top=y-y0
    im=Image.open(O+'pinfx-%s-%d.png'%(tag,f)).convert('RGB')
    for name,c in (('BEFORE',im.crop((0,24,750,764))),('AFTER',im.crop((750,24,1500,764)))):
        s=stats(c,top); print(f,name,'fire %.1fk deep red %.1fk pale(L>=200) %.0f in 100, its blue median %d, hot part blue median %d, lightness 10th-90th %s'%(s['fire']/1e3,s['deep']/1e3,100*s['pale']/max(1,s['fire']),s['paleB'],s['bmed'],s['spread']))
