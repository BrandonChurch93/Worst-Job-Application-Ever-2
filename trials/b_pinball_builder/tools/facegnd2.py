import sys,json,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
b=json.load(open('/tmp/ballat-d5.json')); yy,xx=np.mgrid[0:540,0:960]; MASK={}
P=lambda d,f:'%s/ab-%.2f.png'%(d,(f-4758)/60+0.0001)
def mask(f):
    if f in MASK: return MASK[f]
    m=np.asarray(Image.open(P('/tmp/d19m',f)).convert('RGB')).astype(int)
    body=((m[...,0]-m[...,1])>70)&((m[...,2]-m[...,1])>70)
    c=b[str(f)]; r=np.hypot(xx-c['x'],yy-c['y']); body&=r<c['r']*1.05
    core=nd.binary_erosion(body,iterations=2)
    band=nd.binary_dilation(body,iterations=16)&~nd.binary_dilation(body,iterations=4)&(r<c['r']*0.92)
    MASK[f]=(body,core,band); return MASK[f]
def measure(d,f):
    if not os.path.exists(P(d,f)): return None
    im=np.asarray(Image.open(P(d,f)).convert('RGB')).astype(float); Y=0.2126*im[...,0]+0.7152*im[...,1]+0.0722*im[...,2]
    body,core,band=mask(f)
    if core.sum()<50 or band.sum()<50: return None
    return int(core.sum()),Y[core].mean(),np.median(Y[core]),Y[band].mean(),np.median(Y[band]),np.percentile(Y[band],90),Y[core].mean()-Y[band].mean()
if __name__=='__main__':
    for f in range(int(sys.argv[1]),int(sys.argv[2])+1):
        out=['%d (join %.1f)'%(f,6555+(f-6555)/2)]
        for d in sys.argv[3:]:
            q=measure(d,f)
            out.append('%s: none'%d if q is None else '%s: body %5d px, face mean %5.1f median %5.1f; ground mean %5.1f median %5.1f, brightest tenth from %5.1f; face less ground %5.1f'%((d,)+q))
        print(' | '.join(out))
