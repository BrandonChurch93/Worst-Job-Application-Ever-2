import numpy as np, json, zlib, os
from PIL import Image
from scipy import ndimage as nd
def frame_dir(f): return '/tmp/sess/o675' if f>=13647 else '/tmp/sess/o675b'
_cache={}
def words(f):
    if f in _cache: return _cache[f]
    a=np.asarray(Image.open(f'{frame_dir(f)}/f{f}.png').convert('RGB')).astype(np.int16); m=a.mean(2); ch=a.max(2)-a.min(2)
    dark=(m<105)&(ch<=60); col=ch>60
    lab,n=nd.label(dark,structure=np.ones((3,3)))
    keep=np.zeros(n+1,bool); sizes=nd.sum(dark,lab,range(1,n+1))
    for k,sl in enumerate(nd.find_objects(lab)):
        hh=sl[0].stop-sl[0].start; ww=sl[1].stop-sl[1].start
        keep[k+1]=not (max(hh,ww)>=60 and sizes[k]/(hh*ww)<0.25)
    him=np.zeros((540,960),bool)
    p=f'{frame_dir(f)}/c{f}.z'
    if os.path.exists(p): him=np.frombuffer(zlib.decompress(open(p,'rb').read()),np.uint8).reshape(540,960)>0
    elif f>=13647: him=np.load('/tmp/sess/o675/him.npy')[f-13647]
    w=keep[lab]|col|him
    _cache[f]=w; return w
def boxsum(mask,w,h):
    I=np.pad(mask.astype(np.int32).cumsum(0).cumsum(1),((1,0),(1,0)))
    return I[h:,w:]-I[:-h,w:]-I[h:,:-w]+I[:-h,:-w]
def under_and_near(f,x,y,w,h=31.5):
    W=words(f); x0=int(np.floor(x)); x1=int(np.ceil(x+w)); y0=int(np.floor(y)); y1=int(np.ceil(y+h))
    u=int(W[y0:y1,x0:x1].sum())
    if u: return u,0.0
    B=np.ones((540,960),bool); B[y0:y1,x0:x1]=False
    d=nd.distance_transform_edt(B); return 0,float(d[W].min()) if W.any() else 999.0
