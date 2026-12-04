# usage: pairs.py SDIR TDIR first last [step] : pictures of SDIR against pictures of TDIR on the same played frames (both f-NNNNN.png); the fixed lens (played 12676 on)
import sys, os, json, numpy as np
from PIL import Image
from scipy import ndimage as ni
exec(open('/tmp/walkcount2.py').read().split("rows=[]; frames=")[0].split("S='/tmp")[0]); 
L=lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int)
exec('def arrow_of'+open('/tmp/walkcount2.py').read().split('def arrow_of')[1].split('rows=[]; frames=')[0])
S=sys.argv[1].rstrip('/')+'/f-%05d.png'; T=sys.argv[2].rstrip('/')+'/f-%05d.png'
frames=[n for n in range(int(sys.argv[3]),int(sys.argv[4])+1,int(sys.argv[5]) if len(sys.argv)>5 else 2) if os.path.exists(S%n) and os.path.exists(T%n)]
extra=[int(x) for x in sys.argv[6:]]; frames=sorted(set(frames)|set(n for n in extra if os.path.exists(S%n) and os.path.exists(T%n)))
rows=[]
for n in frames:
    a,b=L(S%n),L(T%n); dd=np.abs(a-b).max(axis=2); R,G,B=b[...,0],b[...,1],b[...,2]
    cap=(R>200)&(G>80)&(G<140)&(B<60); lab,k=ni.label(cap)
    if k: j=1+int(np.argmax(ni.sum(cap,lab,range(1,k+1)))); ys,xs=np.nonzero(lab==j); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
    if not k or (lab==j).sum()<2000: x0,x1,y0,y1=572,746,351,406
    x0,x1,y0,y1=min(x0,572),max(x1,746),min(y0,351),max(y1,406)   # never smaller than the cap's box of the walk
    box=dd[y0:y1+1,x0:x1+1]; ring=dd[y0-10:y1+11,x0-10:x1+11]; w=dd[76:121,545:781]; let=b[76:121,545:781].max(axis=2)<=120
    # HIM: every white px (both sides) outside the words' box, below y 150, in pieces of 60 px or more within x 250 to 800, y 250 to 460 (his body whole or cut by the cap), and the black by it
    def body(p):
        m=(p.min(axis=2)>=200)&((p.max(axis=2)-p.min(axis=2))<=22); m[:250]=False; m[460:]=False; m[:,:250]=False; m[:,800:]=False
        ar,t=arrow_of(p,(572,746,351,406)); return ar,m
    ar,_=body(b); ar2,_=body(a); him=ar|ar2
    near=ni.binary_dilation(him,iterations=16); black=near&((b.max(axis=2)<=45)|(a.max(axis=2)<=45))
    zone=ni.binary_dilation(him,iterations=30)   # him and the ground within 30 px, the cap's box left out below
    zc=zone.copy(); zc[y0-10:y1+11,x0-10:x1+11]=False
    r=dict(n=n,box=int((box>0).sum()),boxL=int(box.max()),ring=int((ring>0).sum()),ringL=int(ring.max()),words=int((w>0).sum()),wordsL=int(w.max()),letters=int((w[let]>0).sum()),nlet=int(let.sum()),
           him=int((dd[him]>0).sum()) if him.any() else None,himL=int(dd[him].max()) if him.any() else 0,asz=int(ar.sum()),asz2=int(ar2.sum()),black=int((dd[black]>0).sum()),blackL=int(dd[black].max()) if black.any() else 0,
           zone=int((dd[zone]>0).sum()),zoneL=int(dd[zone].max()) if zone.any() else 0,ground24=int((dd[zc&~him&~black]>24).sum()),whole=int((dd>0).sum()),whole24=int((dd>24).sum()))
    yy,xx=np.nonzero(dd>24); r['where24']=[int(xx.min()),int(xx.max()),int(yy.min()),int(yy.max())] if len(yy) else None
    # the largest piece of difference over 24 levels outside the top left corner (x under 500, y under 230)
    m=(dd>24); m[:230,:500]=False; yy,xx=np.nonzero(m); r['out24']=int(m.sum()); r['outwhere']=[int(xx.min()),int(xx.max()),int(yy.min()),int(yy.max())] if len(yy) else None
    rows.append(r)
json.dump(rows,open('/tmp/pairs-%s-%s.json'%(sys.argv[3],sys.argv[4]),'w'))
def stretch(nm,lo,hi):
    r=[x for x in rows if lo<=x['n']<=hi]
    if not r: print(nm,': no frame'); return
    def one(lbl,key,lk):
        q=[x for x in r if x[key] is not None]; nz=[x for x in q if x[key]>0]; wst=max(q,key=lambda x:(x[key],x[lk] if lk else 0)) if q else None
        return '%s: %d of %d at 0 px%s'%(lbl,len(q)-len(nz),len(q),'' if not nz else ', worst played %d: %d px%s (not 0 on %s)'%(wst['n'],wst[key],', largest %d levels'%wst[lk] if lk else '',','.join(str(x['n']) for x in nz[:14])+(' ...' if len(nz)>14 else '')))
    print('%s, played %d to %d, frames counted %d | %s | %s | %s | %s | %s | %s | %s'%(nm,r[0]['n'],r[-1]['n'],len(r),one("cap's box (cap and its word)",'box','boxL'),one('with 10 px ring','ring','ringL'),one("words' box",'words','wordsL'),one('letters','letters',None),one('HIM white body','him','himL'),one('black within 16 px of him','black','blackL'),one('ground within 30 px of him, by over 24 levels','ground24',None)))
    print('   body found on neither side:',[x['n'] for x in r if x['asz']==0 and x['asz2']==0],'| unlike body sizes:',[(x['n'],x['asz'],x['asz2']) for x in r if x['asz']!=x['asz2']][:8],'| whole frame px by over 24: min %d max %d | outside the top left corner by over 24: frames with any %d, worst %s'%(min(x['whole24'] for x in r),max(x['whole24'] for x in r),sum(1 for x in r if x['out24']),max(((x['out24'],x['n'],x['outwhere']) for x in r))))
stretch('ALL',0,99999); stretch('the walk to the kneel',12596,12760); stretch('the kneel to the fist',12762,12838); stretch('the fist to the press',12840,12892); stretch('the press',12894,12930); stretch('the page turn',12932,12960)
