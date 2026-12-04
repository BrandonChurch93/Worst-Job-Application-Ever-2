import json,sys,re
d=json.load(open(sys.argv[1]))
st=d['steps']
mx=0
for s in st:
    for i,b in enumerate(s['b'][:4]):
        if b and 22.66<=s['t']<=23.88: mx=max(mx,b[4])
print('fastest',mx)
for s in st[::6]:
    if 22.64<=s['t']<=23.96:
        print(round(s['t'],3), [None if b is None else (round(b[0]-10,2), round(b[1]-26.5,2), b[2][:2], round(b[4])) for b in s['b'][:4]])
