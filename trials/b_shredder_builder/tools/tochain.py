import shutil,sys
M='/home/user/workspace/wjae-mend/'; C='/home/user/workspace/wjae-chain/'
files=['src/pages/step1/real/%s.ts'%n for n in ('machine','machineShape','air','paper','paperSolve','shreds','shredsShape')]+['src/pages/step1/resume/index.ts','src/pages/step1/resume/script.ts']
def rep(s,a,b,n=1):
    assert s.count(a)==n,(a[:60],s.count(a)); return s.replace(a,b)
for f in files:
    s=open(M+f).read()
    if f.endswith('real/shreds.ts'):
        s=rep(s,"const SOFT = { way: 1, bend: 0.03, swing: 2.5, until: 72, out: 12 }\n","")
        s=rep(s,"rot: flat.rot + (SOFT.way === 2 ? SOFT.swing * (TWIN.pose?.bend ?? 0) * (0.6 + 0.4 * h(7)) : 0), tilt: 0, below: lip, out: share","tilt: 0, below: lip, out: share")
        s=rep(s,"(since - (SOFT.way === 1 ? SOFT.until : REAR.until)) / (SOFT.way === 1 ? SOFT.out : REAR.out)","(since - REAR.until) / REAR.out")
        s=rep(s,"    if (twin.arms && SOFT.way === 1) {\n      look.bend = Math.max(-SOFT.bend, Math.min(SOFT.bend, look.bend))\n    }\n","")
    if f.endswith('real/shreds.ts'):
        s=rep(s,"  arms.elbow = elbow\n","  Object.assign(arms, { elbow })\n")
    if f.endswith('resume/index.ts'):
        s=rep(s,"const STIFF = { on: true, over: 8 / 60 }\n","")
        s=rep(s,"(STIFF.on && i === 1 ? sum + (BITTEN.swing + B.lean[i]! - B.lean[i - 1]!) * smooth((u - from) / STIFF.over) : sum + BITTEN.swing * blow(from) + BITTEN.whip * bump(from) + (B.lean[i]! - (i ? B.lean[i - 1]! : 0)) * strain(from + BITTEN.blow))","sum + BITTEN.swing * blow(from) + BITTEN.whip * bump(from) + (B.lean[i]! - (i ? B.lean[i - 1]! : 0)) * strain(from + BITTEN.blow)")
    if f.endswith('script.ts'):
        s=rep(s,"export const CINE = { on: true }","export const CINE = { on: false }")
        s=rep(s,"export const DRAG_LONG = { on: true,","export const DRAG_LONG = { on: false,")
        s=rep(s,"count: { on: true,","count: { on: false,")
    if f.endswith('real/machine.ts'):
        s=rep(s,"export const ANSWER = { on: true,","export const ANSWER = { on: false,")
    assert 'SOFT.' not in s and 'STIFF' not in s
    open(C+f,'w').write(s)
print('written',len(files))
