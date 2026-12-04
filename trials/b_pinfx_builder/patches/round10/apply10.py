#!/usr/bin/env python3
# apply10.py TREE: round 10 on top of round 9 (the trial off). Every anchor must be found exactly once.
import sys, re
T = '/home/user/workspace/' + sys.argv[1] + '/'
def sub(s, old, new, n=1):
    assert s.count(old) == n, (s.count(old), old[:90])
    return s.replace(old, new)
def between(s, start, end, new):
    assert s.count(start) == 1, (s.count(start), start[:90])
    i = s.index(start); j = s.index(end, i)
    return s[:i] + new + s[j + len(end):]

# --- the page's side: how far a moment lies into its film frame
p = T + 'src/pages/step3/pinfx.ts'; s = open(p).read()
s = sub(s, "    out.push(Math.min(into, left))\n  }\n  return out\n}",
"    out.push(Math.min(into, left))\n  }\n  // And last: how far this moment lies into its film frame (0 where the frame begins, under 1), so that what is to be the same through all the samples of a film frame can be found from the frame's beginning.\n  const at = time * 60 / rateAt(sceneOf(Math.max(0, time))) + 1e-4\n  out.push(at - Math.floor(at))\n  return out\n}")
open(p, 'w').write(s)

# --- the numbers
p = T + 'src/table/pinfx.ts'; s = open(p).read()
s = sub(s, "lit: [0.24, -0.5, 0.95, 0.3]", "lit: [0.85, 0.33, 0.22, 0.6, 0.3, 1]")
s = sub(s, "shedBig: 6,", "shedBig: 6, shedClear: [1.05, 1.3], lumpLong: [2.4, 3.2],")
s = sub(s, "shed: [2, 4, 12], shedTurn: 90, shedCarry: 0.94,", "shed: [1, 2, 8], shedCarry: 0.2,")
s = sub(s, "shedGo: [0.04, 0.085, 0.04], shedAt: [0.92, 0.6],", "shedGo: [0.05, 0.02, 0.07, 0.012],")
open(p, 'w').write(s)

