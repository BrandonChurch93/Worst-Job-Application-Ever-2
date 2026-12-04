import json,sys,re
rows=[json.loads(l) for l in open(sys.argv[1])]
def cls(r):
    if not r['same']: return 'S'
    if not r['late']: return 'L'
    return 'N'
runs=[]
for r in rows:
    c=cls(r); R=int(r['at'].split('.')[0])
    if runs and runs[-1][0]==c: runs[-1][2]=r['at']; runs[-1][3]+=1
    else: runs.append([c,r['at'],r['at'],1])
print('steps',len(rows),'S',sum(1 for r in rows if cls(r)=='S'),'L',sum(1 for r in rows if cls(r)=='L'),'N',sum(1 for r in rows if cls(r)=='N'))
for c,a,b,n in runs:
    if n>=1: print(c,a,b,n)
