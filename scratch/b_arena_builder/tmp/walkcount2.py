# usage: walkcount2.py FIRST LAST : every finished session picture FIRST..LAST against the rehearsal picture of the same played frame (tip a4eee659 + settings ee6472c2, another session)
import sys, os, json, numpy as np
from PIL import Image
from scipy import ndimage as ni
S='/tmp/slice-12226/frames/f-%05d.png'; T='/tmp/slice-12196/frames/f-%05d.png'
L=lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int)
def arrow_of(b, capbox):
    x0,x1,y0,y1=capbox; neutral=(b.max(axis=2)-b.min(axis=2))<=22
    for t in (245,232,220,208,196,184,172,160,148,136,124):
        w=(b.min(axis=2)>=t)&neutral; w[max(0,y0-10):y1+11,max(0,x0-10):x1+11]=False; w[:150]=False
        lw,kw=ni.label(w)
        if not kw: continue
        sz=ni.sum(w,lw,range(1,kw+1)); ok=[i for i in range(kw) if 450<=sz[i]<=1600]
        cand=[]
        for i in ok:
            yy,xx=np.nonzero(lw==i+1); bw,bh=xx.max()-xx.min()+1,yy.max()-yy.min()+1
            if 25<=bw<=80 and 18<=bh<=80 and sz[i]/(bw*bh)>0.3: cand.append((sz[i],i))
        if cand: return lw==(max(cand)[1]+1), t
    return np.zeros(b.shape[:2],bool), 0
rows=[]; frames=[n for n in range(int(sys.argv[1]),int(sys.argv[2])+1,2) if os.path.exists(S%n) and os.path.exists(T%n) and (os.path.exists(S%(n+2)) or os.path.exists('/tmp/slice-12226/done.txt'))]
for n in frames:
    a,b=L(S%n),L(T%n); R,G,B=b[...,0],b[...,1],b[...,2]; dd=np.abs(a-b).max(axis=2)
    cap=(R>200)&(G>80)&(G<140)&(B<60); lab,k=ni.label(cap); j=1+int(np.argmax(ni.sum(cap,lab,range(1,k+1)))); ys,xs=np.nonzero(lab==j)
    x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); box=dd[y0:y1+1,x0:x1+1]; ring=dd[max(0,y0-10):y1+11,max(0,x0-10):x1+11]
    arrow,t=arrow_of(b,(x0,x1,y0,y1)); arrow2,t2=arrow_of(a,(x0,x1,y0,y1)); ay,ax=np.nonzero(arrow)
    him=arrow|arrow2
    hands=ni.binary_dilation(arrow,iterations=16)&(b.max(axis=2)<=45)   # the black of his edge, arms and hands by the body
    ground=ni.binary_dilation(arrow,iterations=30)&~ni.binary_dilation(arrow,iterations=2)&~hands
    r=dict(n=n,box=int((box>0).sum()),boxL=int(box.max()),ring=int((ring>0).sum()),ringL=int(ring.max()),him=int((dd[him]>0).sum()),himL=int(dd[him].max()) if him.any() else 0,hands=int((dd[hands]>0).sum()),handsL=int(dd[hands].max()) if hands.any() else 0,ground=int((dd[ground]>24).sum()),groundAny=int((dd[ground]>0).sum()),asz=int(arrow.sum()),asz2=int(arrow2.sum()),t=t,apos=[int(ax.min()),int(ax.max()),int(ay.min()),int(ay.max())] if arrow.any() else None,letters=None,lettersL=None,words=None,wordsL=None)
    if n>=12676:
        w=dd[76:121,545:781]; let=b[76:121,545:781].max(axis=2)<=120; r.update(words=int((w>0).sum()),wordsL=int(w.max()),letters=int((w[let]>0).sum()),lettersL=int(w[let].max()) if let.any() else 0,nlet=int(let.sum()))
    rows.append(r)
json.dump(rows,open('/tmp/walkcount2-%s-%s.json'%(sys.argv[1],sys.argv[2]),'w'))
def line(nm,key,lk):
    r=[x for x in rows if x[key] is not None]
    if not r: print(nm,': no frame'); return
    nz=[x for x in r if x[key]>0]; wst=max(r,key=lambda x:(x[key],x[lk]))
    print('%s: frames counted %d (played %d to %d), at 0 px %d, not 0: %s, worst played %d: %d px, largest %d levels'%(nm,len(r),r[0]['n'],r[-1]['n'],len(r)-len(nz),('played %d to %d, %d frames'%(nz[0]['n'],nz[-1]['n'],len(nz)) if nz else 'none'),wst['n'],wst[key],wst[lk]))
line("cap's box (the cap and its word)",'box','boxL'); line("cap's box with 10 px ring",'ring','ringL'); line("words' box",'words','wordsL'); line("letters of Click to submit",'letters','lettersL'); line("HIM, the arrow's white body",'him','himL'); line("the black of his edge, arms and hands within 16 px",'hands','handsL')
g=[x for x in rows if x['ground']>0]; print('ground within 30 px of his body, px differing by over 24 levels: frames with any %d of %d: %s'%(len(g),len(rows),[(x['n'],x['ground']) for x in g][:30]))
print('arrow found: frames with no body found',[x['n'] for x in rows if x['asz']==0],'| sizes min/max',min(x['asz'] for x in rows if x['asz']),max(x['asz'] for x in rows),'| unlike sizes between the two sides',[(x['n'],x['asz'],x['asz2']) for x in rows if x['asz']!=x['asz2']][:10])
print('his place, first / middle / last:',[(x['n'],x['apos'],x['t']) for x in (rows[0],rows[len(rows)//2],rows[-1])])
