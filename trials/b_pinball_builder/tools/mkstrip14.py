import json,sys,numpy as np
from PIL import Image
sys.path.insert(0,'/tmp')
import coil13 as t, coil18 as h
D='/tmp/d14'; TAG="14"
P0=[-89.49,3.65,2.36,-0.59,-0.63,1.32]; P1=[-193.27,3.13,2.66,-0.06,0.42,-1.55]
P={json.loads(l)['f']:json.loads(l) for l in open('/tmp/d14-proj.jsonl')}
def path(f): return '%s/ab-%.2f.png'%(D,(f-4758)/60+0.0001)
def join(f):
    j=6556+(f-6556)/2 if f<=6639 else f-42
    return ('%d'%j) if j==int(j) else ('%.1f'%j)
def arr(f): return np.asarray(Image.open(path(f)).convert('RGB')).astype(int)
Y,X=np.mgrid[0:540,0:960]
def disc(f): r=P[f]; return ((X-r['x'])**2+(Y-r['y'])**2)<=(r['size']/2)**2
coil=list(range(6564,6637)); drawn=[f for f in coil if f%2==0]
sp={f:np.hypot(P[f]['x']-P[f-1]['x'],P[f]['y']-P[f-1]['y']) for f in coil[1:]}
gs={f:np.hypot(P[f]['gx']-P[f-1]['gx'],P[f]['gy']-P[f-1]['gy']) for f in coil[1:]}
m=h.met(P0,P1,0); gap={f:(gp,fr,ov) for f,gp,fr,ov in m['gaps']}
M={}
for f in drawn:
    a=arr(f); mx=a.max(axis=2); d=disc(f)
    R,G,B=a[...,0],a[...,1],a[...,2]; fire=(R>200)&(R-B>90)&(G>70)
    M[f]=dict(dark=float((mx<45).mean()),firedisc=float((fire&d).sum()/max(1,d.sum())))
xs=[P[f]['x'] for f in coil]; ys=[P[f]['y'] for f in coil]; ss=[P[f]['size'] for f in coil]
end=[f for f in coil if f>=6622]
run=0; best=0
for f in coil:
    run=run+1 if P[f]['size']<110 else 0; best=max(best,run)
out=dict(x=(min(xs),max(xs)),y=(min(ys),max(ys)),ball=(min(ss),max(ss)),under=sum(1 for v in ss if v<110),underrun=best,
 endx=(min(P[f]['x'] for f in end),max(P[f]['x'] for f in end)),enddark=max(M[f]['dark'] for f in end if f in M),
 he=(min(sp.values()),max(sp.values())),gar=(min(gs.values()),max(gs.values())))
print(out)
print('ball by frame:',' '.join('%d:%d'%(f,P[f]['size']) for f in coil[::2]))
print('y by frame:',' '.join('%d:%d'%(f,P[f]['y']) for f in coil[::2]))
print('dark:',' '.join('%d:%.2f'%(f,M[f]['dark']) for f in drawn))
print('fire in disc:',' '.join('%d:%.2f'%(f,M[f]['firedisc']) for f in drawn))
print('gap:',' '.join('%d:%+.2f%s'%(f,gap[f][0],'F' if gap[f][1] else 'b') for f in coil))
print('across in front:',m['across'])
fr=[6560,6562]+list(range(6564,6637,2))+[6638,6640,6642]
tiles=[]
for i,f in enumerate(fr):
    if f<6564: lab='%d / %s  rail lens'%(f,join(f))
    elif f>6636: lab='%d / %s  low view'%(f,join(f))
    elif f==6564: lab='%d / %s  cut in  %d px'%(f,join(f),round(P[f]['size']))
    elif f==6636: lab='%d / %s  last  %d px'%(f,join(f),round(P[f]['size']))
    else: lab='%d / %s  ball %d px'%(f,join(f),round(P[f]['size']))
    tiles.append([path(f),[0,0,960,540],0.19375,(i%7)*186,(i//7)*122,lab])
head=json.load(open('/tmp/d14-head.json')) if len(sys.argv)>1 else ['x']
json.dump({'w':1302,'head':head,'tiles':tiles},open('/tmp/d14-strip.json','w'))
def pair(name,fa,fb,title,extra):
    def lab(f):
        r=P[f]; g=gap[f]
        return '%d / %s   he at (%d, %d), ball %d px across; dark %d in 100; tube gap %+.2f ball widths (reckoned)'%(f,join(f),r['x'],r['y'],r['size'],round(M[f]['dark']*100),g[0])
    json.dump({'w':960,'head':[title,extra,'Under each: trial frame / join frame; his middle and ball width in px from the page\'s own figures; dark = px with every channel under 45.'],
      'tiles':[[path(fa),[0,0,960,540],1,0,0,lab(fa)],[path(fb),[0,0,960,540],1,0,557,lab(fb)]]},open('/tmp/d14-%s.json'%name,'w'))
pair('pairA',6600,6610,'ITEM 6, NORTH LENS draft 14, whole 1 of 2: trial frames 6600 and 6610 at 960 x 540. DRAFT, scratch, uncommitted.','They show frames %s and %s of join cb4be3a6.'%(join(6600),join(6610)))
pair('pairB',6628,6636,'ITEM 6, NORTH LENS draft 14, whole 2 of 2: trial frames 6628 and 6636 (the last of the lens) at 960 x 540. DRAFT, scratch, uncommitted.','They show frames %s and %s of join cb4be3a6.'%(join(6628),join(6636)))
