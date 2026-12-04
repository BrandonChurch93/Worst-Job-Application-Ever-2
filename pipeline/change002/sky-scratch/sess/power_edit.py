import sys
p=sys.argv[1]; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (a[:60], s.count(a))
    s=s.replace(a,b)
# config
rep("go: 30, turn: 1.3, reach: 3200, open: 900, gold: [0.95, 0.55, 0.12], lip: [0.6, 0.8, 0.5, 1], sky: 0.25,",
    "go: 30, turn: 1.3, reach: 3200, open: [1300, 2600], come: 24, gold: [1.5, 0.85, 0.2], lip: [0.8, 0.4, 0.14, 2.4], sky: 0.3, pulses: [0.22, 0.52, 0.82], pulse: [1.2, 0.12],")
rep("round an opening (open: its radius) lit gold from below.",
    "round an opening (open: its radius at POWERUP and at ROUND2; come: the frames in which it comes) lit gold from below. pulses: where the three pulses of the power-up stand as shares of the stretch, a stand-in until the acting's own times are read; pulse: how much more gold the bellies take at a pulse and how fast that dies (s).")
rep("seen: { x: [0.12, 0.88],","near: { ring: [230, 280], round: 24, him: [150, 300, 12], aim: [0.45, 0.3, 0.55] },\n    seen: { x: [0.12, 0.88],")
rep("pool: what is tried from above after a strike's own list,",
    "near: a strike at a pulse of the power-up falls beside the arrow: the feet tried under a low lens, as radii round the arrow with `round` places on each, on the floor; him: the radius and height of the drum that holds the arrow with his fists, read in so many places round, which no piece may cross in the picture; aim: where in the picture's width the foot is wanted, one share for each pulse in turn. pool: what is tried from above after a strike's own list,")
# framed
rep("export function framed(lens: Lens, at: { x: number; y: number; z: number }, view: BossView, body: boolean, n: number): { turn: number; high: number } | null {",
    "export function framed(lens: Lens, at: { x: number; y: number; z: number }, view: BossView, body: boolean, n: number, near = false): { turn: number; high: number } | null {")
rep("  const a = lens(view.arrow.x, view.arrow.y, 0)\n",
    "  const a = lens(view.arrow.x, view.arrow.y, 0)\n  let h0 = 2, h1 = -1, hTop = 2\n  if (near) for (let i = 0; i < b.near.him[2]; i++) for (const z of [0, b.near.him[1] / 2, b.near.him[1]]) {\n    const turn = (i / b.near.him[2]) * Math.PI * 2, q = lens(view.arrow.x + Math.cos(turn) * b.near.him[0], view.arrow.y + Math.sin(turn) * b.near.him[0], z)\n    if (!q) continue\n    h0 = Math.min(h0, q[0])\n    h1 = Math.max(h1, q[0])\n    hTop = Math.min(hTop, q[1])\n  }\n")
rep("    if (a && Math.abs(x - a[0]) < s.arrow[0] && y > a[1] - s.arrow[1]) return false\n",
    "    if (a && Math.abs(x - a[0]) < s.arrow[0] && y > a[1] - s.arrow[1]) return false\n    if (x > h0 && x < h1 && y > hTop) return false\n")
# strikes list
rep("export function boltOf(frame: number | null, view: BossView): Strike {\n  if (frame === null) return NO_STRIKE\n  const b = BEYOND.bolt\n  let k = 0, n = -1, d = 0\n  b.at.forEach((s, i) => {\n    const f = frame - CUE[s.cue] - s.after\n",
    "export function boltOf(frame: number | null, view: BossView): Strike {\n  if (frame === null) return NO_STRIKE\n  const b = BEYOND.bolt, list = strikes()\n  let k = 0, n = -1, d = 0\n  list.forEach((s, i) => {\n    const f = frame - s.frame\n")
