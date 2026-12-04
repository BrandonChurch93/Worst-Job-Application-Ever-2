import re, subprocess, sys
R='/home/user/workspace/wjae'
def git(*a, inp=None):
    return subprocess.run(['git','-C',R,*a],input=inp,capture_output=True,text=True,check=True).stdout
def hunks(path):
    s=git('diff','-U0','f11d657e','--',path)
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
    head=git('show','f11d657e:'+path).split('\n')
    for a,b,new,old in sorted(sel,key=lambda h:-h[0]):
        if b==0: head[a:a]=new
        else:
            assert head[a-1:a-1+b]==old,(path,a)
            head[a-1:a-1+b]=new
    return '\n'.join(head)
def stage(path,text):
    blob=subprocess.run(['git','-C',R,'hash-object','-w','--stdin'],input=text,capture_output=True,text=True,check=True).stdout.strip()
    git('update-index','--add','--cacheinfo','100644,'+blob+','+path)
I='src/arena/lava/index.ts'; U='src/arena/lava/under.ts'; T='tests/c8s-arena-lava.test.ts'
hi=hunks(I); hu=hunks(U); ht=hunks(T)
assert len(hi)==53 and len(ht)==6, (len(hi),len(hu),len(ht))
h2=hi[2]; assert 'banks:' in h2[2][-2] and h2[2][-1].lstrip().startswith('river:') and len(h2[2])==12
h2r=(h2[0],h2[1],h2[2][:4]+[h2[2][-1]],h2[3])
RIV=[hi[i] for i in (0,1,11,15,17,18,19,50,51)]
BNK=[hi[i] for i in (10,12,13,14,16)]
uR=[hu[i] for i in range(len(hu)) if 'facet' not in '\n'.join(hu[i][2]) and 'lava-under-5' not in '\n'.join(hu[i][2])]
uS=[h for h in hu if h not in uR]
print('under river hunks',len(uR),'stone hunks',len(uS))
t0,t1,t2,t3,t4,t5=ht
n5=t5[2]
assert n5[1].startswith("describe('what a jet throws") and n5[18].startswith("describe('the wisps") and n5[28].startswith("describe('the banks") and n5[47].startswith("describe('the lava\\'s light on a faceted stone"), [n5[i][:30] for i in (1,18,28,47)]
imp=(t1[0],t1[1],[t1[3][0],t1[2][1],t1[3][1]],t1[3])
assert 'WISP_DAY' in t1[2][1]
step=sys.argv[1]
if step=='river':
    stage(I,build(I,RIV+[h2r])); stage(U,build(U,uR)); stage('src/arena/props.ts',open(R+'/src/arena/props.ts').read()); stage(T,build(T,[t3,t4]))
elif step=='wisps':
    stage('src/arena/finish.ts',open(R+'/src/arena/finish.ts').read()); stage(T,build(T,[t3,t4,imp,(t5[0],0,n5[17:27],[])]))
elif step=='banks':
    stage(I,build(I,RIV+[h2]+BNK)); stage(T,build(T,[t3,t4,imp,(t5[0],0,n5[17:46],[])]))
elif step=='stone':
    stage(U,build(U,uR+uS)); stage(T,build(T,[t0,t3,t4,imp,(t5[0],0,n5[17:72],[])]))
print(git('diff','--cached','--stat'))
