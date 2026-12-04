import sys; sys.path.insert(0,'/tmp/k1')
import srch2 as S, lensm as L, numpy as np, itertools
FR=[8982,8986,8990,8994,9000,9006,9012,9015,9018,9022,9026,9030,9032]
res=[]
for az,el,tall,lift in itertools.product(range(-175,-94,5),(4,8,12,16,22),(200,220,240),(0,25,50)):
    rows=S.ev(lambda h,o:(h[0],h[1],h[2]+lift),az,el,tall,frames=FR)
    if rows and S.ok(rows): res.append(('arrow',az,el,tall,lift,min(r['ex'] for r in rows),max(r['ex'] for r in rows),min(r['ey'] for r in rows),max(max([p[3] for p in r['pil'] if p[4]<r['hd']] or [0]) for r in rows)))
print('form (i)',len(res)); [print(x) for x in res[:60]]
res=[]
for az,el,tall,k,(ax,ay),lift in itertools.product(range(-175,-94,5),(4,8,12,16),(200,220,240,260),(0.75,0.85,0.92),((-180,-5),(-74,-5),(100,0)),(0,40)):
    rows=S.ev(lambda h,o:(ax+k*(h[0]-ax),ay+k*(h[1]-ay),k*h[2]+lift),az,el,tall,frames=FR)
    if rows and S.ok(rows) and all(r['hd']<=1.05*tall/0.849 for r in rows): res.append((az,el,tall,k,ax,lift,min(r['hx'] for r in rows),max(r['hx'] for r in rows),min(r['ex'] for r in rows),max(r['ex'] for r in rows),min(r['ey'] for r in rows),max(r['hd'] for r in rows)))
print('form (ii)',len(res)); [print(x) for x in res[:80]]
