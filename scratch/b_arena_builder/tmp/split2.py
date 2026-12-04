import re, subprocess, sys
R='/home/user/workspace/wjae'
def git(*a, inp=None):
    return subprocess.run(['git','-C',R,*a],input=inp,capture_output=True,text=True,check=True).stdout
def pick(path, keys):
    s=git('diff','-U0','HEAD','--',path)
    parts=re.split(r'(?m)^(?=@@ )',s)
    head=parts[0]; sel=[p for p in parts[1:] if any(k in p for k in keys)]
    print(path,'hunks',len(parts)-1,'taken',len(sel))
    for p in sel: print('  ',p.split('\n')[0][:60])
    return head+''.join(sel)
patch=pick('src/arena/lava/index.ts',sys.argv[1].split(','))+pick('tests/c8s-arena-lava.test.ts',["open melt and the roar"])
open('/tmp/split2.patch','w').write(patch)
