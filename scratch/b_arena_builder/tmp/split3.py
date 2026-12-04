import re, subprocess, sys
R='/home/user/workspace/wjae'; BASE='deb6c39a'
def git(*a, inp=None):
    return subprocess.run(['git','-C',R,*a],input=inp,capture_output=True,text=True,check=True).stdout
def hunks(path):
    s=git('diff','-U0',BASE,'--',path)
    out=[]
    for p in re.split(r'(?m)^(?=@@ )',s)[1:]:
        ls=p.split('\n')
        m=re.match(r'@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@',ls[0])
        a=int(m.group(1)); b=1 if m.group(2) is None else int(m.group(2))
        new=[l[1:] for l in ls[1:] if l.startswith('+')]
        old=[l[1:] for l in ls[1:] if l.startswith('-')]
        assert len(old)==b,(path,ls[0])
        out.append((a,b,new,old))
    return out
def build(path, sel):
    head=git('show',BASE+':'+path).split('\n')
    for a,b,new,old in sorted(sel,key=lambda h:-h[0]):
        if b==0: head[a:a]=new
        else:
            assert head[a-1:a-1+b]==old,(path,a)
            head[a-1:a-1+b]=new
    return '\n'.join(head)
def stage(path,text):
    blob=subprocess.run(['git','-C',R,'hash-object','-w','--stdin'],input=text,capture_output=True,text=True,check=True).stdout.strip()
    git('update-index','--add','--cacheinfo','100644,'+blob+','+path)
I='src/arena/lava/index.ts'; T='tests/c8s-arena-lava.test.ts'
keys=["melt:","lavaRafts","meltK","LAVA.melt"]
hi=[h for h in hunks(I) if any(k in '\n'.join(h[2]) for k in keys)]
ht=[h for h in hunks(T) if any("open melt and the roar" in l for l in h[2])]
print(len(hi),len(ht),[ (h[0],h[1],len(h[2])) for h in hi+ht])
ti=build(I,hi); tt=build(T,ht)
open('/tmp/commit-index.ts','w').write(ti)
stage(I,ti); stage(T,tt)
print(git('diff','--cached','--stat'))
