import sys
M='/home/user/workspace/wjae-mend/'; C='/home/user/workspace/wjae-piece/'
files=['src/pages/step1/real/%s.ts'%n for n in ('machine','machineShape','air','paper','paperSolve','shreds','shredsShape')]+['src/pages/step1/resume/index.ts','src/pages/step1/resume/script.ts']
def rep(s,a,b,n=1):
    assert s.count(a)==n,(a[:60],s.count(a)); return s.replace(a,b)
for f in files:
    s=open(M+f).read()
    if f.endswith('real/shreds.ts'):
        s=rep(s,"  arms.elbow = elbow\n","  Object.assign(arms, { elbow })\n")
    if f.endswith('script.ts'):
        s=rep(s,"export const CINE = { on: true }","export const CINE = { on: false }")
        s=rep(s,"export const DRAG_LONG = { on: true,","export const DRAG_LONG = { on: false,")
        s=rep(s,"count: { on: true,","count: { on: false,")
    if f.endswith('real/machine.ts'):
        s=rep(s,"export const ANSWER = { on: true,","export const ANSWER = { on: false,")
    for extra in sys.argv[1:]:
        pass
    open(C+f,'w').write(s)
print('written',len(files))
