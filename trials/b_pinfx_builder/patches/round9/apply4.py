# Round 9 (on top of round 8): the fire wraps the rear of the ball, light on the glass, swells that stand out, embers in bursts that trail him, the crown fades as the streak does.
import sys
root = sys.argv[1]
def sub(path, pairs):
    s = open(f'{root}/{path}').read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a[:90])
        s = s.replace(a, b)
    open(f'{root}/{path}', 'w').write(s)
sub('src/table/pinfx.ts', [
    ("slowCrown: 3.5", "slowCrown: 9"),
    ("train: [1.1, 19.5, 0.35]", "train: [0.7, 19.5, 0.4, 1.7]"),
    ("shed: [0, 1, 8]", "shed: [2, 4, 12], shedTurn: 90, shedCarry: 0.45, shedHeart: [0.45, 0.8, 0.25, 0.6]"),
    ("shedBig: 2.8", "shedBig: 3.8, collar: [1.0, 1.5, 0.34, 0.3, 0.42, 2.6, 1.2], over: [0.25, 0.72, 0.86], lit: [0.22, -0.5, 0.95, 0.12]"),
])
L = 'src/table/real/lights/pinfx.ts'
sub(L, [
    # the crown fades with the streak instead of being dropped tongue by tongue
    ("      if (crown && ride > 0 && chance(i, ball * 97 + 29) < ride * RIDE.slowCrown * (1 - rate)) continue\n",
     "      const crownK = crown && ride > 0 ? 1 - ride * Math.min(1, RIDE.slowCrown * (1 - rate)) : 1\n      if (crownK <= 0) continue\n"),
    ("fat, a01, chance(key, 11), 1, level, steel, crown ? 0 : Math.max(crowd * behind, lick ? Math.min(1, a01 * FIRE.lickLife) : a01), comet)\n",
     "fat, a01, chance(key, 11), 1, level * crownK, steel, crown ? 0 : Math.max(crowd * behind, lick ? Math.min(1, a01 * FIRE.lickLife) : a01), comet)\n"),
    # swells that stand out: a skewed bell, steep toward the point
    ("    float sA = sin(3.14159 * fract(ph));\n    float sB = sin(3.14159 * fract(ph + 0.5));\n",
     "    // A swell is steep on the side of the point and long on the side of the root, as a lick is (RIDE.slowBody.train[3]).\n    float sA = sin(3.14159 * pow(fract(ph), ${RIDE.slowBody.train[3]!.toFixed(2)}));\n    float sB = sin(3.14159 * pow(fract(ph + 0.5), ${RIDE.slowBody.train[3]!.toFixed(2)}));\n"),
    # the wrap and the light on the glass
    ("""    float inB = 1.0 - smoothstep(0.9, 1.0, length(p));
    float warmG = inB * (1.0 - a) * smoothstep(${RIDE.slowBody.glass[1]!.toFixed(2)}, ${RIDE.slowBody.glass[2]!.toFixed(2)}, u) * smoothstep(0.55, 0.95, length(p)) * (0.55 + 0.9 * n2) * ${RIDE.slowBody.glass[0]!.toFixed(2)} * min(1.0, level);
    rgb += ramp(uClear, 0.45) * warmG;
""", """    float inB = 1.0 - smoothstep(0.9, 1.0, length(p));
    float warmG = inB * (1.0 - a) * smoothstep(${RIDE.slowBody.glass[1]!.toFixed(2)}, ${RIDE.slowBody.glass[2]!.toFixed(2)}, u) * smoothstep(0.55, 0.95, length(p)) * (0.55 + 0.9 * n2) * ${RIDE.slowBody.glass[0]!.toFixed(2)} * min(1.0, level);
    rgb += ramp(uClear, 0.45) * warmG;
    // The fire wraps the rear of the ball (RIDE.slowBody.collar): to both sides of the body low licks stand on the rim, as far round as the first angle in full and thinning to nothing at the second; no two a height, each leaning toward the body, each travelling along the rim into the body, so the ball sits in the fire's foot and no ring is drawn.
    float rr = length(p);
    float th = atan(dot(p, sd), dot(p, bk));
    float hgt = rr - 1.0;
    float thF = abs(th) + ${RIDE.slowBody.collar[6]!.toFixed(2)} * max(hgt, 0.0);
    float phc = thF / ${RIDE.slowBody.collar[4]!.toFixed(2)} + uTime * ${RIDE.slowBody.collar[5]!.toFixed(2)} + seed * 5.0 + step(0.0, th) * 0.37;
    float fc = fract(phc);
    float ampc = 0.5 + 0.5 * hash2(vec2(floor(phc), 5.0 + 4.0 * step(0.0, th))).x;
    float tooth = 1.0 - abs(2.0 * fc - 1.0);
    float arcK = 1.0 - smoothstep(${RIDE.slowBody.collar[0]!.toFixed(2)}, ${RIDE.slowBody.collar[1]!.toFixed(2)}, thF);
    float tallC = ${RIDE.slowBody.collar[2]!.toFixed(2)} * arcK * (${RIDE.slowBody.collar[3]!.toFixed(2)} + ${(1 - RIDE.slowBody.collar[3]!).toFixed(2)} * ampc) * tooth * sqrt(tooth);
    float densC = clamp((tallC - max(hgt, 0.0)) / max(tallC, 0.03), 0.0, 1.0) * step(0.02, tallC);
    // Over the glass the same fire is seen at RIDE.slowBody.over[0] of its strength at most, and only on a rim's width of it (from over[1] to over[2] of the radius, unevenly): never as far in as the arrow.
    float overK = mix(${RIDE.slowBody.over[0]!.toFixed(2)} * smoothstep(${RIDE.slowBody.over[1]!.toFixed(2)}, ${RIDE.slowBody.over[2]!.toFixed(2)}, rr - 0.08 * (tooth - 0.5)), 1.0, smoothstep(0.97, 1.0, rr));
    float aC = smoothstep(0.0, 0.45, densC) * overK * min(1.0, level);
    vec3 rgbC = ramp(uClear, 0.2 + 0.6 * densC * (1.0 - smoothstep(0.0, 0.3, hgt))) * aC;
    // Inside the outline the body itself is no stronger than that either, beyond a hair's breadth at the rim.
    float inK = mix(${RIDE.slowBody.over[0]!.toFixed(2)} * smoothstep(${RIDE.slowBody.over[1]!.toFixed(2)}, ${RIDE.slowBody.over[2]!.toFixed(2)}, rr), 1.0, smoothstep(0.97, 1.0, rr));
    rgb *= inK;
    a *= inK;
    rgb += rgbC * (1.0 - a);
    a += aC * (1.0 - a);
    // The fire's light on the glass and on the arrow's near side (RIDE.slowBody.lit: its strength at the rim, from where to where across the ball it falls off, its strength at least on the fire's side): a soft orange light from the rear rim inward, uneven and moving, no shape and no edge.
    float litK = (1.0 - smoothstep(0.92, 1.0, rr)) * pow(smoothstep(${RIDE.slowBody.lit[1]!.toFixed(2)}, ${RIDE.slowBody.lit[2]!.toFixed(2)}, u), 1.6) * (0.75 + 0.5 * n2) * ${RIDE.slowBody.lit[0]!.toFixed(2)} * min(1.0, level);
    rgb += vec3(1.0, 0.6, 0.22) * litK * (1.0 - a);
    a += litK * (1.0 - a);
"""),
    # embers: a white-hot heart while young
    ("    float fade = (1.0 - smoothstep(0.55, 1.0, age)) * level;\n    rgb = hot * core * fade;\n",
     "    // An ember shed from the point of the slow run's body (seed of 10 or more) has a pale hot heart while it is young.\n    hot = mix(hot, vec3(1.7, 1.45, 0.85), step(9.5, seed) * uRide * (1.0 - uStand) * smoothstep(${RIDE.slowBody.shedHeart[0]!.toFixed(2)}, ${RIDE.slowBody.shedHeart[1]!.toFixed(2)}, d) * (1.0 - smoothstep(${RIDE.slowBody.shedHeart[2]!.toFixed(2)}, ${RIDE.slowBody.shedHeart[3]!.toFixed(2)}, age)));\n    float fade = (1.0 - smoothstep(0.55, 1.0, age)) * level;\n    rgb = hot * core * fade;\n"),
    # embers: bursts after each quarter turn, carried along his path
    ("""          const born = frameNo - k
          const count = RIDE.slowBody.shed[0]! + Math.floor(chance(born, 253) * (RIDE.slowBody.shed[1]! - RIDE.slowBody.shed[0]! + 0.999))
          along(path, k / TRACK.hz, WAS)
""", """          const born = frameNo - k
          // A burst: RIDE.slowBody.shed[0] embers on each of the first shed[1] film frames after he has turned into another quarter of the compass (RIDE.slowBody.shedTurn degrees), none between.
          let turned = false
          for (let i = 0; i < RIDE.slowBody.shed[1]! && !turned; i++) turned = quarter(k + i) !== quarter(k + i + 1)
          const count = turned ? RIDE.slowBody.shed[0]! : 0
          // It is carried a little along his path (RIDE.slowBody.shedCarry of his way since), so it trails him.
          along(path, k * (1 - RIDE.slowBody.shedCarry) / TRACK.hz, WAS)
"""),
    ("        // Embers shed from the point: a few on each film frame, each gone in RIDE.slowBody.shed[2] frames. They stay where they were shed, climb and cool, so the ball leaves them behind.\n",
     "        // Embers shed from the point, each gone in RIDE.slowBody.shed[2] frames: they climb and cool, and the ball leaves them behind.\n        const quarter = (j: number): number => { const n = Math.min(TRACK.points - 3, j); return Math.floor((Math.atan2(path[n * 3 + 1]! - path[n * 3 + 7]!, path[n * 3]! - path[n * 3 + 6]!) * 180 / Math.PI + 360) / RIDE.slowBody.shedTurn) }\n"),
])
print('applied 4')
