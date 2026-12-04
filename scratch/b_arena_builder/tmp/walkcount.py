# usage: walkcount.py FIRST LAST : every finished session picture FIRST..LAST against the rehearsal picture of the same played frame (tip a4eee659 + settings ee6472c2, another session)
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as ni
S='/tmp/slice-12226/frames/f-%05d.png'; T='/tmp/slice-12196/frames/f-%05d.png'
L=lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int)
rows=[]
for n in range(int(sys.argv[1]), int(sys.argv[2])+1, 2):
    if not (os.path.exists(S%n) and os.path.exists(T%n)): continue
    if os.path.exists(S%(n+2)) is False and not os.path.exists('/tmp/slice-12226/done.txt'): continue
    a,b=L(S%n),L(T%n); R,G,B=b[...,0],b[...,1],b[...,2]; dd=np.abs(a-b).max(axis=2)
    cap=(R>200)&(G>80)&(G<140)&(B<60); lab,k=ni.label(cap); j=1+int(np.argmax(ni.sum(cap,lab,range(1,k+1)))); body=lab==j; ys,xs=np.nonzero(body)
    x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); ring=dd[max(0,y0-10):y1+11,max(0,x0-10):x1+11]
    w=(b.min(axis=2)>=245); w[max(0,y0-10):y1+11,max(0,x0-10):x1+11]=False; w[:150]=False
    lw,kw=ni.label(w); sz=ni.sum(w,lw,range(1,kw+1)) if kw else np.array([0]); ja=1+int(np.argmax(sz)); arrow=(lw==ja) if kw else np.zeros(w.shape,bool); ay,ax=np.nonzero(arrow)
    words=dd[76:121,545:781] if n>=12675 else None
    def sparks(im):
        r,g,bb=im[...,0],im[...,1],im[...,2]; s=(r>=225)&(g>=150)&(bb<=120)&(r-bb>=110); s[max(0,y0-2):y1+3,max(0,x0-2):x1+3]&=False if False else s[max(0,y0-2):y1+3,max(0,x0-2):x1+3]
        ls,ks=ni.label(s); 
        if not ks: return 0,0
        ss=ni.sum(s,ls,range(1,ks+1)); small=np.isin(ls,1+np.nonzero(ss<=14)[0]); inb=small[max(0,y0-10):y1+11,max(0,x0-10):x1+11].sum()
        return int(small.sum()), int(inb)
    sa,sai=sparks(a); sb,sbi=sparks(b)
    rows.append(dict(n=n,cap=int((dd[body]>0).sum()),capL=int(dd[body].max()),ring=int((ring>0).sum()),ringL=int(ring.max()),words=None if words is None else int((words>0).sum()),wordsL=None if words is None else int(words.max()),arrow=int((dd[arrow]>0).sum()),arrowL=int(dd[arrow].max()) if arrow.any() else 0,asz=int(arrow.sum()),apos=(int(ax.min()),int(ax.max()),int(ay.min()),int(ay.max())) if arrow.any() else None,sa=sa,sai=sai,sb=sb,sbi=sbi))
import json; json.dump(rows,open('/tmp/walkcount-%s-%s.json'%(sys.argv[1],sys.argv[2]),'w'))
def line(nm,key,lk,sub=None):
    r=[x for x in rows if x[key] is not None]; z=[x for x in r if x[key]==0]; wst=max(r,key=lambda x:(x[key],x[lk]))
    nz=[x['n'] for x in r if x[key]>0]
    print('%s: frames counted %d (played %d to %d), frames at 0 px %d, not 0 on played %s, worst played %d: %d px, largest %d levels'%(nm,len(r),r[0]['n'],r[-1]['n'],len(z),('%d to %d (%d frames)'%(nz[0],nz[-1],len(nz)) if nz else 'none'),wst['n'],wst[key],wst[lk]))
line("cap's own px",'cap','capL'); line("cap's box with 10 px ring",'ring','ringL'); line("words' box",'words','wordsL'); line("arrow's white body",'arrow','arrowL')
print('arrow body size and place, first, middle, last:',[(x['n'],x['asz'],x['apos']) for x in (rows[0],rows[len(rows)//2],rows[-1])])
print('arrow not-0 frames:',[(x['n'],x['arrow'],x['arrowL'],x['asz']) for x in rows if x['arrow']>0][:40])
print('spark px (small bright yellow pieces of 14 px or fewer) whole frame, session / rehearsal, and inside cap box with ring:')
print(' '.join('%d:%d/%d(%d/%d)'%(x['n'],x['sa'],x['sb'],x['sai'],x['sbi']) for x in rows[::3]))
print('frames with spark px in the cap box with ring, rehearsal:',[x['n'] for x in rows if x['sbi']>0]); print('session:',[x['n'] for x in rows if x['sai']>0])
