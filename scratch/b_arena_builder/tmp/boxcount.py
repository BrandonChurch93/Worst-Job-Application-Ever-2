# usage: boxcount.py FIRST LAST : the rehearsal pictures (a4eee659 + ee6472c2, session begun 12196) against Thursday's pictures (bd814772 + 8c0d9379, session begun 12226), every frame both hold
import sys, os, json, numpy as np
from PIL import Image
from scipy import ndimage as ni
exec('def arrow_of'+open('/tmp/walkcount2.py').read().split('def arrow_of')[1].split('rows=[]; frames=')[0])
S='/tmp/slice-12226/frames/f-%05d.png'; T='/tmp/slice-12196/frames/f-%05d.png'
L=lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int)
frames=[n for n in range(int(sys.argv[1]),int(sys.argv[2])+1,2) if os.path.exists(S%n) and os.path.exists(T%n)]; rows=[]
c=lambda d: (int((d>0).sum()),int((d>24).sum()),int(d.max()) if d.size else 0)
for n in frames:
    a,b=L(S%n),L(T%n); dd=np.abs(a-b).max(axis=2); R,G,B=b[...,0],b[...,1],b[...,2]
    cap=(R>200)&(G>80)&(G<140)&(B<60); lab,k=ni.label(cap); j=1+int(np.argmax(ni.sum(cap,lab,range(1,k+1)))); ys,xs=np.nonzero(lab==j); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
    ar,_=arrow_of(b,(x0,x1,y0,y1)); ar2,_=arrow_of(a,(x0,x1,y0,y1)); him=ar|ar2; black=ni.binary_dilation(ar,iterations=16)&(b.max(axis=2)<=45)
    ground=ni.binary_dilation(ar,iterations=30)&~ni.binary_dilation(ar,iterations=2)&~black
    r=dict(n=n,capsz=int((lab==j).sum()),capbox=[int(x0),int(x1),int(y0),int(y1)],box=c(dd[y0:y1+1,x0:x1+1]),ring=c(dd[max(0,y0-10):y1+11,max(0,x0-10):x1+11]),words=c(dd[76:121,545:781]) if n>=12676 else None,him=c(dd[him]),black=c(dd[black]),ground=c(dd[ground]),found=int(ar.sum()))
    rows.append(r)
json.dump(rows,open('/tmp/boxcount-%s-%s.json'%(sys.argv[1],sys.argv[2]),'w'))
print('frames counted %d, played %d to %d | his body not found on: %s | cap smaller than 2000 px on: %s'%(len(rows),rows[0]['n'],rows[-1]['n'],[r['n'] for r in rows if not r['found']],[r['n'] for r in rows if r['capsz']<2000][:10]))
five=[r for r in rows if all((r[k] is None or r[k][0]==0) for k in ('box','ring','words','him','black'))]; print('frames where cap box, ring, words box (where counted), white body and black edge are all 0 px: %d of %d; the others: %s'%(len(five),len(rows),[r['n'] for r in rows if r not in five]))
for k,nm in (('box',"cap's box"),('ring','its box with the 10 px ring'),('words',"words' box"),('him','his white body'),('black','his black edge and hands'),('ground','ground within 30 px of him')):
    q=[r for r in rows if r[k] is not None]; nz=[r for r in q if r[k][0]>0]; w=max(q,key=lambda r:r[k])
    print("%s: counted %d, at 0 px %d, worst played %d: %d px, %d of them over 24 levels, largest %d | frames with any px over 24: %d"%(nm,len(q),len(q)-len(nz),w['n'],w[k][0],w[k][1],w[k][2],sum(1 for r in q if r[k][1]>0)))
