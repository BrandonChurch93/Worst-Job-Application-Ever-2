import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
def face(path, show=False):
    a=np.asarray(Image.open(path).convert('RGB')).astype(float)
    lum=a.mean(axis=2); sat=a.max(axis=2)-a.min(axis=2)
    dark=lum<80
    lab,n=ndi.label(~ndi.binary_dilation(dark,iterations=2))
    out=[]
    sl=ndi.find_objects(lab)
    for i,s in enumerate(sl,1):
        if s is None: continue
        y0,y1,x0,x1=s[0].start,s[0].stop,s[1].start,s[1].stop
        if y0==0 or x0==0 or y1==a.shape[0] or x1==a.shape[1]: continue
        m=lab[s]==i; area=int(m.sum())
        if area<1200: continue
        out.append((area, round(float(lum[s][m].mean()),1), round(float(sat[s][m].mean()),1), ((x0+x1)//2,(y0+y1)//2), (x1-x0,y1-y0)))
    return sorted(out, reverse=True)[:3]
if __name__=='__main__':
    for f in sys.argv[1:]: print(f.split('/')[-1], face(f))
