import sys
root,up,droop,upOver,droopAt,droopOver,backOver=sys.argv[1:8]
p=root+'/src/pages/step5/timeline.ts'; s=open(p).read()
a="export const unheldSecond ="
assert s.count(a)==1
s=s.replace(a,"""// The film only, inside the hold: the arrow's point turns to the counter, holds, droops, and is back as the hold ends. Turns in radians from upright, the rest in film frames from the hold's start.
export const HOLD_ACT = { up: %s, droop: %s, upOver: %s, droopAt: %s, droopOver: %s, backOver: %s } as const
const eased = (u: number): number => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v) }
// The turn asked of the arrow on step `n`, or null outside the hold. `rest` is the turn it has by itself.
export function holdAim(n: number, rest: number): number | null {
  const f = ((n - decideSteps) / config.sim.stepHz) * config.film.fps
  if (holdSteps <= 0 || f < 0 || f >= WAIT_HOLD_FRAMES) return null
  const a = HOLD_ACT
  const up = rest + (a.up - rest) * eased(f / a.upOver)
  const down = up + (a.droop - a.up) * eased((f - a.droopAt) / a.droopOver)
  return down + (rest - down) * eased((f - (WAIT_HOLD_FRAMES - a.backOver)) / a.backOver)
}
export const holdEnds = (n: number): boolean => holdSteps > 0 && n === decideSteps + holdSteps
"""%(up,droop,upOver,droopAt,droopOver,backOver)+a)
open(p,'w').write(s)
p=root+'/src/pages/step5/index.ts'; s=open(p).read()
a="      if (s.phase === 'wait') {\n        if (s.n === 0) cursor.act('nervous')"
assert s.count(a)==1
s=s.replace(a,"""      if (s.mode === 'film') {
        const turn = holdAim(s.n, FEEL.nervous.lean)
        if (turn !== null) cursor.aim(turn)
        else if (holdEnds(s.n)) cursor.aim(null)
      }
"""+a)
a=", unheldSecond, unheldStep } from './timeline'"
assert s.count(a)==1
s=s.replace(a,", unheldSecond, unheldStep, holdAim, holdEnds } from './timeline'\nimport { FEEL } from '../../cursor/act/feel'")
open(p,'w').write(s)
