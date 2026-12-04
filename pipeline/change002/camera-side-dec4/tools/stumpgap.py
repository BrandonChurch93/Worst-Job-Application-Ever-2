import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
P={9629:[(306,192),(383,153),(385,262),(308,272)],9630:[(312,190),(389,148),(391,262),(314,270)],9631:[(312,190),(390,150),(392,262),(314,270)]}
def mask(d,f):
    a=np.asarray(Image.open(f'{d}/none-f{f:06d}.png').convert('RGB')).astype(int)
    b=np.asarray(Image.open(f'{d}/him-f{f:06d}.png').convert('RGB')).astype(int)
    m=np.abs(a-b).max(axis=2)>24
    lab,n=ndimage.label(m); sz=ndimage.sum(m,lab,range(1,n+1)); return lab==1+int(np.argmax(sz))
import sys
D=sys.argv[1] if len(sys.argv)>1 else 'sd1009'
if __name__=='__main__':
    for f,p in P.items():
        m=mask(D,f)
        s=Image.new('L',(960,540),0); ImageDraw.Draw(s).polygon(p,fill=255); s=np.asarray(s)>0
        dt=ndimage.distance_transform_edt(~s)
        ys,xs=np.where(m); i=int(np.argmin(dt[ys,xs]))
        print(f, 'own',f-566,'gap px',round(float(dt[ys[i],xs[i]]),1),'at his point',(int(xs[i]),int(ys[i])),'overlap px',int((m&s).sum()))
