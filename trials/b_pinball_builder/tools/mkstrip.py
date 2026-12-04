import json,glob,numpy as np
from PIL import Image
D='/tmp/r1'
P={json.loads(l)['f']:json.loads(l) for l in open('/tmp/r1-proj.jsonl')}
def path(f): return '%s/ab-%.2f.png'%(D,(f-4758)/60+0.0001)
def join(f):
    j=6556+(f-6556)/2 if f<=6639 else f-42
    return ('%d'%j) if j==int(j) else ('%.1f'%j)
def arr(f): return np.asarray(Image.open(path(f)).convert('RGB')).astype(int)
Y,X=np.mgrid[0:540,0:960]
def disc(f): r=P[f]; return ((X-r['x'])**2+(Y-r['y'])**2)<=(r['size']/2)**2
coil=list(range(6564,6637))
sp={f:np.hypot(P[f]['x']-P[f-1]['x'],P[f]['y']-P[f-1]['y']) for f in coil[1:]}
gs={f:np.hypot(P[f]['gx']-P[f-1]['gx'],P[f]['gy']-P[f-1]['gy']) for f in coil[1:]}
M={}
for f in coil:
    a=arr(f); mx=a.max(axis=2); mn=a.min(axis=2); d=disc(f)
    R,G,B=a[...,0],a[...,1],a[...,2]; fire=(R>200)&(R-B>90)&(G>70)
    M[f]=dict(dark=float((mx<45).mean()),w180=int(((mn>180)&d).sum()),w225=int(((mn>225)&d).sum()),firetop=int(fire[:10].sum()),firedisc=float((fire&d).sum()/max(1,d.sum())),disc=int(d.sum()))
