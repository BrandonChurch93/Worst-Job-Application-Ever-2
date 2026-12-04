exec(open('/tmp/fl/bc-count2.py').read().split("for f in sorted(set(F+X+S))")[0])
import sys
A,B=sys.argv[1],sys.argv[2]
TEN=[12608,12630,12885,12890,12895,12900,12908,12914,12920,12943]
def p(side,f):
    if side in ('cb','tip'): return path(side,f)
    return '/tmp/fl/sd-%s-C10/f%06d.png'%(side,f)
bad=0; worse=0
def n8(d,m): return None if m is None else int((d[m]>=8).sum())
for f in TEN:
    c=im(p('cb',f)); km=capmask(c); cp=cap(c); wm=wordmask(c,words(cp) if cp else None); hm=himmask(c)
    rim=(ndi.binary_dilation(km,iterations=7)&~km) if km is not None else None
    print('played %d = cb4be3a6 file frame %d: cap %s; words %s; him %s'%(f,f-SH,bx(km),bx(wm),bx(hm)))
    tipn=None
    for side,label in (('tip','tip a4eee659'),(A,'sum with acting'),(B,'sum without ')):
        o=im(p(side,f)); d=np.abs(c-o).max(axis=2); ho=himmask(o)
        hu=hm if ho is None else (ho if hm is None else (hm|ho))
        print('   %-16s against cb4be3a6: cap and word %s | rim %s | Click to submit %s | him %s'%(label,cm(d,km),cm(d,rim),cm(d,wm),cm(d,hu)))
        v=[n8(d,km),n8(d,rim),n8(d,wm),n8(d,hu)]
        if side=='tip': tipn=v
        elif side==A:
            for x,y in zip(v,tipn):
                if x is not None and y is not None and x>y: worse=1
    a=im(p(A,f)); b=im(p(B,f)); d=np.abs(a-b).max(axis=2)
    ha=himmask(a); hb=himmask(b); hu=hm
    for m in (ha,hb):
        if m is not None: hu=m if hu is None else (hu|m)
    print('   sum with acting against sum without: cap and word %s | rim %s | Click to submit %s | him %s | whole picture %d px at all, %d by 8+'%(cm(d,km),cm(d,rim),cm(d,wm),cm(d,hu),int((d>0).sum()),int((d>=8).sum())))
    for m in (km,rim,hu):
        if m is not None and (d[m]>0).any(): bad=1
print('RESULT: sum with acting against sum without, cap, rim and him at 0 px on all ten: %s; sum with acting against cb4be3a6 no worse than the tip by 8+ on every shape: %s'%('yes' if bad==0 else 'NO','yes' if worse==0 else 'NO'))
sys.exit(bad or worse)
