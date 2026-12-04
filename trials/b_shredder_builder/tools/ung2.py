# Reverses tonight's AX-5 work in a tree's files to the state of sheet AX-4 (set g2): the old slivers, the old end of a taken arm.
# usage: ung2.py <tree>
import sys,re
T=sys.argv[1].rstrip('/')+'/'
def rep(s,a,b):
    assert s.count(a)==1,(a[:70],s.count(a)); return s.replace(a,b)
p=T+'src/pages/step1/real/air.ts'; s=open(p).read()
i=s.index("// A TRIAL: what the cutters throw off him in the last pull"); j=s.index("const TOOTH_Q = "); s=s[:i]+s[j:]
s=rep(s,"chipFar: [16, 58]","chipQuick: [0.2, 0.37, 1.3, 0.8] as [number, number, number, number], chipLast: { from: [8, 14] as [number, number], far: 1.6, thin: 0.4, long: 1.5 }, chipFar: [16, 58]")
i=s.index("  const split = CINE.on && through < SPLIT.under\n"); j=s.index("  for (let i = 0; i < BLOWN.each * 2; i++) {")
old="""  for (let i = 0; i < AIR.chips; i++) {
    const q = (AIR.bits + i) * 2
    const h = (k: number): number => hash01(i, k + 70, seed)
    const born = (through * (through < AIR.chipQuick[0] ? AIR.chipQuick[3] : 0.9) * (i + h(1))) / AIR.chips
    const life = lerp(AIR.chipLife[0], AIR.chipLife[1], h(2)) * (through < AIR.chipQuick[0] ? AIR.chipQuick[1] : 1)
    const age = fed < 0 ? -1 : (fed - born) / life
    const on = age > 0 && age < 1
    const last = through < AIR.chipQuick[0]
    const side = h(3) < 0.5 ? -1 : 1
    const angle = CINE.on ? (side < 0 ? Math.PI : 0) + ASIDE.fan * (h(9) - 0.5) : 0.35 + 2.44 * h(3)
    const far = (CINE.on ? lerp(ASIDE.far[0], ASIDE.far[1], h(4)) : lerp(AIR.chipFar[0], AIR.chipFar[1], h(4))) * (last ? AIR.chipLast.far * clamp01(age) : Math.sin(Math.PI * clamp01(age)) ** 0.7)
    const x = (CINE.on ? side * (last ? lerp(AIR.chipLast.from[0], AIR.chipLast.from[1], h(5)) : lerp(ASIDE.from[0], ASIDE.from[1], h(5))) : (h(5) - 0.5) * 2 * AIR.half) + far * Math.cos(angle)
    const y = far * Math.sin(angle)
    const z = M.roller.z + M.roller.r + 3 + (CINE.on ? ASIDE.high * (through < AIR.chipQuick[0] ? AIR.chipQuick[2] : 1) : AIR.chipHigh) * Math.sin(Math.PI * clamp01(age))
    const size = lerp(AIR.chipSize[0], AIR.chipSize[1], h(6)) * (last ? AIR.chipLast.long : 1)
    const rot = h(7) * 6.28 + (last ? 5 : 14) * age
    const lean = last ? AIR.chipLast.thin : 0.4 + 0.6 * Math.abs(Math.cos(h(8) * 6.28 + 16 * age))
    quad(q, x + 0.45, y - 0.45, z - 0.2, size + 0.8, rot, lean, AIR.shade, on)
    quad(q + 1, x, y, z, size, rot, lean, AIR.paper, on)
  }
"""
s=s[:i]+old+s[j:]
s=rep(s,"    const since = split ? (n === 0 ? fed : -1) : (v[25 + n] ?? -1)\n","    const since = v[25 + n] ?? -1\n")
s=re.sub(r"      const t = since < 0 \? -1 : split \? .*\n      const on = t > 0 && t < 1 && \(split \|\| east > west\)\n","      const t = since < 0 ? -1 : (since + 1 / 60 - second * TOOTH.late) / lerp(TOOTH.life[0], TOOTH.life[1], h(9))\n      const on = t > 0 && t < 1 && east > west\n",s,count=1)
s=rep(s,"      const edge = split ? side * SPLIT.half : (side > 0 ? east : west) + side * (TOOTH.off + second * TOOTH.apart)\n","      const edge = (side > 0 ? east : west) + side * (TOOTH.off + second * TOOTH.apart)\n")
s=re.sub(r"      const north = split \? .*\n      const far = Math.min\(room, split \? .*\n","      const north = lerp(TOOTH.north[0], TOOTH.north[1], h(3)) + second * TOOTH.fan\n      const far = Math.min(room, lerp(TOOTH.far[0], TOOTH.far[1], h(4))) * (1 - (1 - clamp01(t)) ** 2)\n",s,count=1)
s=re.sub(r"      const oz = top \+ \(split \? .*\n","      const oz = top + lerp(TOOTH.high[0], TOOTH.high[1], h(5)) * 4 * t * (1 - t) - TOOTH.sink * t * t\n",s,count=1)
s=re.sub(r"      const turns = split \? .*\n","      const turns = lerp(TOOTH.turns[0], TOOTH.turns[1], h(10))\n",s,count=1)
s=re.sub(r"      const length = split \? .*\n","      const length = lerp(TOOTH.long[0], TOOTH.long[1], h(6))\n",s,count=1)
assert 'SPLIT' not in s and 'split' not in s
open(p,'w').write(s)
p=T+'src/pages/step1/real/shreds.ts'; s=open(p).read()
s=rep(s,"      o.parent.worldToLocal(from)\n      from.z = Math.min(from.z, BRACE.gone)\n      o.worldToLocal(o.parent.localToWorld(from))\n      to.copy(from)\n","      o.worldToLocal(from)\n      to.copy(from)\n")
s=rep(s," An arm the cutters have taken whole ends `gone` px over the page, under the line the rollers meet on, where no eye reaches.","")
s=rep(s,", lip: [1.5, 5] as [number, number], gone: 8 }",", lip: [1.5, 5] as [number, number] }")
open(p,'w').write(s)
p=T+'src/pages/step1/real/shredsShape.ts'; s=open(p).read()
i=s.index("// A hand the cutters draw in after its arm"); j=s.index("const GRAB = "); s=s[:i]+s[j:]
s=rep(s,"grip: 0.4, grown: 0, el: PAST(-1), lay: DRAWN(-1) }","grip: 0, grown: 0, el: PAST(-1) }")
s=rep(s,"grip: 0.4, grown: 0, el: PAST(1), lay: DRAWN(1) }","grip: 0, grown: 0, el: PAST(1) }")
open(p,'w').write(s)
print('reversed in',T)
