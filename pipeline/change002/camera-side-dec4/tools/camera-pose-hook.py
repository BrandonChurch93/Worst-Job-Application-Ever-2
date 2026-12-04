# Camera helper's pose dump hook. Run from the root of a scratch tree: python3 camera-pose-hook.py
# It rewrites sceneShot in src/boss/film/shots.ts so that every call leaves one row in globalThis.__zzShots. Scratch only: restore with git checkout HEAD -- src/boss/film/shots.ts (or git stash) and never commit it.
import re
p = 'src/boss/film/shots.ts'
s = open(p).read()
i = s.index('export function sceneShot(')
j = s.index('\n}\n', i)
body = s[i:j]
m = re.search(r'\n  return (shotIn\(r, r\.a, ownOf\((\w+)\) \?\? \w+, [^\n]*\))\n?$', body)
assert m, 'the return line of sceneShot is not as expected'
t = m.group(2)
hook = (
    "\n  const zz = " + m.group(1) +
    "\n  ;((globalThis as { __zzShots?: unknown[] }).__zzShots ??= []).push({ frame, at, seen: " + t + ", own: ownOf(" + t + "), row: r.name, fighter: fighter(" + t + "), pointer, boss, eye: zz.pose.eye, target: zz.pose.target, who: String(new Error().stack).split('\\n').slice(2, 6).map((l) => l.trim().replace(/^at /, '')).join(' < ') })"
    "\n  return zz"
)
s = s[:i] + body[:m.start()] + hook + s[j:]
open(p, 'w').write(s)
print('hook in, time read from', t)
