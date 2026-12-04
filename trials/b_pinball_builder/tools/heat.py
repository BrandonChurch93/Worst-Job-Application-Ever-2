import re
p='src/pages/step3/show.ts'
s=open(p).read()
i=s.index('// How hot a strike is'); j=s.index('// The trail of the clear ball')
block=s[i:j]
s=s[:i]+s[j:]
s=s.replace("import { CHAIN, HEAT, HELD, TRAIL, waveAt } from '../../table/show'","import { CHAIN, HELD, TRAIL, waveAt } from '../../table/show'")
open(p,'w').write(s)
p='src/pages/step3/strikes.ts'
s=open(p).read()
a="export function strikeShapes("
assert a in s
s=s.replace(a,block+a,1)
s=s.replace("import type { TableEvent } from '../../table/physics'","import type { TableEvent } from '../../table/physics'\nimport { HEAT } from '../../table/show'")
old="v: [age, ring[i + 4]!, ring[i + 5]!, ring[i]!] })"
assert old in s
s=s.replace(old,"v: [age, ring[i + 4]!, ring[i + 5]!, ring[i]!, heatOf(ring, i)] })")
open(p,'w').write(s)
p='src/table/show.ts'
s=open(p).read()
old=[l for l in s.split('\n') if l.startswith('export const HEAT')][0]
cm=[l for l in s.split('\n') if l.startswith('// Strikes that follow each other')][0]
s=s.replace(cm,"// Strikes that follow each other inside `seconds` build a heat from 0 to 1, full at `full` strikes; a full heat draws the sparks `sparks` times as long, the ring `ring` times as wide and the flash at the strike `core` times as big, and takes their colour `tint` of the way from gold to a blue white.")
s=s.replace(old,"export const HEAT = { seconds: 0.5, full: 5, sparks: 1.5, ring: 1.4, core: 1.5, tint: 0.6 }")
open(p,'w').write(s)
p='src/table/real/lights/fx.ts'
s=open(p).read()
s=s.replace("import { BALL } from '../../layout'","import { BALL } from '../../layout'\nimport { HEAT } from '../../show'")
s=s.replace("its loot (0 none, 1 coins, 2 paper) and its serial.","its loot (0 none, 1 coins, 2 paper), its serial and its heat (0 to 1, how many strikes fell just before it).")
s=s.replace("const RIM: [number, number, number] = [0.3, 1.5, 2.4]","const RIM: [number, number, number] = [0.3, 1.5, 2.4]\nconst FIERCE: [number, number, number] = [2.4, 3.1, 3.8]")
old="    const hot = HOT[serial % HOT.length]!\n"
assert old in s
s=s.replace(old,"    const heat = Math.max(0, Math.min(1, s.v![4] ?? 0))\n    const warm = HOT[serial % HOT.length]!\n    const hot = warm.map((c, i) => c + (FIERCE[i]! - c) * HEAT.tint * heat)\n")
old="const long = Math.hypot(speed, vz) * FX.sparkLong * BALL * (0.4 + 0.6 * k)"
assert old in s
s=s.replace(old,"const long = Math.hypot(speed, vz) * FX.sparkLong * BALL * (0.4 + 0.6 * k) * (1 + (HEAT.sparks - 1) * heat)")
old="const r = (0.4 + (FX.ringTo[hard]! - 0.4) * (1 - (1 - u) * (1 - u))) * BALL"
assert old in s
s=s.replace(old,"const r = (0.4 + (FX.ringTo[hard]! * (1 + (HEAT.ring - 1) * heat) - 0.4) * (1 - (1 - u) * (1 - u))) * BALL")
old="const r = FX.core[hard]! * (0.5 + 0.5 * u) * BALL"
assert old in s
s=s.replace(old,"const r = FX.core[hard]! * (1 + (HEAT.core - 1) * heat) * (0.5 + 0.5 * u) * BALL")
for a,b in [("hot[0] *","hot[0]! *"),("hot[1] *","hot[1]! *"),("hot[2] *","hot[2]! *")]:
    s=s.replace(a,b)
open(p,'w').write(s)
p='tests/b-pinball.test.ts'
s=open(p).read()
old="s.v!.length === 4"
assert old in s
s=s.replace(old,"s.v!.length === 5")
open(p,'w').write(s)
print('ok')
