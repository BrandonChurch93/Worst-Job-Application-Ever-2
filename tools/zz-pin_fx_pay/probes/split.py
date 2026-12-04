import sys
def patch(s, reps):
    for a, b in reps:
        assert s.count(a) == 1, (s.count(a), a[:90])
        s = s.replace(a, b)
    return s
M = open('/tmp/fx-M.ts').read()
roof = [
 ("roof: { burst: 240, up: 0.25, spread: 0.5, wide: 1.6, lead: 0.6, size: 1.15,", "roof: { burst: 240, up: 0.25, spread: 0.5, wide: 1.6, lead: 1.8, size: 0.9,"),
 ("flowSpread: 0.45, ring: 0.42, mouth: 1.1, rise: [0.4, 0.7, 1] },", "flowSpread: 0.45, ring: 0.7, mouth: 1.5, rise: [0.4, 0.7, 1] },"),
 ("bays, k, ...heroOf(at, a.column)]))", "bays, k, ...heroOf(at, col), a.n >= roofAt ? (PANES.bays * JACKPOT.bay * BALL) / 2 : 0]))"),
 ("uSeed: { value: 0 }, uHero: { value: new THREE.Vector4() } },\n    vertexShader: /* glsl */ `\nuniform vec3 uBox;", "uSeed: { value: 0 }, uHero: { value: new THREE.Vector4() }, uGap: { value: 0 } },\n    vertexShader: /* glsl */ `\nuniform vec3 uBox;"),
 ("uniform float uSeed;\nuniform vec4 uHero;\nvarying vec2 vUv;\nvarying vec3 vSeen;", "uniform float uSeed;\nuniform float uGap;\nuniform vec4 uHero;\nvarying vec2 vUv;\nvarying vec3 vSeen;"),
 ("  float l = pane * own * uK * open;\n", "  // The panes of his column are gone once he is out of the house: no gold stands in the hole.\n  float l = pane * own * uK * open * step(uGap, abs(vUv.x - 0.5) * uBox.x);\n"),
 (";(u.uHero!.value as THREE.Vector4).set(v[5] ?? 0, v[6] ?? 0, v[7] ?? 0, v[8] ?? 0)\n      // The floor's own light", ";(u.uHero!.value as THREE.Vector4).set(v[5] ?? 0, v[6] ?? 0, v[7] ?? 0, v[8] ?? 0)\n      u.uGap!.value = v[9] ?? 0\n      // The floor's own light"),
]
lane = [
 ("size?: number; hug?: number; side?: number; keep?: boolean }, mouth?: Place): void => {", "size?: number; hug?: number; side?: number; keep?: boolean; lane?: number }, mouth?: Place): void => {"),
 ("f.keep ? 1 : 0, ball.y]))\n}", "f.keep ? 1 : 0, ball.y, f.lane ?? 0]))\n}"),
 ("  const gain = v[32] ?? 0, size = (v[33] ?? 0) > 0 ? v[33]! : 1, hug = v[34] ?? 0, side = v[35] ?? 0\n",
  "  const gain = v[32] ?? 0, size = (v[33] ?? 0) > 0 ? v[33]! : 1, hug = v[34] ?? 0, side = v[35] ?? 0\n  // The lane before him that the flock keeps clear: so many balls to each side of his way.\n  const lane = (v[38] ?? 0) * BALL\n"),
 ("    P.copy(D3).multiplyScalar(-lag).addScaledVector(A3, Math.cos(turn) * out).addScaledVector(B3, Math.sin(turn) * out * flat)\n",
  "    // Level with him and before him no coin lies on his lane: it keeps to its own side of it (it comes in from behind him over a ball).\n    const across = Math.cos(turn) * out\n    const aside = lane > 0 ? mix(across, (across < 0 ? -1 : 1) * Math.max(Math.abs(across), lane), clamp01(1 - lag / BALL)) : across\n    P.copy(D3).multiplyScalar(-lag).addScaledVector(A3, aside).addScaledVector(B3, Math.sin(turn) * out * flat)\n"),
 ("past: 0.7, glow: 0.55, reach: 14, near: 0.3, band: 0.3 }", "past: 0.7, glow: 0.55, reach: 14, near: 0.3, band: 0.3, lane: 0.85 }"),
 ("// with no ring, never the same on two frames.\n", "// with no ring, never the same on two frames. NO COIN LIES ON THE LANE BEFORE HIM (the sheet critic, 9:45 AM MT, December 4: \"coins AHEAD of him on\n// the lane under his glass\"): level with him and before him each keeps `lane` balls or more to its own side of his way.\n"),
]
climb = [
 ("floor: { burst: 0, flow: 4, pour: 4, way: { x: 0, y: 0.03, z: -0.18 }, up: 0.04, spread: 0.16, fan: 0.04, life: 12, size: 0.7 },",
  "floor: { burst: 0, flow: 5, pour: 4, way: { x: 0, y: 0.03, z: -0.06 }, up: 0.04, spread: 0.12, fan: 0.1, life: 7, size: 0.8 },"),
 ("  // A FLOOR POURS (the sheet critic, 9:00 AM MT, December 4:", "  // THE POUR IS SEEN AT THE ROW HE IS PASSING (the sheet critic, 9:45 AM MT, December 4: \"two tight clumps ... by the lowest window rows, on every\n  // frame, whatever floor he is at\"): the coins fall slowly and go apart (`fan`), a floor lower and farther out two frames on, and are gone in `life`.\n  // A FLOOR POURS (the sheet critic, 9:00 AM MT, December 4:"),
 ("""    const him = col ?? { x: at.x, y: at.y - 1, z: at.z - 0.5 }
    const mid2 = { x: him.x, y: at.y + 0.3, z: him.z + 0.5 }
    out.push(mark(`flash.step${k}`, mid2, [t * U.step, 0, ...heroOf(mid2, him), U.flash[Math.min(k, U.flash.length - 1)]!, -1, 1, U.round * (k === 0 ? U.roundLobby : U.roundLow + ((1 - U.roundLow) * (k - 1)) / Math.max(1, last - 1)), 1]))
  }""","""    const him = col ?? { x: at.x, y: at.y - 1, z: at.z - 0.5 }
    const size = U.flash[Math.min(k, U.flash.length - 1)]!
    const round = U.round * (k === 0 ? U.roundLobby : U.roundLow + ((1 - U.roundLow) * (k - 1)) / Math.max(1, last - 1))
    if (k === 0) {
      const mid2 = { x: him.x, y: at.y + 0.3, z: him.z + 0.5 }
      out.push(mark(`flash.step${k}`, mid2, [t * U.step, 0, ...heroOf(mid2, him), size, -1, 1, round, 1]))
      return
    }
    // A FLOOR'S FLASH LIES ON THE FLOOR'S WINDOWS, TO BOTH SIDES OF HIM, and is no ring round his glass (ruling T121 N): two white flashes, one
    // on the middle of the windows at each side of his column, each `side` of the step's size, open at his place.
    for (const hand of [-1, 1]) {
      const lit = { x: at.x + hand * (JACKPOT.column + wide / 2) * 0.5, y: at.y + 0.3, z: at.z }
      out.push(mark(`flash.step${k}.${hand < 0 ? 'l' : 'r'}`, lit, [t * U.step, 0, ...heroOf(lit, him), size * U.side, -1, 1, -round, 1]))
    }
  }"""),
 ("flash: [0.5, 0.6, 0.9, 0.98, 1.08, 1.24], held: 2, step: 1.5, round: 0.75, roundLobby: 0.12, roundLow: 0.66 },", "flash: [0.5, 0.6, 0.9, 0.98, 1.2, 1.34], held: 2, step: 1.5, round: 0.75, roundLobby: 0.12, roundLow: 0.66, side: 0.45 },"),
 ("float l = (core + rays * (uRound > 0.0 ? 0.45 :", "float l = (core + rays * (uRound != 0.0 ? 0.45 :"),
 ("* ((v[9] ?? 0) > 0 ? FLASH.round * (v[9] ?? 0) : 1)", "* ((v[9] ?? 0) !== 0 ? FLASH.round * Math.abs(v[9] ?? 0) : 1)"),
]
pipe = [
 ("const PIPE = { count: 28, lag: [0.8, -4.2], round: 1, wait: 4.7, emit: 1.8, run: [0.4, 0.5], gain: 0.3, turn: 5, streak: 1.5, size: 0.6, wide: 0.26, hug: 0.5, side: 2.74, under: 0, free: true, near: 0.25, over: true, band: 0.15, clean: 6 }",
  "const PIPE = { count: 12, lag: [1, -6], round: 1, wait: 5, emit: 0.6, run: [0.42, 0.5], gain: 1.6, pass: 3.2, turn: 0, streak: 1.5, size: 0.6, wide: 0.26, hug: 0.57, side: 2.74, thin: 0.1, under: 0, free: true, near: 0.25, over: true, band: 0.08, clean: 6 }"),
 ("keep?: boolean; lane?: number }, mouth?: Place): void => {", "keep?: boolean; lane?: number; pass?: number; thin?: number }, mouth?: Place): void => {"),
 ("f.keep ? 1 : 0, ball.y, f.lane ?? 0]))\n}", "f.keep ? 1 : 0, ball.y, f.lane ?? 0, f.pass ?? 0, f.thin ?? 0]))\n}"),
 ("  const lane = (v[38] ?? 0) * BALL\n", "  const lane = (v[38] ?? 0) * BALL\n  // THE SAME FEW GO PAST HIM (the sheet critic, 9:43 AM MT, December 4: \"coins coming into being ahead, not the same few going past\"): for\n  // `pass` frames after it sets out a coin of a flock that comes once goes evenly, so that it is behind him, level with him and before him on\n  // three frames; only then it gains. `thin`: beside him it lies FLAT AGAINST THE WALL (seen on its edge from the side, a dash of gold in the\n  // little room past his glass) and counts as so much of a coin for the keep-clear rule.\n  const pass = v[39] ?? 0, thin = v[40] ?? 0\n"),
 (";(mesh.userData.grain as { value: number }).value = GRAIN.coin * ((v[33] ?? 0) > 0 ? v[33]! : 1)\n", ";(mesh.userData.grain as { value: number }).value = GRAIN.coin * ((v[33] ?? 0) > 0 ? v[33]! : 1) * ((v[40] ?? 0) > 0 ? v[40]! : 1)\n"),
 ("    const ran = once > 0 ? mix(run0, run1, r(2)) * went + 0.5 * gain * went * went * Math.sign(went) : 0\n",
  "    const late = Math.max(0, went - pass)\n    const ran = once > 0 ? mix(run0, run1, r(2)) * went + 0.5 * gain * (pass > 0 ? late * late : went * went * Math.sign(went)) : 0\n"),
 ("      const roll = r(8) * Math.PI * 2 + n * 0.5 * (0.6 + r(6))\n      Y3.copy(A3).multiplyScalar(Math.cos(roll)).addScaledVector(B3, Math.sin(roll))\n",
  "      // Beside him, flat against the wall: its face is turned to the wall (its edge to the lens that rides beside the pipe).\n      const roll = thin > 0 && hug > 0 && lag / BALL > -0.8 ? turn + Math.PI / 2 : r(8) * Math.PI * 2 + n * 0.5 * (0.6 + r(6))\n      Y3.copy(A3).multiplyScalar(Math.cos(roll)).addScaledVector(B3, Math.sin(roll))\n"),
]
a = patch(M, roof); open('/tmp/fx-c1.ts', 'w').write(a)
b = patch(a, lane); open('/tmp/fx-c2.ts', 'w').write(b)
c = patch(b, climb); open('/tmp/fx-c3.ts', 'w').write(c)
d = patch(c, pipe); open('/tmp/fx-c4.ts', 'w').write(d)
print(d == open('/tmp/fx-O.ts').read())
