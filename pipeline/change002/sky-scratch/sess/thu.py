import subprocess, hashlib, os, sys
T='/tmp/cc_s95'
out=subprocess.run(['git','-C','/tmp/sess/wj.git','ls-tree','-r','-l','thursday-bd814772'],capture_output=True,text=True).stdout
want={}
for l in out.splitlines():
    meta,p=l.split('\t'); mode,typ,h,size=meta.split(); want[p]=(h,int(size),mode)
skip=('references/','out/','scorecards/','pipeline/')
diff=[];miss=[]
for p,(h,size,mode) in want.items():
    if p.startswith(skip): continue
    q=os.path.join(T,p)
    if not os.path.isfile(q): miss.append(p); continue
    d=open(q,'rb').read(); g=hashlib.sha1(b'blob %d\0'%len(d)+d).hexdigest()
    if g!=h: diff.append(p)
stale=[]
for top in ('src','tests','tools','content','config'):
    for r,ds,fs in os.walk(os.path.join(T,top)):
        for f in fs:
            p=os.path.relpath(os.path.join(r,f),T)
            if p not in want: stale.append(p)
print('missing',len(miss),'differ',len(diff),'stale',len(stale))
print('differ:',diff[:40]); print('stale:',stale[:40])
sz=sum(want[p][1] for p in miss+diff); print('bytes to write',sz)
open('/tmp/sess/thu-get.txt','w').write('\n'.join(miss+diff)+'\n'); open('/tmp/sess/thu-stale.txt','w').write('\n'.join(stale)+'\n')