rep("  const blind = lens !== null && (b.blind as readonly string[]).includes(b.at[n]!.cue)\n  if (lens && !blind) {\n",
    "  const blind = lens !== null && n < b.at.length && (b.blind as readonly string[]).includes(b.at[n]!.cue)\n  if (lens && list[n]!.near) {\n    const aim = b.near.aim[(n - b.at.length) % b.near.aim.length]!\n    const seen: [number, { x: number; y: number; z: number; half: number }][] = []\n    for (const r of b.near.ring) for (let i = 0; i < b.near.round; i++) {\n      const a = (i / b.near.round) * Math.PI * 2, at = { x: view.arrow.x + Math.cos(a) * r, y: view.arrow.y - Math.sin(a) * r, z: 0, half: 0 }\n      const p = lens(at.x, at.y, at.z)\n      if (p) seen.push([Math.abs(p[0] - aim), at])\n    }\n    seen.sort((a, c) => a[0] - c[0])\n    for (const [, at] of seen) {\n      if (body && Math.hypot(at.x - view.boss.x, at.y - view.boss.y) < b.body) continue\n      const run = framed(lens, at, view, body, n, true)\n      if (run) return { k, n, ...at, since: d / SCENE.fps, live: d < b.lives, turn: run.turn, high: run.high }\n    }\n  }\n  if (lens && !blind) {\n")
rep("  for (const to of [...b.at[n]!.to, ...b.pool.slice(turn), ...b.pool.slice(0, turn)]) {","  for (const to of [...list[n]!.to, ...b.pool.slice(turn), ...b.pool.slice(0, turn)]) {")
rep("// The strike of lightning at a film frame:",
    "// The film frames of the power-up's pulses: see `pool.pulses`.\nexport const pulses = (): number[] => BEYOND.pool.pulses.map((share) => Math.round(CUE.POWERUP + (CUE.ROUND2 - CUE.POWERUP) * share))\n\n// Every strike in order: those of `bolt.at`, then one beside the arrow at each pulse of the power-up.\nexport const strikes = (): { frame: number; near: boolean; to: readonly (string | readonly [number, number])[] }[] => [...BEYOND.bolt.at.map((s) => ({ frame: CUE[s.cue] + s.after, near: false, to: s.to })), ...pulses().map((frame) => ({ frame, near: true, to: [] }))]\n\n// The strike of lightning at a film frame:")
# sky
rep("uTurn: { value: new THREE.Vector4(0, BEYOND.pool.reach, BEYOND.pool.open, 0) }","uTurn: { value: new THREE.Vector4(0, BEYOND.pool.reach, BEYOND.pool.open[0], 0) }")
rep("    skyMat.uniforms.uTurn!.value.z = winds > 0 ? wi.open[0] + (wi.open[1] - wi.open[0]) * smooth(wound) : po.open\n    skyMat.uniforms.uTurn!.value.w = Math.max(power, winds)\n    skyMat.uniforms.uGold!.value.set(...(winds > 0 ? wi.lit : po.gold))\n",
    "    const opened = frame === null ? 0 : smooth((f - CUE.POWERUP) / po.come) * (1 - smooth((f - CUE.ROUND2) / po.go))\n    let pulsed = 0\n    if (frame !== null && opened > 0) for (const at of pulses()) if (f >= at) pulsed = Math.max(pulsed, Math.exp(-(f - at) / SCENE.fps / po.pulse[1]))\n    skyMat.uniforms.uTurn!.value.z = winds > 0 ? wi.open[0] + (wi.open[1] - wi.open[0]) * smooth(wound) : po.open[0] + (po.open[1] - po.open[0]) * smooth((f - CUE.POWERUP) / (CUE.ROUND2 - CUE.POWERUP))\n    skyMat.uniforms.uTurn!.value.w = Math.max(opened, winds)\n    skyMat.uniforms.uGold!.value.set(...(winds > 0 ? wi.lit : po.gold))\n    if (winds <= 0) skyMat.uniforms.uGold!.value.multiplyScalar(1 + po.pulse[0] * pulsed)\n")
open(p,'w').write(s)
