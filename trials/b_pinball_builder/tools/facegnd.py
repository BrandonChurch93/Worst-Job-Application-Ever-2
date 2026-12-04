import sys,json,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
b=json.load(open('/tmp/ballat-d5.json')); yy,xx=np.mgrid[0:540,0:960]; SAT=22; MASK={}
def measure(d,f):
    p='%s/ab-%.2f.png'%(d,(f-4758)/60+0.0001)
    if not os.path.exists(p): return None
    im=np.asarray(Image.open(p).convert('RGB')).astype(float); Y=0.2126*im[...,0]+0.7152*im[...,1]+0.0722*im[...,2]; sat=im.max(2)-im.min(2)
    c=b[str(f)]; r=np.hypot(xx-c['x'],yy-c['y']); disc=r<c['r']*0.9
    m=(r<c['r']*0.8)&(Y>150)&(Y<236)&(sat<SAT); m=nd.binary_opening(m,iterations=2); lab,n=nd.label(m)
    if n==0: return None
    sz=nd.sum(m,lab,range(1,n+1)); body=np.isin(lab,1+np.nonzero(sz>=120)[0])
    band=nd.binary_dilation(body,iterations=14)&~nd.binary_dilation(body,iterations=4)&disc
    MASK[(d,f)]=(body,band)
    if body.sum()==0 or band.sum()==0: return None
    return int(body.sum()),Y[body].mean(),Y[band].mean(),Y[body].mean()-Y[band].mean(),np.percentile(Y[band],90)
if __name__=='__main__':
    ds=sys.argv[3:]
    for f in range(int(sys.argv[1]),int(sys.argv[2])+1):
        out=['%d (join %.1f)'%(f,6555+(f-6555)/2 if f>=6555 else f)]
        for d in ds:
            q=measure(d,f)
            out.append('%s: no still'%d if q is None else '%s: body %5d px, face %5.1f, ground %5.1f, face less ground %5.1f, brightest tenth of ground from %5.1f'%((d,)+q))
        print(' | '.join(out))
