import json,re,sys
def rows(lg):
    R={}
    for ln in open(lg):
        m=re.match(r'EM (\d+) (\{.*\})',ln)
        if m: R[int(m.group(1))]=json.loads(m.group(2))
    return R
A=rows(sys.argv[1]); B=rows(sys.argv[2]) if len(sys.argv)>2 else {}
def thrown(d):
    # the arrow lamp (power 6, reach 144, white) joined into a light of longer reach
    return [l for l in d['l'] if l[3]>=5.5 and l[4]>144.5]
def fmt(d): return 'asked %2d, given %d, arrow lamp thrown: %s'%(len(d['e']),len(d['l']),'; '.join('power %.1f reach %.0f'%(l[3],l[4]) for l in thrown(d)) or 'no')
over=[f for f in sorted(A) if len(A[f]['e'])>6]; thr=[f for f in sorted(A) if thrown(A[f])]
print('AS IT STANDS frames',len(A),'over the pool',len(over),'arrow lamp thrown on',len(thr),thr)
if B:
    overb=[f for f in sorted(B) if len(B[f]['e'])>6]; thrb=[f for f in sorted(B) if thrown(B[f])]
    print('TRIAL frames',len(B),'over the pool',len(overb),'arrow lamp thrown on',len(thrb),thrb)
for f in sorted(A):
    if len(A[f]['e'])>6 or (f in B and A[f]['e']!=B[f]['e']): print(f,'stands:',fmt(A[f]),'| trial:',fmt(B[f]) if f in B else '-')
