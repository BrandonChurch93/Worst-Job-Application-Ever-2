# The test state on the clean tip tree wjae-tip: the piece's files as they lie in its tree, the four switches ON, the acting helper's twin in src/cursor/act/arms.ts. For draws only; nothing of it is committed.
import subprocess, shutil
P='/home/user/workspace/wjae-piece/'; T='/home/user/workspace/wjae-tip/'
files=subprocess.check_output(['git','-C',P,'diff','--name-only','a4eee659']).decode().split()
def rep(s,a,b):
    assert s.count(a)==1,(a[:60],s.count(a)); return s.replace(a,b)
for f in files:
    s=open(P+f).read()
    if f.endswith('resume/script.ts'):
        s=rep(s,"export const CINE = { on: false }","export const CINE = { on: true }")
        s=rep(s,"export const DRAG_LONG = { on: false,","export const DRAG_LONG = { on: true,")
        s=rep(s,"count: { on: false,","count: { on: true,")
    if f.endswith('real/machine.ts'):
        s=rep(s,"export const ANSWER = { on: false,","export const ANSWER = { on: true,")
    open(T+f,'w').write(s)
shutil.copy('/home/user/workspace/scratch/twin/arms-twin.ts',T+'src/cursor/act/arms.ts')
print('test state written',len(files),files)
