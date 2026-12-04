import re
def sub(s, a, b, n=1):
    c = s.count(a); assert c == n, (a[:70], c); return s.replace(a, b)
f='src/table/pinfx.ts'; s=open(f).read()
s=sub(s,"crown: [[-1.25, -0.25, 0.4, 0.13, 0.25, 0, 1], [-0.98, -0.1, 0.75, 0.17, 0.2, 0, 0.93], [-0.66, 0.15, 0.5, 0.15, -0.15, 0, 1], [-0.38, -0.15, 1.0, 0.22, 0.22, 0, 1], [-0.05, 0.1, 0.6, 0.17, -0.2, 0, 0.93], [0.25, -0.1, 0.85, 0.2, 0.1, 0, 1], [0.58, 0.2, 0.5, 0.15, -0.2, 0, 0.94], [0.9, -0.05, 0.8, 0.18, 0.15, 0, 1], [1.22, 0.2, 0.4, 0.13, -0.2, 0, 1]]",
"crown: [[-1.25, -0.25, 0.35, 0.13, 0.25, 0, 1], [-0.98, -0.1, 0.6, 0.17, 0.2, 0, 0.93], [-0.66, 0.15, 0.22, 0.14, -0.15, 0, 1], [-0.38, -0.15, 1.1, 0.25, 0.22, 0, 1], [-0.05, 0.1, 0.45, 0.17, -0.2, 0, 0.93], [0.25, -0.1, 0.2, 0.14, 0.1, 0, 1], [0.58, 0.2, 0.95, 0.23, -0.2, 0, 0.94], [0.9, -0.05, 0.5, 0.17, 0.15, 0, 1], [1.22, 0.2, 0.3, 0.13, -0.2, 0, 1]]")
s=sub(s,"crownLean: 0.15,","crownLean: 0.6, crownShare: [0.8, 1], crownMove: [0.15, 0.45, 0.3], crownWisp: [0.5, 1.6, 0.14, 0.8], spark: { most: 3, clusters: 6, each: 5, life: 0.45, out: [2, 6], up: [3, 8], fan: 0.35, wide: 0.02, long: 0.006, apart: 0.015 },")
s=sub(s,"crownSmoke: [0.1, 2.6, 0.3, 0.25, 1.5]","crownSmoke: [0.09, 2.3, 0.3, 0.25, 2.4]")
s=sub(s,"crownSmokeOf: [[1, -0.3], [3, -0.12], [5, 0.2], [7, 0.35]]","crownSmokeOf: [[1, -0.3], [3, -0.1], [6, 0.15], [7, 0.4]]")
s=sub(s,"emberFewer: 0.55","emberFewer: 0.8")
s=sub(s,"and the whole crown leans against the way of the ball, `crownLean` at the most.","and the whole crown leans against the way of the ball, `crownLean` at the most (`crownShare` of that in a flame's foot and in its bow). While the ball moves the red edge of its fire is kept (`crownMove`: how much further in the colour starts and ends its climb, and how much of the yellow heart is taken, at full speed). A wisp of its smoke wanders and bends (`crownWisp`: how often along it, how far, how strongly it curves to one side, and over how many radii that sets in), so none is straight. Its sparks there (`spark`): `clusters` handfuls of `each`, thrown up from the top of the ball in one direction `fan` radians wide, short and bright, falling and dying; no ember is longer there than `most` times its width.")
open(f,'w').write(s)
f='src/table/real/lights/pinfx.ts'; s=open(f).read()
s=sub(s,"lean * 0.4 + ${(c[1]! + CALM.crownOut * c[0]!).toFixed(3)}","lean * ${CALM.crownShare[0]!.toFixed(2)} + ${(c[1]! + CALM.crownOut * c[0]!).toFixed(3)}",2)
s=sub(s,"lean * 0.6 + ${c[4]!.toFixed(3)}","lean * ${CALM.crownShare[1]!.toFixed(2)} + ${c[4]!.toFixed(3)}",2)
s=sub(s,"vec2 flow = vec2(sin(lean * 0.6), cos(lean * 0.6));","vec2 flow = vec2(sin(lean * ${CALM.crownShare[1]!.toFixed(2)}), cos(lean * ${CALM.crownShare[1]!.toFixed(2)}));")
s=sub(s,"float depth = smoothstep(0.1, ${CALM.crownEdge[1]!.toFixed(2)}, dens);","float depth = smoothstep(0.1 + ${CALM.crownMove[0]!.toFixed(2)} * age, ${CALM.crownEdge[1]!.toFixed(2)} + ${CALM.crownMove[1]!.toFixed(2)} * age, dens);")
s=sub(s,"* smoothstep(0.4, 1.2, dens);\n    float heat = ${CALM.crownTone[0]","* smoothstep(0.4, 1.2, dens) * (1.0 - ${CALM.crownMove[2]!.toFixed(2)} * age);\n    float heat = ${CALM.crownTone[0]")
s=sub(s,"float x = dot(g, vec2(su.y, -su.x)) - (fbm(vec2(h * 0.8 - uTime * 1.3 + id * 7.0, id * 3.0)) - 0.5) * 0.9 * smoothstep(0.0, 1.2, h);",
"float x = dot(g, vec2(su.y, -su.x)) - (fbm(vec2(h * ${CALM.crownWisp[0]!.toFixed(2)} - uTime * 1.3 + id * 7.0, id * 3.0)) - 0.5) * ${CALM.crownWisp[1]!.toFixed(2)} * smoothstep(0.0, ${CALM.crownWisp[3]!.toFixed(2)}, h) - ${(k % 2 ? 1 : -1) * 1}.0 * ${CALM.crownWisp[2]!.toFixed(2)} * max(h, 0.0) * max(h, 0.0);")
s=sub(s,"len = mix(len, min(len, wideE * 5.0), ember);","len = mix(len, min(len, wideE * mix(5.0, ${CALM.spark.most.toFixed(1)}, uStand)), ember);")
s=sub(s,"    float fade = (1.0 - smoothstep(0.55, 1.0, age)) * level;\n    rgb = hot * core * fade;","    // And a spark there has a bright heart while it is young.\n    hot = mix(hot, vec3(1.6, 1.3, 0.55), uStand * smoothstep(0.45, 0.8, d) * (1.0 - smoothstep(0.1, 0.6, age)));\n    float fade = (1.0 - smoothstep(0.55, 1.0, age)) * level;\n    rgb = hot * core * fade;")
a="    // The heat round it, and the true light it throws on the table.\n"
b="""    // The sparks of the stand: handfuls thrown up from the top of the ball, each handful one way, falling and dying.
    if (held > 0 && level > 0) {
      const K = CALM.spark
      for (let c = 0; c < K.clusters; c++) {
        const life = K.life * (0.7 + 0.6 * chance(c, 271))
        const u = time / life + chance(c, 272)
        const cyc = Math.floor(u)
        const key = c + cyc * 131
        const turn = chance(key, 273) * Math.PI * 2
        const born = (u - cyc) * life
        along(path, Math.min((TRACK.points - 2) / TRACK.hz, born), P)
        for (let j = 0; j < K.each; j++) {
          const age = born - j * K.apart
          if (age < 0 || age > since) continue
          const way = turn + (chance(key * 7 + j, 274) - 0.5) * 2 * K.fan
          const out = span(K.out, chance(key * 7 + j, 275)) * BALL
          const vx = Math.cos(way) * out
          const vy = Math.sin(way) * out
          const vz0 = span(K.up, chance(key * 7 + j, 276)) * BALL
          const zz = P[2] + 0.45 * BALL + vz0 * age - 0.5 * FIRE.emberFall * BALL * age * age
          if (zz < 2) continue
          const vz = vz0 - FIRE.emberFall * BALL * age
          put(2, P[0] + Math.cos(turn) * 0.3 * BALL + vx * age, P[1] + Math.sin(turn) * 0.3 * BALL + vy * age, zz, vx * K.long, vy * K.long, vz * K.long, K.wide * BALL * (0.5 + chance(key * 7 + j, 277)), age / life, chance(key * 7 + j, 278), 2, level * held, 0, 0)
        }
      }
    }
"""
s=sub(s,a,b+a)
open(f,'w').write(s)
