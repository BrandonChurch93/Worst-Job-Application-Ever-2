# Wiring's scratch pose hook for a tree whose sceneShot is the tip's (the camera helper's hook asks for its own return line). Run from the root of a scratch tree. Never commit.
p = 'src/boss/film/shots.ts'
s = open(p).read()
k = 'export function sceneShot(frame: number, at: number, pointer: V3, boss: V3): Shot | null {\n'
assert s.count(k) == 1
s = s.replace(k, 'function sceneShotZ(frame: number, at: number, pointer: V3, boss: V3): Shot | null {\n')
s = s.replace("import { arrowAt, fightAt } from './path'\n", "import { arrowAt, fightAt } from './path'\nimport { fightClock } from '../fight/score'\n")
assert 'fightClock' in s
s += '''
export function sceneShot(frame: number, at: number, pointer: V3, boss: V3): Shot | null {
  const zz = sceneShotZ(frame, at, pointer, boss)
  if (zz) ((globalThis as { __zzShots?: unknown[] }).__zzShots ??= []).push({ frame, at, seen: at, own: fightClock(at), row: sceneRow(frame)?.name, fighter: fighter(at), pointer, boss, eye: zz.pose.eye, target: zz.pose.target, who: String(new Error().stack).split('\\n').slice(2, 6).map((l) => l.trim().replace(/^at /, '')).join(' < ') })
  return zz
}
'''
open(p, 'w').write(s)
print('hook in')
