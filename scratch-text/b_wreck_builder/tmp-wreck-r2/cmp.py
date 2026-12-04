import json,sys
t=sys.argv[1]
def L(s,m): return json.load(open(f'/tmp/wreck-r2/out-{t}-{s}-{m}.json'))
ref=L('base','le')
for s,m in [('base','lt'),('cam','le'),('cam','lt')]:
    b=L(s,m); d=[k for k in ref if ref[k]!=b.get(k)]
    print(f'{t}: base <= against {s} {"<=" if m=="le" else "<"}: {len(ref)} outputs, {len(d)} differ:', ', '.join(d))
