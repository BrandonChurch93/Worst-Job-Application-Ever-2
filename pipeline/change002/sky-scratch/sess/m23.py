import numpy as np
from PIL import Image
from scipy import ndimage as nd
def A(t,f): return np.asarray(Image.open(f'K/{t}-f{f}.png').convert('RGB')).astype(int)
def disk(r):
    y,x=np.mgrid[-r:r+1,-r:r+1]; return (x*x+y*y)<=r*r
for f,(x0,x1,y0,y1) in ((9562,(520,640,250,330)),(9563,(520,640,250,330))):
    d=A('zhA',f)-A('zgN',f); lum=d.mean(2); over=lum>8
    out=[]
    for nm,st in (('sq9',np.ones((9,9),bool)),('sq10',np.ones((10,10),bool)),('sq11',np.ones((11,11),bool)),('disk5',disk(5)),('disk6',disk(6))):
        full=nd.binary_opening(over,structure=st)
        er=nd.binary_erosion(over,structure=st)
        out.append(f'{nm}: opened {100*full[y0:y1,x0:x1].mean():.1f} eroded {100*er[y0:y1,x0:x1].mean():.1f}')
    print(f,'over8',round(100*over[y0:y1,x0:x1].mean(),1),' | '.join(out))
