import os,hashlib,sys,collections
rem=set(l.strip() for l in open('/tmp/remote-objs.txt'))
EXT=('.ts','.mjs','.js','.py','.sh','.patch','.diff','.glsl','.md')
skip_top={'pb','t0','t1','t2','t3','fly','repo'}
out=[];by=collections.Counter();byb=collections.Counter();tot=collections.Counter()
for top in sorted(os.listdir('.')):
    if top in skip_top: continue
    paths=[]
    if os.path.isfile(top): paths=[top]
    else:
        for dp,dn,fn in os.walk(top):
            dn[:]=[d for d in dn if d not in('node_modules','.git','__pycache__')]
            paths+= [os.path.join(dp,f) for f in fn]
    for p in paths:
        if not p.endswith(EXT) or os.path.islink(p): continue
        try: d=open(p,'rb').read()
        except OSError: continue
        if len(d)>2_000_000: continue
        tot[top if os.path.isdir(top) else '(root)']+=1
        b=hashlib.sha1(b'blob %d\0'%len(d)+d).hexdigest()
        if b not in rem:
            k=top if os.path.isdir(top) else '(root)'
            by[k]+=1; byb[k]+=len(d); out.append((len(d),hashlib.md5(d).hexdigest(),p))
for k in sorted(tot): print(k,'code files',tot[k],'not on remote',by[k],byb[k],'bytes')
print('TOTAL not on remote',sum(by.values()),sum(byb.values()))
open('/tmp/inv-local.txt','w').write(''.join(f'{a} {b} {c}\n' for a,b,c in out))
