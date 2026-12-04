exec(open('/tmp/fl/bc-count2.py').read().split("for f in sorted(set(F+X+S))")[0])
import sys
TAG=sys.argv[1]
def path3(side,f):
    if side=='cb': return path('cb',f)
    if side=='tip': return path('tip',f)
    return '/tmp/fl/%s-%s/f%06d.png'%(TAG,'C20' if f in F else 'CX',f)
tot={}
for f in sorted(set(F+X)):
    c=im(path3('cb',f)); km=capmask(c); cp=cap(c); wm=wordmask(c,words(cp) if cp else None); hm=himmask(c)
    rim=(ndi.binary_dilation(km,iterations=7)&~km) if km is not None else None
    print('played %d = cb4be3a6 file frame %d: cap %s; rim 7 px round it; words %s; him %s'%(f,f-SH,bx(km),bx(wm),bx(hm)))
    for side in ('tip','sum'):
        o=im(path3(side,f)); d=np.abs(c-o).max(axis=2); ho=himmask(o)
        hu=hm if ho is None else (ho if hm is None else (hm|ho))
        print('   %-4s against cb4be3a6: cap and word %s | rim %s | Click to submit %s | him %s'%(side,cm(d,km),cm(d,rim),cm(d,wm),cm(d,hu)))
        for name,m in (('cap and word',km),('rim',rim),('Click to submit',wm),('him',hu)):
            t=tot.setdefault((side,name),[0,0,0,0])
            if m is None: t[3]+=1; continue
            v=int((d[m]>=8).sum()); t[0]+=1; t[1]+=(1 if v==0 else 0); t[2]+=v
print()
for side in ('tip','sum'):
    for name in ('cap and word','rim','Click to submit','him'):
        t=tot[(side,name)]
        print('TOTAL %-4s %-16s: frames with the shape %d, of them at 0 px by 8+ %d, px by 8+ summed %d, shape not there on %d'%(side,name,t[0],t[1],t[2],t[3]))
