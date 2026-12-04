p='src/scenes/pinball/kit/fx-pay.ts'
s=open(p).read()
def rep(a,b,c=1):
    global s
    assert s.count(a)==c, (s.count(a), a[:80])
    s=s.replace(a,b)
rep("on the frame; `size`: against the plain flash (1). The flash is open","on the frame; `size`: against the plain flash (1); `life`: frames it lives, where it is to stand longer than the plain 9. The flash is open")
rep("export function flash(out: DrawList, a: { at: Place; age: number; gold?: boolean; ball?: Place; size?: number }): void {\n  if (a.age < 0 || a.age >= FLASH.life) return","export function flash(out: DrawList, a: { at: Place; age: number; gold?: boolean; ball?: Place; size?: number; life?: number }): void {\n  const life = Math.max(1, a.life ?? FLASH.life)\n  if (a.age < 0 || a.age >= life) return")
rep("[a.age, a.gold ? 1 : 0, ...heroOf(at, a.ball), a.size ?? 1]))","[(a.age * FLASH.life) / life, a.gold ? 1 : 0, ...heroOf(at, a.ball), a.size ?? 1]))")
rep("  lobby: { burst: 12, flow: 0.3, way: { x: 0, y: 0.075, z: 0.012 }, up: 0.5, spread: 0.28 },\n  floor: { burst: 26, flow: 0.3, way: { x: 0, y: 0.08, z: 0.02 }, up: 0.45, spread: 0.3 },",
    "  // Each step gives its own coins once, few, flung outward and falling away (ruling T64 c): none keeps coming, so that no cloud stands before HQ.\n  lobby: { burst: 10, flow: 0, way: { x: 0, y: 0.085, z: 0.012 }, up: 0.5, spread: 0.28 },\n  floor: { burst: 14, flow: 0, way: { x: 0, y: 0.1, z: 0.025 }, up: 0.4, spread: 0.26 },")
rep("  // The roof: its burst is the largest thing the pay-out does, to every side and high; then it pours down the table, the way he is thrown.\n  roof: { burst: 90, up: 1.9, spread: 1.15, wide: 1.6, flash: 2.6, flow: 3.5,",
    "  // The roof: its burst is the largest thing the pay-out does, to every side and high, with a flash that stands `flashLife` frames; nothing pours\n  // after it (the coins that go down the table go with him: streamCoins).\n  roof: { burst: 90, up: 1.9, spread: 1.15, wide: 1.6, flash: 2.6, flashLife: 18, flow: 0,")
rep("  // The gold that stands in a floor's windows as it pays: full on the pay's own frames, then held lower while the floor goes on paying.\n  glare: { full: 4, fall: 8, held: 0.4 }",
    "  // The gold that stands in a floor's windows as it pays: full on the pay's own frames, then gone (the windows' own light is the table lights').\n  glare: { full: 4, fall: 8, held: 0 }")
rep("age: t, gold: true, ball: a.ball, size: R.flash })","age: t, gold: true, ball: a.ball, size: R.flash, life: R.flashLife })")
open(p,'w').write(s)
