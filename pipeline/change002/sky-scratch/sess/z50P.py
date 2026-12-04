import sys
root=sys.argv[1]; frames=sys.argv[2]
p=root+'/src/pages/step5/timeline.ts'; s=open(p).read()
a="// The film only. The line has no pauses and is 6 s, so the arrow does three things under it, each on a phrase, and no more."
assert s.count(a)==1
add='''// The film only: how many film frames longer the wait panel stands before its counter spins (change note 012 item 22). 0 is the film as it was. A visitor's wait is `AT.decide` and does not read it.
export const WAIT_HOLD_FRAMES = %s
const holdSteps = Math.round((WAIT_HOLD_FRAMES / config.film.fps) * config.sim.stepHz)
const decideSteps = Math.round(AT.decide * config.sim.stepHz)
// The film only: the page's own step with the hold taken out. Through the hold the page stands on its last step of the wait.
export const unheldStep = (n: number): number => (n < decideSteps ? n : n < decideSteps + holdSteps ? decideSteps - 1 : n - holdSteps)
export const unheldSecond = (time: number): number => time + (unheldStep(Math.floor(time * config.sim.stepHz)) - Math.floor(time * config.sim.stepHz)) / config.sim.stepHz

''' % frames
s=s.replace(a,add+a); open(p,'w').write(s)
p=root+'/src/pages/step5/index.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
rep("      const t = s.n / stepHz\n      if (s.skip) {","      const t = (s.mode === 'film' ? unheldStep(s.n) : s.n) / stepHz\n      if (s.skip) {")
rep("const part = s.mode === 'film' ? windowAt(s.n / stepHz) : null","const part = s.mode === 'film' ? windowAt(unheldStep(s.n) / stepHz) : null")
rep("script: (time: number): Pointer => pointerAt(marks, time),","script: (time: number): Pointer => pointerAt(marks, s.mode === 'film' ? unheldSecond(time) : time),")
import re
m=re.search(r"import \{([^}]*)\} from './timeline'",s); assert m, 'imp'
s=s.replace(m.group(0),"import {"+m.group(1).rstrip()+", unheldSecond, unheldStep } from './timeline'")
open(p,'w').write(s)
