import sys,re
A=int(sys.argv[1]) if len(sys.argv)>1 else 7026
rows=[l for l in sys.stdin if 'ball px' in l]
b=[(float(re.search(r'ball px a frame ([0-9.]+)',l).group(1)),float(re.search(r'picture ([0-9.]+)',l).group(1)),int(l.split()[0]),l.split()[2]) for l in rows]
b=[r for r in b if A<=r[2]<=7085]
mv=[r for r in b if r[1]>0.05]
print('view moves',mv[0][2],'to',mv[-1][2])
pk=max(b,key=lambda r:r[0]); ov=[r[2] for r in b if r[0]>25]
print('ball peak',pk[0],'at',pk[2],'| over 25 on',ov[:1],ov[-1:],len(ov),'frames')
pp=max(b,key=lambda r:r[1]); print('page peak',pp[1],'at',pp[2])
print('ball place by frame:',' '.join('%d:%s'%(r[2],r[3]) for r in b[::3]))
print('ball px a frame:',' '.join('%d:%.0f'%(r[2],r[0]) for r in b[::3]))
print('page px a frame:',' '.join('%d:%.0f'%(r[2],r[1]) for r in b[::3]))
