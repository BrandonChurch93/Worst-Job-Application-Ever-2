p='src/scenes/pinball/kit/fx-pay.ts'
s=open(p).read()
def rep(a,b,c=1):
    global s
    assert s.count(a)==c, (s.count(a), a[:80])
    s=s.replace(a,b)
# ladder
rep("  lobby: { burst: 10, flow: 0, way: { x: 0, y: 0.085, z: 0.012 }, up: 0.5, spread: 0.28 },\n  floor: { burst: 14, flow: 0, way: { x: 0, y: 0.1, z: 0.025 }, up: 0.4, spread: 0.26 },",
    "  lobby: { burst: 8, flow: 0, way: { x: 0, y: 0.085, z: 0.012 }, up: 0.5, spread: 0.28 },\n  floor: { burst: 10, flow: 0, way: { x: 0, y: 0.1, z: 0.025 }, up: 0.4, spread: 0.26 },\n  // THE RISING LADDER (ruling T66 c): every step is a blow, each larger than the one before it and the roof's the largest: step k (0 the lobby, 4\n  // the top floor) has `more` times k more coins, thrown `far` times k farther, and a gold flash of its own, `flash` and `flashMore` times k against\n  // the plain flash, on the step's own frame and `flashLife` frames in all.\n  ladder: { more: 0.38, far: 0.1, flash: 0.5, flashMore: 0.2, flashLife: 6 },")
rep("  const L = JACKPOT.lobby, F = JACKPOT.floor, R = JACKPOT.roof, G = JACKPOT.glare\n  coins(out, { id: 500, at: { x: mid, y: front, z: ground + DOORS.h * 0.5 }, age: pay(0), count: L.burst, flow: L.flow, up: L.up, way: L.way, spread: L.spread,",
    "  const L = JACKPOT.lobby, F = JACKPOT.floor, R = JACKPOT.roof, G = JACKPOT.glare, U = JACKPOT.ladder\n  // A step's own flash, on its own frame: gold, whole (he is inside the house, so nothing is opened in it), before the glass.\n  const stepFlash = (k: number, at: Place): void => flashOn(out, { x: at.x, y: at.y + 0.3, z: at.z - 0.5 }, a.n - hqLitAt(k), true, WHOLE, U.flash + U.flashMore * k, U.flashLife)\n  const lobby = { x: mid, y: front, z: ground + DOORS.h * 0.5 }\n  stepFlash(0, lobby)\n  coins(out, { id: 500, at: lobby, age: pay(0), count: L.burst, flow: L.flow, up: L.up, way: L.way, spread: L.spread,")
rep("    coins(out, { id: 500 + k, at, age: t, count: F.burst, flow: F.flow, up: F.up, way: F.way, spread: F.spread, wide,",
    "    const far = 1 + U.far * k\n    stepFlash(k, at)\n    coins(out, { id: 500 + k, at, age: t, count: Math.round(F.burst * (1 + U.more * k)), flow: F.flow, up: F.up * far, way: { x: F.way.x, y: F.way.y * far, z: F.way.z * far }, spread: F.spread * far, wide,")
# flashOn
rep("export function flash(out: DrawList, a: { at: Place; age: number; gold?: boolean; ball?: Place; size?: number; life?: number; fill?: number; fade?: number }): void {\n  const life = Math.max(1, a.life ?? FLASH.life)\n  const filled = a.fill !== undefined && a.fill > 0\n  const fade = filled ? Math.max(0, a.fade ?? 0) : 0\n  if (a.age < 0 || a.age >= life + fade) return\n  const at = { x: a.at.x, y: a.at.y, z: a.at.z + 0.5 }\n",
    "export function flash(out: DrawList, a: { at: Place; age: number; gold?: boolean; ball?: Place; size?: number; life?: number; fill?: number; fade?: number }): void {\n  const life = Math.max(1, a.life ?? FLASH.life)\n  const filled = a.fill !== undefined && a.fill > 0\n  const fade = filled ? Math.max(0, a.fade ?? 0) : 0\n  if (a.age < 0 || a.age >= life + fade) return\n  const at = { x: a.at.x, y: a.at.y, z: a.at.z + 0.5 }\n")
i=s.index("export function flash(out: DrawList")
j=s.index("\n}\n",i)+3
body=s[i:j]
print(body[-420:])
open(p,'w').write(s)
