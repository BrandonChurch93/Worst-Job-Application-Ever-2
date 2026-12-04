exec(open('/tmp/fl/bc-box.py').read())
exec(open('/tmp/fl/bc-count.py').read().split("def cnt")[0])
def capmask(a):
    r,g,b=a[:,:,0],a[:,:,1],a[:,:,2]
    m=(r>=200)&(g>=70)&(g<=150)&(b<=70)&(r-g>=80)
    lab,n=ndi.label(m)
    if n==0: return None
    best=None
    sl=ndi.find_objects(lab); sz=ndi.sum(m,lab,range(1,n+1))
    for k in range(n):
        ys,xs=sl[k]; w=xs.stop-xs.start; h=ys.stop-ys.start
        if sz[k]>=250 and w>=2.2*h and (best is None or sz[k]>sz[best]): best=k
    if best is None: return None
    return ndi.binary_fill_holes(ndi.binary_closing(lab==best+1,iterations=2))
def himmask(a):
    h=him(a)
    if h is None: return None
    x0,y0,x1,y1=h[1]; mx=a.max(axis=2); mn=a.min(axis=2)
    m=np.zeros(mx.shape,bool); sub=((mn>=225)&(mx-mn<22))|(mx<=28)
    lab,n=ndi.label(sub[y0:y1+1,x0:x1+1])
    if n==0: return None
    sz=ndi.sum(sub[y0:y1+1,x0:x1+1],lab,range(1,n+1))
    keep=np.isin(lab,[k+1 for k in range(n) if sz[k]>=12])
    m[y0:y1+1,x0:x1+1]=keep; return m
def wordmask(a,wb):
    if wb is None: return None
    lum=a.sum(axis=2)/3.0; sub=lum[wb[1]:wb[3]+1,wb[0]:wb[2]+1]; med=np.median(sub)
    t=sub<med-45
    if med<150 or t.sum()<120 or t.sum()>0.25*t.size: return None
    m=np.zeros(lum.shape,bool); m[wb[1]:wb[3]+1,wb[0]:wb[2]+1]=ndi.binary_dilation(t,iterations=1); return m
def cm(d,m):
    if m is None: return 'not there'
    c=d[m]; return '%d of %d px (%d by 8+, largest %d)'%(int((c>0).sum()),int(m.sum()),int((c>=8).sum()),int(c.max()))
def bx(m):
    if m is None: return None
    ys,xs=np.nonzero(m); return (int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max()))
for f in sorted(set(F+X+S)):
    c=im(path('cb',f)); km=capmask(c); cp=cap(c); wm=wordmask(c,words(cp) if cp else None); hm=himmask(c)
    rim=(ndi.binary_dilation(km,iterations=7)&~km) if km is not None else None
    print('played %d = cb4be3a6 file frame %d: cap %s; rim 7 px round it; words %s; him %s'%(f,f-SH,bx(km),bx(wm),bx(hm)))
    for side in ('tip','port'):
        o=im(path(side,f)); d=np.abs(c-o).max(axis=2); ho=himmask(o)
        hu=hm if ho is None else (ho if hm is None else (hm|ho))
        print('   %-4s against cb4be3a6: cap and word %s | rim %s | Click to submit %s | him %s'%(side,cm(d,km),cm(d,rim),cm(d,wm),cm(d,hu)))