# --- the shader and the pieces
p = T + 'src/table/real/lights/pinfx.ts'; s = open(p).read()
# vertex: an ember lies on his way behind him
s = sub(s, "  float shed = step(1.5, aP.w) * step(aP.w, 2.5) * step(9.5, aP.z);\n", "  float shed = step(1.5, aP.w) * step(aP.w, 2.5) * step(9.5, aP.z);\n  float shedOut = 1.0;\n")
s = between(s, "    if (shed > 0.5) {\n", "      ax = vec3(vel, 0.0) * 0.75 * uBall;\n    }\n",
"""    if (shed > 0.5) {
      // An ember thrown off behind him: its place is where he was on his way when it was shed. Since then (axis z: film frames) it has drifted to one side (axis x: radii a frame), risen (axis y) and fallen (RIDE.slowBody.shedGo[3]: radii a frame, each frame). Nothing of it is drawn inside the outline of the ball (RIDE.slowBody.shedClear: from where to where, in radii from the ball's middle, it comes to its size).
      vec2 vel = vec2(aAxis.x, aAxis.y - ${(2 * RIDE.slowBody.shedGo[3]!).toFixed(4)} * aAxis.z);
      vec2 off2 = vec2(aAxis.x * aAxis.z, (aAxis.y - ${RIDE.slowBody.shedGo[3]!.toFixed(4)} * aAxis.z) * aAxis.z);
      c.xyz += vec3(off2, 0.0) * 0.5 * uBall;
      toEye = normalize(-c.xyz);
      ax = vec3(normalize(vel + vec2(0.0, 0.00001)), 0.0) * 0.02 * uBall;
      shedOut = smoothstep(${RIDE.slowBody.shedClear[0]!.toFixed(2)}, ${RIDE.slowBody.shedClear[1]!.toFixed(2)}, length(cross(toEye, hv)) / (0.5 * uBall));
    }
""")
s = sub(s, "* (1.0 - ${RIDE.slowBody.shedDie[0]!.toFixed(2)} * aP.y), shed);", "* (1.0 - ${RIDE.slowBody.shedDie[0]!.toFixed(2)} * aP.y) * shedOut, shed);")
# fragment: the light is no piece of the fire that the wire's rule keeps off the glass
s = sub(s, "|| kind > 15.5 ? 1.0 : 0.0;", "|| (kind > 15.5 && kind < 18.5) ? 1.0 : 0.0;")
# fragment: the swells are off while the body is long
s = sub(s, "    float lumpy = (1.0 - smoothstep(0.6, 0.95, t)) * smoothstep(0.0, 0.25, t);", "    float lumpy = (1.0 - smoothstep(0.6, 0.95, t)) * smoothstep(0.0, 0.25, t) * (1.0 - smoothstep(${RIDE.slowBody.lumpLong[0]!.toFixed(2)}, ${RIDE.slowBody.lumpLong[1]!.toFixed(2)}, far));")
# fragment: the old light, drawn under the glass and cut by the wire's rule, goes
s = between(s, "    // The fire's light on the glass and on the arrow's near side (RIDE.slowBody.lit: its strength at the rim,", "    rgb += vec3(1.0, 0.45, 0.12) * litK * ${(RIDE.slowBody.lit[3]! / RIDE.slowBody.lit[0]!).toFixed(3)};\n", "")
assert 'litK' not in s
# fragment: the light's own branch
s = sub(s, "  } else if (kind > 17.5) {\n",
"""  } else if (kind > 18.5) {
    // The fire's light on the clear ball (kind 19; RIDE.slowBody.lit: its strength at the rim by the root, how far across the ball the crescent reaches, the warm light's strength on the arrow's near side, how far across that reaches, the strength of the light that only adds, and 1 or 0: on or off). It is drawn after the glass, inside the outline of the ball only, and is light and no shape: one piece tints what is there (the rim's white highlights turn orange, the arrow's near side turns warm, a dark place stays dark), the other (vQ.z 1) adds a soft orange crescent inside the rear edge. Strongest at the root, gone by a third of the way across; on the arrow it falls off from the side that faces the fire, and the far side stays white.
    vec3 f3 = ray * dot(ray, vHero) - vHero;
    vec2 p = f3.xy / (0.5 * uBall);
    vec2 bk = normalize(vBack.xy + vec2(0.0, 0.00001));
    float rr = length(p);
    float n = soft(vec2(p.x * 1.6 + seed * 3.0, p.y * 1.6 - uTime * 2.4));
    // How far across the ball a place lies from the fire's root: 0 at the rear edge, 1 at the far edge.
    float deep = 0.5 * (1.0 - dot(p, bk)) + 0.05 * (n - 0.5);
    float inB = (1.0 - smoothstep(0.985, 1.01, rr)) * min(1.0, level) * ${RIDE.slowBody.lit[5]!.toFixed(2)};
    float cres = (1.0 - smoothstep(0.02, ${RIDE.slowBody.lit[1]!.toFixed(2)}, deep)) * mix(0.3, 1.0, smoothstep(0.45, 0.95, rr)) * (0.85 + 0.3 * n);
    float warm = 1.0 - smoothstep(0.08, ${RIDE.slowBody.lit[3]!.toFixed(2)}, deep);
    if (vQ.z > 0.5) {
      rgb = vec3(1.0, 0.4, 0.07) * inB * cres * ${RIDE.slowBody.lit[4]!.toFixed(2)};
      a = 0.0;
    } else {
      a = inB * max(${RIDE.slowBody.lit[0]!.toFixed(2)} * cres, ${RIDE.slowBody.lit[2]!.toFixed(2)} * warm);
      rgb = vec3(1.6, 0.62, 0.16) * a;
    }
  } else if (kind > 17.5) {
""")
# the light's own mesh, drawn after the glass and before the front pieces
s = sub(s, "const MOST_FRONT = 2\n", "const MOST_FRONT = 3\n// The fire's light on the glass (kind 19): one piece in a mesh of its own, which multiplies what is drawn there by its colour instead of lying over it.\nconst litted = new WeakMap<THREE.Object3D, Built>()\n")
s = sub(s, "  const layers: number[][] = [[], [], [], [], [], [], [], []]\n", "  const layers: number[][] = [[], [], [], [], [], [], [], [], []]\n")
s = sub(s, "  let f = fronted.get(group)\n  if (fires.length === 0) {", "  let f = fronted.get(group)\n  let g = litted.get(group)\n  if (fires.length === 0) {")
s = sub(s, "    if (f) f.mesh.visible = false\n    return []", "    if (f) f.mesh.visible = false\n    if (g) g.mesh.visible = false\n    return []")
s = sub(s, "  if (before.length > 0 && !f) f = build(group, MOST_FRONT, 'pinfx-fire-front', ORDER_FRONT, fronted)\n",
"  if (before.length > 0 && !f) f = build(group, MOST_FRONT, 'pinfx-fire-front', ORDER_FRONT, fronted)\n  const lights = pick(8, 9).slice(0, 1)\n  if (lights.length > 0 && !g) {\n    g = build(group, 1, 'pinfx-fire-lit', ORDER_FRONT - 1, litted)\n    g.mat.blendSrc = THREE.DstColorFactor\n  }\n")
s = sub(s, "[[b, order], [w, late], [f, before]] as", "[[b, order], [w, late], [f, before], [g, lights]] as")
# the ways are found from the film frame's beginning
s = sub(s, "          along(path, j / TRACK.hz, WAS)\n          // Where he was RIDE.slowBody.back balls of his way before that",
"          along(path, (j + into) / TRACK.hz, WAS)\n          // Where he was RIDE.slowBody.back balls of his way before that")
s = sub(s, "          while (i < TRACK.points - 2 && far[i]! - far[j]! < RIDE.slowBody.back * BALL) i++\n          const step = far[i]! - far[i - 1]!\n          const fi = i > j + 2 && step > 0 ? i - Math.min(1, Math.max(0, (far[i]! - far[j]! - RIDE.slowBody.back * BALL) / step)) : i\n",
"          const farJ = far[j]! + (far[Math.min(TRACK.points - 1, j + 1)]! - far[j]!) * into\n          while (i < TRACK.points - 2 && far[i]! - farJ < RIDE.slowBody.back * BALL) i++\n          const step = far[i]! - far[i - 1]!\n          const fi = i > j + 2 && step > 0 ? i - Math.min(1, Math.max(0, (far[i]! - farJ - RIDE.slowBody.back * BALL) / step)) : i\n")
s = sub(s, "        const morphs = b.mat.uniforms.uMorph!.value as THREE.Vector2[]\n",
"        // How far this sample lies into its film frame, in points of the track: the ways are found from the frame's beginning, so the fire points one way through all the samples of a film frame and the film's blur does not draw it twice.\n        const lead = rates?.[6 + 2 * kept] ?? 0\n        const into = lead * rate\n        const morphs = b.mat.uniforms.uMorph!.value as THREE.Vector2[]\n")
# the light's two pieces, and the embers
s = between(s, "        // Embers shed from the point, each gone in RIDE.slowBody.shed[2] frames:", "            put(6, WAS[0], WAS[1], WAS[2], flick(born)", "@@EMBERS@@")
i = s.index("@@EMBERS@@"); j = s.index("\n", i)
k = s.index("          }\n        }\n", j) + len("          }\n        }\n")
s = s[:i] + """        // The fire's light on the glass and on the arrow (kind 19): the piece that tints, and the piece that adds.
        if (RIDE.slowBody.lit[5]! > 0) {
          put(8, P[0], P[1], P[2], 0, 0, 1, 0.56 * BALL, RIDE.slowBody.long, 0.37, 19, level * ride * bodyK, 0, 0, 0)
          put(7, P[0], P[1], P[2], 0, 0, 1, 0.56 * BALL, RIDE.slowBody.long, 0.37, 19, level * ride * bodyK, 0, 1, 0)
        }
        // Embers thrown off behind him: RIDE.slowBody.shed[0] on every shed[1]-th film frame, each gone in shed[2] frames. An ember lies on his way where he was when it was shed, carried after him by RIDE.slowBody.shedCarry of his way since; it drifts a little to one side, rises and falls (RIDE.slowBody.shedGo: the most to a side, the least and the most it rises, how fast it falls), cools and dies.
        // How long ago each of the last film frames began, in seconds of the scene: the film frames lie as far apart on his way as the film ran fast on them.
        const back: number[] = [lead * rate / TRACK.hz]
        for (let j = 1; j <= RIDE.slowBody.shed[2]!; j++) back[j] = back[j - 1]! + (j === 1 ? rate : (rates?.[3 + j] ?? rate)) / TRACK.hz
        for (let k = 0; k < RIDE.slowBody.shed[2]!; k++) {
          const born = frameNo - k
          if (((born % RIDE.slowBody.shed[1]!) + RIDE.slowBody.shed[1]!) % RIDE.slowBody.shed[1]! !== 0) continue
          along(path, back[k]! * (1 - RIDE.slowBody.shedCarry), WAS)
          const a01 = Math.min(1, (k + lead) / RIDE.slowBody.shed[2]!)
          for (let i = 0; i < RIDE.slowBody.shed[0]!; i++) {
            const key = born * 7 + i
            put(6, WAS[0], WAS[1], WAS[2], (chance(key, 256) - 0.5) * 2 * RIDE.slowBody.shedGo[0]!, RIDE.slowBody.shedGo[1]! + (RIDE.slowBody.shedGo[2]! - RIDE.slowBody.shedGo[1]!) * chance(key, 254), k + lead, FIRE.emberWide * BALL * (0.6 + 0.8 * chance(key, 257)), a01, 10 + chance(key, 258), 2, level * ride * bodyK * (1 - 0.5 * a01), 0, 0, 0)
          }
        }
""" + s[k:]
open(p, 'w').write(s)
print('applied round 10 to', sys.argv[1])
