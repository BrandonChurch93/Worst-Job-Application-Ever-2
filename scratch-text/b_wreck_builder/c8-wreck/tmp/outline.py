# the outline of the kept ground drawn on a draft film frame. The zone's shapes are those of src/arena/wounds/kept.ts (keptOff, keptSoft), in arena px.
# Placed by a fit of the film's picture to the page (the button's box and the letters), not by the film's own lens: good to about 3 px in the home view, about 5 px in the wide view.
import sys, numpy as np
from PIL import Image
Z=dict(button=(0,-110), half=(88.48474576271187,28.728813559322035), words=(0,180), wordsHalf=(96,16), a=(-441.07222360165474,-171.789), b=(-132.4847457627119,-89))
K=dict(button=32, more=24, r=64, end=78, soft=40, along=0.3, ragged=24)
def box_off(x,y,c,h): return np.hypot(np.maximum(np.abs(x-c[0])-h[0],0), np.maximum(np.abs(y-c[1])-h[1],0))
def kept_off(x,y):
    dx=Z['b'][0]-Z['a'][0]; dy=Z['b'][1]-Z['a'][1]
    t=np.clip(((x-Z['a'][0])*dx+(y-Z['a'][1])*dy)/(dx*dx+dy*dy),0,1)
    return np.minimum.reduce([box_off(x,y,Z['button'],Z['half'])-K['button'], box_off(x,y,Z['words'],Z['wordsHalf'])-K['more'], np.hypot(x-Z['a'][0]-dx*t,y-Z['a'][1]-dy*t)-K['r'], np.hypot(x-Z['b'][0],y-Z['b'][1])-K['end']])
def kept_soft(x,y):
    A=K['along']; dx=Z['b'][0]-Z['a'][0]; dy=Z['b'][1]-Z['a'][1]; L=np.hypot(dx,dy)
    s=((x-Z['a'][0])*dx+(y-Z['a'][1])*dy)/L; ac=np.abs((x-Z['a'][0])*dy-(y-Z['a'][1])*dx)/L
    walk=np.minimum(np.hypot(np.maximum.reduce([-s,s-L,0*s])*A,ac)-K['r'], np.sqrt((np.maximum(s-L,0)*A)**2+np.maximum(0,L-s)**2+ac**2)-K['end'])
    button=np.hypot(np.maximum(np.abs(x-Z['button'][0])-Z['half'][0],0)*A, np.maximum(np.abs(y-Z['button'][1])-Z['half'][1],0))-K['button']
    return np.minimum.reduce([button, box_off(x,y,Z['words'],Z['wordsHalf'])-K['more'], walk])
VIEWS={'home':dict(c=(659.5,378.5),s=(0.985,0.985)), 'wide':dict(c=(479.0,324.0),s=(0.477,0.493))}
def outline(img, view='home', c=None, s=None):
    v=dict(VIEWS[view]); 
    if c: v['c']=c
    if s: v['s']=s
    h,w=img.shape[:2]; yy,xx=np.mgrid[0:h,0:w].astype(float)
    x=(xx-v['c'][0])/v['s'][0]; y=-110-(yy-v['c'][1])/v['s'][1]
    out=img.copy()
    def edge(m):
        e=np.zeros_like(m); e[:-1,:]|=m[:-1,:]!=m[1:,:]; e[:,:-1]|=m[:,:-1]!=m[:,1:]; return e
    core=edge(kept_off(x,y)<=0); soft=edge(kept_soft(x,y)<=K['soft']); rag=edge(kept_soft(x,y)<=K['soft']+K['ragged'])
    out[rag & (((xx+yy)%6)<2)]=(255,0,255)      # dotted magenta: the farthest the ragged edge wanders
    out[soft & (((xx+yy)%4)<3)]=(255,255,0)     # dashed yellow: where the soft edge ends, beyond it all is the new ground
    out[core]=(0,255,255)                        # cyan: the kept ground proper, the join's own, whole
    return out
if __name__=='__main__':
    src,dst=sys.argv[1],sys.argv[2]; view=sys.argv[3] if len(sys.argv)>3 else 'home'
    Image.fromarray(outline(np.asarray(Image.open(src).convert('RGB')),view)).save(dst)
