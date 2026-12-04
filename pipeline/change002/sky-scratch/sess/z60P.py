import sys, re
root=sys.argv[1]; on=sys.argv[2]
def edit(path, reps):
    p=root+path; s=open(p).read()
    for a,b in reps:
        assert s.count(a)==1, (path,a[:60],s.count(a))
        s=s.replace(a,b)
    open(p,'w').write(s)
p=root+'/src/film-order.json'; s=open(p).read().rstrip()
assert s.endswith('\n}') and '"decisionWait"' not in s
s=s[:-2]+',\n  "decisionWait": {\n    "on": %s,\n    "unit": "decision",\n    "frames": 68\n  }\n}\n' % on
open(p,'w').write(s)
edit('/src/config.ts', [
 ("const uncutUnits = raw.film.units.filter(",
  """// The frames the wait panel of the Decision page stands longer in the film before its counter spins (change note 012 item 22), also of src/film-order.json; 0 when off.
// film.units keeps its number: the unit is that much longer here, its first beat ends that much later and every later beat of it comes that much later.
export const DECISION_WAIT = { unit: order.decisionWait.unit, frames: order.decisionWait.on ? order.decisionWait.frames : 0 } as const
const WAIT_SECONDS = DECISION_WAIT.frames / raw.film.fps
const WAIT_FIRST = raw.film.beats.find((b) => b.unit === DECISION_WAIT.unit)!
const later = (s: number): number => Number((s + WAIT_SECONDS).toFixed(9))
const waited = <B extends { id: string; unit: string; from: number; to: number }>(b: B): B => (WAIT_SECONDS > 0 && b.unit === DECISION_WAIT.unit ? { ...b, from: b.id === WAIT_FIRST.id ? b.from : later(b.from), to: later(b.to) } : b)
const uncutUnits = raw.film.units.filter("""),
 (" ? { ...u, seconds: u.seconds + FIGHT_EXTRA / raw.film.fps } : u))\n",
  " ? { ...u, seconds: u.seconds + FIGHT_EXTRA / raw.film.fps } : u))\n  .map((u) => (WAIT_SECONDS > 0 && u.id === DECISION_WAIT.unit ? { ...u, seconds: later(u.seconds) } : u))\n"),
 (".map(bordered).map(openingBeats).map(rested).map(long)\n", ".map(bordered).map(openingBeats).map(rested).map(long).map(waited)\n"),
 ("const CHANGED = OUT.length || way || LONGER > 0 || FIGHT_LONG || BORDERS || CUT_SECONDS > 0", "const CHANGED = OUT.length || way || LONGER > 0 || FIGHT_LONG || BORDERS || CUT_SECONDS > 0 || WAIT_SECONDS > 0"),
 ("      const into = FIGHT_LONG && u.id === FIGHT_UNIT ? fileFilm(start + frame - first) - start : frame - first + cut\n",
  "      const waitAt = Math.round(WAIT_FIRST.to * raw.film.fps)\n      const wait = u.id === DECISION_WAIT.unit && frame - first >= waitAt ? Math.min(frame - first - waitAt + 1, DECISION_WAIT.frames) : 0\n      const into = FIGHT_LONG && u.id === FIGHT_UNIT ? fileFilm(start + frame - first) - start : frame - first + cut - wait\n"),
])
p=root+'/tools/lib/paths.mjs'; s=open(p).read()
a="  if (!order.cutStep2 && !way && !rest && !long && !vacuum) return c\n"
assert s.count(a)==1
s=s.replace(a,"""  // The Decision page's longer wait, as src/config.ts has it: the unit that much longer, its first beat ending that much later, every later beat of it that much later.
  const wait = order.decisionWait && order.decisionWait.on ? order.decisionWait : null
  const waitFirst = wait ? c.film.beats.find((b) => b.unit === wait.unit).id : null
  const later = (s) => Number((s + wait.frames / c.film.fps).toFixed(9))
  const waited = (film) => (wait ? { ...film, units: film.units.map((u) => (u.id === wait.unit ? { ...u, seconds: later(u.seconds) } : u)), beats: film.beats.map((b) => (b.unit === wait.unit ? { ...b, from: b.id === waitFirst ? b.from : later(b.from), to: later(b.to) } : b)) } : film)
  if (!order.cutStep2 && !way && !rest && !long && !vacuum) return wait ? { ...c, film: waited(c.film) } : c
""")
m=re.search(r"  return \{ \.\.\.c, film: (\{ \.\.\.c\.film, units, beats: .*\}) \}\n\}\nexport const args", s)
assert m
s=s.replace(m.group(0), "  return { ...c, film: waited(%s) }\n}\nexport const args" % m.group(1))
open(p,'w').write(s)
edit('/src/pages/step5/timeline.ts', [
 ("// The film only. The line has no pauses and is 6 s, so the arrow does three things under it, each on a phrase, and no more.",
  """// The film only: how many film frames longer the wait panel stands before its counter spins (change note 012 item 22), from src/film-order.json; 0 is the film as it was. A visitor's wait is `AT.decide` and does not read it.
export const WAIT_HOLD_FRAMES = DECISION_WAIT.frames
const holdSteps = Math.round((WAIT_HOLD_FRAMES / config.film.fps) * config.sim.stepHz)
const decideSteps = Math.round(AT.decide * config.sim.stepHz)
// The film only: the page's own step with the hold taken out. Through the hold the page stands on its last step of the wait.
export const unheldStep = (n: number): number => (n < decideSteps ? n : n < decideSteps + holdSteps ? decideSteps - 1 : n - holdSteps)
export const unheldSecond = (time: number): number => time + (unheldStep(Math.floor(time * config.sim.stepHz)) - Math.floor(time * config.sim.stepHz)) / config.sim.stepHz

// The film only. The line has no pauses and is 6 s, so the arrow does three things under it, each on a phrase, and no more.""")])
p=root+'/src/pages/step5/timeline.ts'; s=open(p).read()
m=re.search(r"import \{([^}]*)\} from '\.\./\.\./config'", s); assert m, 'cfg import'
s=s.replace(m.group(0), "import {"+m.group(1).rstrip()+", DECISION_WAIT } from '../../config'"); open(p,'w').write(s)
p=root+'/src/pages/step5/index.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
rep("      const t = s.n / stepHz\n      if (s.skip) {","      const t = (s.mode === 'film' ? unheldStep(s.n) : s.n) / stepHz\n      if (s.skip) {")
rep("const part = s.mode === 'film' ? windowAt(s.n / stepHz) : null","const part = s.mode === 'film' ? windowAt(unheldStep(s.n) / stepHz) : null")
rep("script: (time: number): Pointer => pointerAt(marks, time),","script: (time: number): Pointer => pointerAt(marks, s.mode === 'film' ? unheldSecond(time) : time),")
m=re.search(r"import \{([^}]*)\} from './timeline'",s); assert m, 'imp'
s=s.replace(m.group(0),"import {"+m.group(1).rstrip()+", unheldSecond, unheldStep } from './timeline'")
open(p,'w').write(s)
