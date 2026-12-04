import json
B=json.load(open('/tmp/wreck-r2/top-base-len.json')); C=json.load(open('/tmp/wreck-r2/top-cam-len.json'))
def inpic(b,m=12):
    return b is not None and b[2]+m>=0 and b[0]-m<=959 and b[3]+m>=0 and b[1]-m<=539
diff=[(b['f']) for b,c in zip(B,C) if b.get('eye')!=c.get('eye') or b.get('row')!=c.get('row') or b.get('fov')!=c.get('fov')]
print('frames 9667..10440 where the lens (row, eye, fov) differs base vs cam:',len(diff), (diff[0],diff[-1]) if diff else '')
print('boxes differ for same name base vs cam:', sum(1 for b,c in zip(B,C) if any(b.get(k)!=c.get(k) for k in ('old','new','stump'))))
def runs(R,name):
    out=[];cur=None
    for r in R:
        key=(r['row'], inpic(r.get(name)) if r['row'] else None)
        if cur and cur[0]==key: cur[2]=r['f']
        else:
            cur=[key,r['f'],r['f']]; out.append(cur)
    return out
for name in ('old','new','stump'):
    print('---',name,': view, in picture with 12 px margin?, own frames from-to')
    for k,a,b in runs(C,name): print('  ',k[0],'IN' if k[1] else ('out' if k[1] is False else 'no lens'),a,b)
for f,pl in ((9937,12462),(10046,12571),(10106,0),(10250,0),(10370,12895),(10395,12920),(10418,12943),(10436,12961)):
    r=C[f-9667]
    print('own',f,'played',pl,'row',r['row'],'eye',r.get('eye'),'fov',r.get('fov'),'old',r.get('old'),'new',r.get('new'),'stump',r.get('stump'),'button',r.get('button'))
