exec(open('/tmp/fl/bc-count2.py').read().split("for f in sorted(set(F+X+S))")[0])
f=12608
c=im(path('cb',f)); km=capmask(c); rim=ndi.binary_dilation(km,iterations=7)&~km
for side,p in (('tip',path('tip',f)),('sum B of 31','/tmp/fl/sd-Bs15-C10/f012608.png')):
    o=im(p); d=np.abs(c-o).max(axis=2)
    ys,xs=np.nonzero(rim&(d>=8))
    print(side,'against cb4be3a6, rim px by 8+:',len(xs),'box',(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())) if len(xs) else None)
    for x,y in sorted(zip(xs.tolist(),ys.tolist())): print('   x %d y %d: cb %s, %s %s, differs %d'%(x,y,tuple(int(v) for v in c[y,x]),side,tuple(int(v) for v in o[y,x]),int(d[y,x])))
    ys,xs=np.nonzero(d>=8); print('   whole picture px by 8+:',len(xs),'box',(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())) if len(xs) else None)
print('cap box on cb4be3a6',bx(km),'rim = the ring 7 px wide round the cap shape, box',bx(rim),'picture size',c.shape[1],'x',c.shape[0])
