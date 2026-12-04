p='src/scenes/pinball/kit/fx-pay.ts'
s=open(p).read()
def rep(a,b,c=1):
    global s
    assert s.count(a)==c, (s.count(a), a[:80])
    s=s.replace(a,b)
i=s.index("export function flash(out: DrawList")
j=s.index("\n}\n",i)+3
s=s[:j]+"""// A flash that is not opened anywhere (no one is before it), and a flash by its bare numbers: the place is the flash's own middle.
const WHOLE = [0, 0, 0, 2]
function flashOn(out: DrawList, at: Place, age: number, gold: boolean, hero: number[], size: number, life: number): void {
  if (age < 0 || age >= life) return
  out.push(mark(`flash.${Math.round(at.x * 10)}_${Math.round(at.y * 10)}_${Math.round(at.z * 10)}`, at, [(age * FLASH.life) / life, gold ? 1 : 0, ...hero, size, -1, 1]))
}
"""+s[j:]
rep("uFill: { value: -1 }, uWhite: { value: 1 } },","uFill: { value: -1 }, uWhite: { value: 1 }, uOpen: { value: 1 } },")
rep("uniform float uWhite;\nvarying vec2 vUv;\nvarying vec2 vHero;\nvarying vec2 vFrame;\n${NOISE}","uniform float uWhite;\nuniform float uOpen;\nvarying vec2 vUv;\nvarying vec2 vHero;\nvarying vec2 vFrame;\n${NOISE}")
a="length(vUv - vHero) * uSize);\n"
assert s.count(a)==1
s=s.replace(a,a+"  hole = mix(1.0, hole, uOpen);\n")
rep("      u.uWhite!.value = v[8] ?? 1\n","      u.uWhite!.value = v[8] ?? 1\n      u.uOpen!.value = (v[5] ?? 0) > 1 ? 0 : 1\n")
rep("const PIPE = { count: 22, lag: [0.75, 3.4], round: 24,","const PIPE = { count: 26, lag: [0.75, 9], round: 9,")
open(p,'w').write(s)
