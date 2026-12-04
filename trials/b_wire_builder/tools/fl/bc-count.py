exec(open('/tmp/fl/bc-box.py').read())
import os
SH=2525
F=[12462,12560,12572,12580,12600,12608,12615,12617,12620,12623,12625,12630,12640,12760,12885,12908,12914,12920,12943,12961]
X=[12890,12895,12900,12950]; S=[12625,12631,12637]
def path(side,f):
    if side=='cb':
        for d in ('bc-20','bc-X','bc-S'):
            p='/tmp/fl/%s/f%06d.png'%(d,f-SH)
            if os.path.exists(p) and ((d=='bc-20' and f in F) or (d=='bc-X' and f in X) or (d=='bc-S' and f in S and f not in F)): return p
    if side=='tip':
        for d,l in (('nt1-T',F),('bq-TX',X),('bp-Ton',S)):
            if f in l and (d!='bp-Ton' or f not in F): return '/tmp/fl/%s/f%06d.png'%(d,f)
    if side=='port':
        for d,l in (('bq-P20',F),('bq-PX',X),('bp-Pon',S)):
            if f in l and (d!='bp-Pon' or f not in F): return '/tmp/fl/%s/f%06d.png'%(d,f)
def cnt(d,b):
    if b is None: return 'no box'
    c=d[b[1]:b[3]+1,b[0]:b[2]+1]; return '%d px (%d by 8+, largest %d)'%(int((c>0).sum()),int((c>=8).sum()),int(c.max()))
def union(a,b):
    if a is None: return b
    if b is None: return a
    return (min(a[0],b[0]),min(a[1],b[1]),max(a[2],b[2]),max(a[3],b[3]))
boxes={}
for f in sorted(set(F+X+S)):
    c=im(path('cb',f)); cp=cap(c); bb=pad(cp,10) if cp else None; wb=words(cp) if cp else None
    hc=him(c); hb=hc[1] if hc else None
    print('played %d = cb4be3a6 file frame %d: button box %s; words box %s; his box on cb %s'%(f,f-SH,bb,wb,hb))
    for side in ('tip','port'):
        o=im(path(side,f)); d=np.abs(c-o).max(axis=2); ho=him(o); hb2=union(hb,ho[1] if ho else None)
        print('   %-4s against cb4be3a6: button %s | words %s | his figure %s in box %s | whole picture %d px (%d by 8+)'%(side,cnt(d,bb),cnt(d,wb),cnt(d,hb2),hb2,int((d>0).sum()),int((d>=8).sum())))
    boxes[f]=(bb,wb,hb)
import json; json.dump({str(k):v for k,v in boxes.items()},open('/tmp/r10/bc-boxes.json','w'))
