p='src/scenes/pinball/kit/fx-pay.ts'
s=open(p).read()
def rep(a,b,c=1):
    global s
    assert s.count(a)==c, (s.count(a), a[:80])
    s=s.replace(a,b)
# 1. fill 0 and gold fill
rep("  const filled = a.fill !== undefined && a.fill > 0\n","  const filled = a.fill !== undefined && a.fill >= 0\n")
rep("filled ? Math.min(1, a.age / a.fill!) : -1,","filled ? (a.fill! > 0 ? Math.min(1, a.age / a.fill!) : 1) : -1,")
rep("`fill`: THE WHITE THAT OPENS FROM THE BLOW (ruling T64 d): the frames after the blow at which the white\n *  lies over the whole frame (it grows out of the blow's place till then, then holds, all white, as long as `life` says: give `life` the frames from\n *  the blow to the cut);",
    "`fill`: THE WHITE THAT OPENS FROM THE BLOW (ruling T64 d): the frames after the blow at which the white\n *  lies over the whole frame (it grows out of the blow's place till then, then holds, all white, as long as `life` says: give `life` the frames from\n *  the blow to the cut; with `fill: 0` it is over the whole frame on the blow's own frame; with `gold` it is gold, not white);")
rep("gl_FragColor = vec4(hue * l + vec3(${FILL.white.toFixed(1)}) * white * hole * (uFill >= 1.0 ? uWhite * uWhite : 1.0), 0.0);",
    "gl_FragColor = vec4(hue * l + mix(vec3(1.0), vec3(1.0, 0.8, 0.42), uGold) * ${FILL.white.toFixed(1)} * white * hole * (uFill >= 1.0 ? uWhite * uWhite : 1.0), 0.0);")
# 2. seven blows
rep("/** The frame on which step `k` of HQ lights (0 the lobby, 1 to 4 the tower's floors from the lowest, 5 the roof), read from the take by name. */",
    "/** The frame on which step `k` of HQ lights (0 the lobby, 1 to 4 the tower's floors from the lowest, 5 the tower's top under the roof), read from\n *  the take by name. The roof's burst is on `windowsRoof`: where the take puts that after `window.6` the tower's top is a blow of its own, the sixth,\n *  and the roof's the seventh (ruling T75 i); where they are one frame the roof's burst is the sixth. */")
rep("`window.1` (the lobby) to `window.6` (the roof).","`window.1` (the lobby) to `window.6` (the tower's top).")
rep("  const top = { x: mid, y: y + h * 0.62, z: ground + HQ.h }\n  const t = a.n - hqLitAt(JACKPOT.steps - 1)\n",
    "  const roofAt = frameOf('windowsRoof')\n  if (hqLitAt(JACKPOT.steps - 1) < roofAt) {\n    // The tower's top, under the roof: the sixth blow, larger than the top floor's, out of the top of HQ's front.\n    const k = JACKPOT.steps - 1, far = 1 + U.far * k\n    const at = { x: mid, y: front, z: ground + HQ.h - JACKPOT.roofDown * 0.5 }\n    stepFlash(k, at)\n    coins(out, { id: 500 + JACKPOT.steps + 1, at, age: pay(k), count: Math.round(F.burst * (1 + U.more * k)), flow: F.flow, up: F.up * far, way: { x: F.way.x, y: F.way.y * far, z: F.way.z * far }, spread: F.spread * far, fan: F.fan * far, wide, bays, high: JACKPOT.roofDown * 0.5, floor: ground, stay: true, ball: a.ball })\n  }\n  const top = { x: mid, y: y + h * 0.62, z: ground + HQ.h }\n  const t = a.n - roofAt\n")
# 3. top glass
rep("import { breakCoilLip, breakDoor, breakHqDoors } from '../switches'","import * as switches from '../switches'\nimport { breakCoilLip, breakDoor, breakHqDoors } from '../switches'")
rep("  { on: breakHqDoors, count: 54, size: [0.16, 0.6], wide: DOORS.w, high: DOORS.h, life: 16, take: 0.7, scatter: 0.12, gold: 1 }\n] as const",
    "  { on: breakHqDoors, count: 54, size: [0.16, 0.6], wide: DOORS.w, high: DOORS.h, life: 16, take: 0.7, scatter: 0.12, gold: 1 },\n  { on: BREAK_HQ_TOP, count: 96, size: [0.05, 0.5], wide: 4.2, high: 0.8, life: 18, take: 0.45, scatter: 0.22, gold: 1 }\n] as const")
rep("const BREAKS = [","// 3 (ruling T75 h): THE GLASS OF HQ'S TOP FLOOR, blown out of its front with the roof's burst as he is thrown out through it: large splinters and\n// fine glass together (the dust of the blow). Its panes are left out by the parts kit behind the switch `breakHqTop` of ../switches.ts; until that\n// switch stands there and is on, this break draws nothing, so no glass flies from a window that is whole.\nconst BREAK_HQ_TOP: boolean = (switches as unknown as Record<string, unknown>).breakHqTop === true\nconst BREAKS = [")
rep("// 0 the coil's glass lip (breakCoilLip), 1 the revolving door torn off (breakDoor), 2 HQ's doors blown in (breakHqDoors).\n// HQ's windows do not break: no glass flies from a window. Any other id draws nothing.",
    "// 0 the coil's glass lip (breakCoilLip), 1 the revolving door torn off (breakDoor), 2 HQ's doors blown in (breakHqDoors), 3 the glass of HQ's top\n// floor (breakHqTop, see below). HQ's other windows do not break: no glass flies from them. Any other id draws nothing.")
open(p,'w').write(s)
