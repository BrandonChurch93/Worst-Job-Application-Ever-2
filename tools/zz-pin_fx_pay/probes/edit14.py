p='src/scenes/pinball/kit/fx-pay.ts'
s=open(p).read()
def rep(a,b,c=1):
    global s
    assert s.count(a)==c, (s.count(a), a[:90])
    s=s.replace(a,b)
# A. coins life
rep("away from the mouth's middle (0 without it): a row of windows then throws its coins apart. */",
    "away from the mouth's middle (0 without it): a row of windows then throws its coins apart; `life`: the frames a coin is seen, where it is to be gone\n *  sooner than the old table's 84 (it shrinks out over its last frames). */")
rep("stay?: boolean; spread?: number; fan?: number }): void {\n  const count = Math.max(0, Math.round(a.count ?? 8))","stay?: boolean; spread?: number; fan?: number; life?: number }): void {\n  const count = Math.max(0, Math.round(a.count ?? 8))\n  const life = Math.max(2, Math.min(COIN.life, a.life ?? COIN.life))")
rep("  const last = stay ? Infinity : flow > 0 ? stop + COIN.life : COIN.burst + COIN.life\n","  const last = stay ? Infinity : flow > 0 ? stop + life : COIN.burst + life\n")
rep("  const flowing = Math.min(stay ? a.age + 1 : COIN.life, Number.isFinite(stop) ? stop : COIN.life)\n","  const flowing = Math.min(stay ? a.age + 1 : life, Number.isFinite(stop) ? stop : life)\n")
rep("a.high ?? 0, a.fan ?? 0]))","a.high ?? 0, a.fan ?? 0, life]))")
rep("  const fan = v[22] ?? 0\n","  const fan = v[22] ?? 0\n  const life = v[23] ?? COIN.life\n  const fade = Math.min(COIN.fade, life / 2)\n")
rep("    if (t < 0 || (!stay && t >= COIN.life) || made >= cap) return\n","    if (t < 0 || (!stay && t >= life) || made >= cap) return\n")
rep("stay ? 1 : (COIN.life - t) / COIN.fade) * size","stay ? 1 : (life - t) / fade) * size")
rep("    const from = stay ? 0 : Math.max(0, Math.ceil((age - COIN.life) * flow))\n","    const from = stay ? 0 : Math.max(0, Math.ceil((age - life) * flow))\n")
# jackpot floors: gone soon
rep("  floor: { burst: 10, flow: 0, way: { x: 0, y: 0.1, z: 0.025 }, up: 0.4, spread: 0.26, fan: 0.07 },",
    "  // A floor's coins are seen `life` frames and are gone: with a floor every four frames no more than three floors' coins are in the air, so the\n  // tower's face is seen through them on every frame (the sheet critic, 4:54 AM MT, December 4: \"from 956 all coins are one cloud\").\n  floor: { burst: 10, flow: 0, way: { x: 0, y: 0.075, z: 0.03 }, up: 0.4, spread: 0.26, fan: 0.12, life: 11 },")
rep("spread: F.spread * far, fan: F.fan * far, wide, bays, high: fh * 0.5, floor: ground, stay: true, ball: a.ball })","spread: F.spread * far, fan: F.fan * far, wide, bays, high: fh * 0.5, floor: ground, life: F.life, ball: a.ball })")
rep("spread: F.spread * far, fan: F.fan * far, wide, bays, high: JACKPOT.roofDown * 0.5, floor: ground, stay: true, ball: a.ball })","spread: F.spread * far, fan: F.fan * far, wide, bays, high: JACKPOT.roofDown * 0.5, floor: ground, life: F.life, ball: a.ball })")
# B. streak
rep("f: { count: number; lag: readonly number[]; round: number; wide: number; under: number; free?: boolean; near?: number; over?: boolean }): void => {",
    "f: { count: number; lag: readonly number[]; round: number; wide: number; under: number; free?: boolean; near?: number; over?: boolean; streak?: number }): void => {")
rep("capOf(f.count), f.near ?? 1, f.over ? 1 : 0]))","capOf(f.count), f.near ?? 1, f.over ? 1 : 0, f.streak ?? 0]))")
rep("  const floor = (v[11] ?? -1e6) * BALL\n  // He is at this shape's own place","  const floor = (v[11] ?? -1e6) * BALL\n  const streak = v[15] ?? 0\n  // He is at this shape's own place")
rep("    E.set(n * 0.42 * (0.6 + r(6)), n * 0.3 * r(7), r(8) * Math.PI * 2)\n    mesh.setMatrixAt(made++, M.compose(P, Q.setFromEuler(E), S.set(k, k, k)))\n  }\n  mesh.count = made\n  mesh.instanceMatrix.needsUpdate = true\n}\n\n// The gold flood",
    "    if (streak > 0) {\n      // A streak: the coin as the eye has it in one frame of so fast a fall: drawn out along the way, its face rolled about the way.\n      const roll = r(8) * Math.PI * 2 + n * 0.5 * (0.6 + r(6))\n      Y3.copy(A3).multiplyScalar(Math.cos(roll)).addScaledVector(B3, Math.sin(roll))\n      Z3.crossVectors(D3, Y3)\n      Q.setFromRotationMatrix(R4.makeBasis(D3, Y3, Z3))\n      mesh.setMatrixAt(made++, M.compose(P, Q, S.set(k * streak, k, k)))\n      continue\n    }\n    E.set(n * 0.42 * (0.6 + r(6)), n * 0.3 * r(7), r(8) * Math.PI * 2)\n    mesh.setMatrixAt(made++, M.compose(P, Q.setFromEuler(E), S.set(k, k, k)))\n  }\n  mesh.count = made\n  mesh.instanceMatrix.needsUpdate = true\n}\n\n// The gold flood")
rep("const SIDE3 = new THREE.Vector3(1, 0, 0)\n","const SIDE3 = new THREE.Vector3(1, 0, 0)\nconst Y3 = new THREE.Vector3()\nconst Z3 = new THREE.Vector3()\nconst R4 = new THREE.Matrix4()\n")
rep("const PIPE = { count: 26, lag: [0.75, 4.4], round: 6,","const PIPE = { count: 26, lag: [0.9, 4.4], round: 6, streak: 3.2,")
rep("in about `round` frames.\n","in about `round` frames, and is drawn out `streak` times its\n// width along the way (the sheet critic, 4:54 AM MT, December 4: \"round coins in a column of flame, not streaks\").\n")
# C. hole wider in fill
rep("length(vUv - vHero) * uSize);\n  hole = mix(1.0, hole, uOpen);","length(vUv - vHero) * uSize / (uFill >= 0.0 ? ${FILL.open.toFixed(2)} : 1.0));\n  hole = mix(1.0, hole, uOpen);")
rep("const FILL = { reach: 3, soft: 0.3, white: 2 }","const FILL = { reach: 3, soft: 0.3, white: 2, open: 1.3 }")
rep("against that; and how much white it adds (enough to be white).","against that; how much white it adds (enough to be white); and `open`: how much wider than the plain flash's the opening round him is.")
open(p,'w').write(s)