json.dump({str(k):v for k,v in M.items()},open('/tmp/r1-meas.json','w'))
xs=[P[f]['x'] for f in coil]; ys=[P[f]['y'] for f in coil]; ss=[P[f]['size'] for f in coil]
late=[f for f in coil if f>=6612]; end=[f for f in coil if f>=6630]
print('place x %d..%d y %d..%d ball %d..%d'%(min(xs),max(xs),min(ys),max(ys),min(ss),max(ss)))
print('he px a frame %.1f..%.1f ; garage point %.1f..%.1f'%(min(sp.values()),max(sp.values()),min(gs.values()),max(gs.values())))
print('6612-6636: dark share most %.3f (frame %d); x %d..%d y %d..%d'%(max(M[f]['dark'] for f in late),max(late,key=lambda f:M[f]['dark']),min(P[f]['x'] for f in late),max(P[f]['x'] for f in late),min(P[f]['y'] for f in late),max(P[f]['y'] for f in late)))
print('6630-6636 white over 180 in disc:',[(f,M[f]['w180']) for f in end])
print('least white over 180 in disc on any coil frame:',min((M[f]['w180'],f) for f in coil),' per 192 tile (/25):',min(M[f]['w180'] for f in coil)/25)
print('dark share all:',' '.join('%d:%.2f'%(f,M[f]['dark']) for f in coil[::4]))
print('6564-6572 fire px in top 10 rows:',[(f,M[f]['firetop']) for f in range(6564,6573)],'fire share of disc',[(f,round(M[f]['firedisc'],2)) for f in range(6564,6573,2)])
print('fire in top rows by frame (first with any):',[f for f in coil if M[f]['firetop']>0][:5])
fr=[6560,6562]+list(range(6564,6637,2))+[6638,6640,6642]
tiles=[]
for i,f in enumerate(fr):
    if f<6564: lab='%d / %s  rail lens'%(f,join(f))
    elif f>6636: lab='%d / %s  low view'%(f,join(f))
    elif f==6564: lab='%d / %s  cut in'%(f,join(f))
    elif f==6636: lab='%d / %s  cut after it'%(f,join(f))
    else: lab='%d / %s  %d px'%(f,join(f),round(sp[f]))
    tiles.append([path(f),[0,0,960,540],0.2,(i%7)*192,(i//7)*125,lab])
head=['ITEM 6, NORTH LENS, draft 6 on your asks a to e: every second frame, tiles 192 x 108. DRAFT, scratch only, uncommitted. Tree: 777f77e5 + my speed trial + this lens.',
 'Under each tile: TRIAL frame (slow on) / frame of join cb4be3a6 it shows (nearest half), then his px a frame at 960. Trial 6556 to 6639 is join 6556 to 6597; after it trial = join + 42.',
 'CHANGED: cut in at 6564 (was 6556: on 6556 to 6562 he sits in the wire ramp\'s cage); cut to the low view at 6637 (was 6639: he drops under the base); end pose lower, start further back;',
 'the move is half eased, half even. Still one move, 120 degrees round, east to north-west. The fire now runs at his rate (it ran at film rate on the first sheet).',
 'MEASURED at 960 on all 73 frames: his place x %d to %d, y %d to %d of 540; ball %d to %d px; he %.1f to %.1f px a frame, a fixed point of the garage %.1f to %.1f.'%(min(xs),max(xs),min(ys),max(ys),min(ss),max(ss),min(sp.values()),max(sp.values()),min(gs.values()),max(gs.values()))]
json.dump({'w':1344,'head':head,'tiles':tiles},open('/tmp/n6-strip.json','w'))
def pair(name,fa,fb,title,extra):
    def lab(f):
        r=P[f]; s='%d / %s   he at (%d, %d), ball %d px across'%(f,join(f),r['x'],r['y'],r['size'])
        if f in M: s+='; dark %d%%; white over 180 in his disc %d px'%(round(M[f]['dark']*100),M[f]['w180'])
        return s
    json.dump({'w':960,'head':[title,extra,'Under each: trial frame / join frame, his middle and ball width in px from the page\'s own figures; dark = px with every channel under 45.'],
      'tiles':[[path(fa),[0,0,960,540],1,0,0,lab(fa)],[path(fb),[0,0,960,540],1,0,557,lab(fb)]]},open('/tmp/n6-%s.json'%name,'w'))
pair('pair1',6564,6575,'ITEM 6, NORTH LENS draft 6, real size 1 of 5: trial frames 6564 (the cut in) and 6575 at 960 x 540. DRAFT, uncommitted.','They show frames %s and %s of join cb4be3a6.'%(join(6564),join(6575)))
pair('pair2',6588,6609,'ITEM 6, NORTH LENS draft 6, real size 2 of 5: trial frames 6588 and 6609 at 960 x 540. DRAFT, uncommitted.','They show frames %s and %s of join cb4be3a6.'%(join(6588),join(6609)))
pair('pair3',6628,6636,'ITEM 6, NORTH LENS draft 6, real size 3 of 5: trial frames 6628 and 6636 (the last of the lens) at 960 x 540. DRAFT, uncommitted.','They show frames %s and %s of join cb4be3a6.'%(join(6628),join(6636)))
pair('cutin',6563,6564,'ITEM 6, NORTH LENS draft 6, real size 4 of 5: THE CUT IN, trial 6563 (rail lens, as built) with 6564. DRAFT, uncommitted.','They show frames %s and %s of join cb4be3a6. His place moves %d px across the cut.'%(join(6563),join(6564),round(np.hypot(P[6563]['x']-P[6564]['x'],P[6563]['y']-P[6564]['y']))))
pair('cutout',6636,6637,'ITEM 6, NORTH LENS draft 6, real size 5 of 5: THE CUT OUT, trial 6636 with 6637 (low view, as built). DRAFT, uncommitted.','They show frames %s and %s of join cb4be3a6. His place moves %d px across the cut.'%(join(6636),join(6637),round(np.hypot(P[6636]['x']-P[6637]['x'],P[6636]['y']-P[6637]['y']))))
