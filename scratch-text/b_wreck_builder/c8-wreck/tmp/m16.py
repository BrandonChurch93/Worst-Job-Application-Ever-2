# m16.py ON: the measures of a heat draw against OFF and the join on own 10106, 10230, 10370 (and 10250, 10310 where drawn).
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
S='s47/'; ON=sys.argv[1]
L=lambda d,f: np.asarray(Image.open(S+d+'/f%d.png'%f).convert('RGB')).astype(int)
red=lambda p:(p[...,0]>140)&(p[...,0]>1.6*p[...,2])
bo=lambda p:(p[...,0]>215)&(p[...,1]>110)&(p[...,2]<100)
SRC={10106:('o1','b13'),10230:('o4','b18'),10250:('o1','b14'),10310:('o1','b14'),10370:('o1','b14')}
for f,(od,jd) in SRC.items():
    if not os.path.exists(S+ON+'/f%d.png'%f): continue
    a,o,b=L(ON,f),L(od,f),L(jd,f)
    walk=f!=10106
    cap=(572,351,745,405) if walk else (477,327,665,388); whole=(566,344,752,418) if walk else (469,319,673,402); ring=(556,334,762,428) if walk else (459,309,683,412); words=(570,89,750,108)
    m=np.ones(a.shape[:2],bool); m[cap[1]-12:cap[3]+13,cap[0]-12:cap[2]+13]=False
    r=[int((red(x)&m).sum()) for x in (a,o,b)]
    lo=np.zeros_like(m); lo[440:,:]=True
    q=[int((bo(x)&m&lo).sum()) for x in (a,o,b)]
    print(f,'red ON/OFF/join',r,'ON over join in 100: %.1f'%(100*(r[0]-r[2])/r[2]),'| bright orange y>=440 ON/OFF/join',q)
    d=np.abs(a-o).max(axis=2); dj=np.abs(a-b).max(axis=2)
    bx=lambda dd,bb:int((dd[bb[1]:bb[3]+1,bb[0]:bb[2]+1]>0).sum())
    print('   vs OFF px: cap',bx(d,cap),'whole button',bx(d,whole),'ring box',bx(d,ring),'words',bx(d,words) if walk else '-','| vs join: cap',bx(dj,cap),'whole',bx(dj,whole),'ring',bx(dj,ring),'words',(bx(dj,words),'most level',int(dj[words[1]:words[3]+1,words[0]:words[2]+1].max())) if walk else '-')
    c=a[cap[1]:cap[3]+1,cap[0]:cap[2]+1]; og=(c[...,0]>200)&(c[...,1]>80)&(c[...,1]<150)&(c[...,2]<70); wh=(c.min(axis=2)>225)
    lab,n=nd.label(wh,structure=np.ones((3,3)))
    lum=lambda p:0.299*p[...,0]+0.587*p[...,1]+0.114*p[...,2]
    capl=np.median(lum(c)[og]); capc=np.median(c[og],axis=0)
    print('   cap: orange px',int(og.sum()),'white px',int(wh.sum()),'cap colour',capc.astype(int).tolist(),'luma %.0f'%capl)
    # what the heat adds (ON brighter than OFF by >8 in luma): brightest, yellowest, nearest to the ring box, east of x 790
    rise=lum(a)-lum(o); add=(rise>8)
    ys,xs=np.nonzero(add)
    if len(xs):
        px=a[add]; warm=(px[:,0]>1.6*px[:,2])&(px[:,0]-px[:,2]>60); la=lum(a)[add][warm]; ga=px[warm]
        yel=(ga[:,0]>200)&(ga[:,1]>capc[1]+30)
        print('   added light: px',len(xs),'of them warm',int(warm.sum()),'| warm px brighter than the cap (luma over %.0f): %d, most luma %.0f'%(capl,int((la>capl).sum()),la.max() if len(la) else 0),'| warm px yellower than the cap (R>200, G over cap G+30): %d, most G %d'%(int(yel.sum()),int(ga[:,1].max()) if len(ga) else 0))
        dx=np.maximum(np.maximum(whole[0]-xs,xs-whole[2]),0); dy=np.maximum(np.maximum(whole[1]-ys,ys-whole[3]),0); dist=np.hypot(dx,dy)
        e=add[:,790:]; print('   added light within 30 px of the ring (the whole button):',int((dist<30).sum()),'nearest %.0f px'%dist.min(),'| east of x 790: %d px over 8 of luma, %d over 24, most %.0f'%(int(e.sum()),int((rise[:,790:]>24).sum()),rise[:,790:].max()))
    # strokes: bright orange shapes ON that are not in OFF
    bb=bo(a)&~bo(o); lab,n=nd.label(bb,structure=np.ones((3,3))); dist=nd.distance_transform_edt(bb)
    rows=[]
    for i,sl in enumerate(nd.find_objects(lab),1):
        mk=lab[sl]==i; k=int(mk.sum())
        if k>=6: rows.append((k,sl[1].start,sl[1].stop-1,sl[0].start,sl[0].stop-1,max(sl[1].stop-sl[1].start,sl[0].stop-sl[0].start),2*dist[sl][mk].max()))
    rows.sort(reverse=True); print('   new bright orange shapes of 6+ px:',len(rows),'| longest %d px'%max([r[5] for r in rows] or [0]),'| widest %.1f px'%max([r[6] for r in rows] or [0]))
    for rr in rows[:5]: print('     %4d px  x %d-%d  y %d-%d  long %d  wide %.1f'%rr)
