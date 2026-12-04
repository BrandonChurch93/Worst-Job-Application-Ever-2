# Round 8 on the speed-trial tree (from the round 7b state). Every replacement must match exactly once.
import sys
root = sys.argv[1]
def sub(path, pairs):
    s = open(f'{root}/{path}').read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a[:90])
        s = s.replace(a, b)
    open(f'{root}/{path}', 'w').write(s)

sub('src/table/pinfx.ts', [
    ("morph: [0.45, 1], half: 9, streak: 5, flick: [0.22, 0.18, 0.08], room: [0.06, 1.2, 0.5]",
     "turn: 7, fade: [0.25, 0.06], shrink: [2, 0.667], near: 12, train: [0.55, 19.5, 0.35], streak: 5, flick: [0.1, 0.09, 0.05], room: [0.045, 1.2, 0.5]"),
    ("flow: [52, 62]", "flow: [52, 46.8]"),
])

sub('src/pages/step3/pinfx.ts', [
    ("""  for (let j = 0; j < RIDE.slowBody.past + RIDE.slowBody.shed[2]!; j++) {
    t -= rateAt(sceneOf(Math.max(0, t - 1e-6))) / 60
    out.push(rateNear(t))
  }
  return out
}""",
     """  const most = RIDE.slowBody.past + RIDE.slowBody.shed[2]!
  // Whether the film is slowed on each film frame: `near` frames ahead of this one (index 0 the furthest ahead), this one, and the frames behind it.
  const slow: boolean[] = []
  let a = time
  for (let j = 0; j < RIDE.slowBody.near; j++) {
    a += rateAt(sceneOf(Math.max(0, a))) / 60
    slow.unshift(rateNear(a) < 0.999)
  }
  slow.push(rateNear(time) < 0.999)
  for (let j = 0; j < most + RIDE.slowBody.near; j++) {
    t -= rateAt(sceneOf(Math.max(0, t - 1e-6))) / 60
    const r = rateNear(t)
    if (j < most) out.push(r)
    slow.push(r < 0.999)
  }
  // And for this film frame and each of those behind it: how many film frames it lies inside its slow stretch, counted from the nearer end of the stretch (1 on its first and on its last frame, `near` at most, 0 at full pace). The change between the streak and the body goes by this count, so it takes the same number of film frames whatever the rates are.
  for (let j = 0; j <= most; j++) {
    const at = RIDE.slowBody.near + j
    let into = 0
    while (into < RIDE.slowBody.near && slow[at + into]) into++
    let left = 0
    while (left < RIDE.slowBody.near && at - left >= 0 && slow[at - left]) left++
    out.push(Math.min(into, left))
  }
  return out
}"""),
])

L = 'src/table/real/lights/pinfx.ts'
sub(L, [
    ("uniform vec4 uPast[${RIDE.slowBody.past + RIDE.slowBody.shed[2]! + 1}];\n",
     "uniform vec4 uPast[${RIDE.slowBody.past + RIDE.slowBody.shed[2]! + 1}];\nuniform vec2 uMorph[${RIDE.slowBody.past + RIDE.slowBody.shed[2]! + 1}];\n"),
    ("uPast: { value: Array.from({ length: RIDE.slowBody.past + RIDE.slowBody.shed[2]! + 1 }, () => new THREE.Vector4(0, 0, 1, 0)) }",
     "uPast: { value: Array.from({ length: RIDE.slowBody.past + RIDE.slowBody.shed[2]! + 1 }, () => new THREE.Vector4(0, 0, 1, 0)) }, uMorph: { value: Array.from({ length: RIDE.slowBody.past + RIDE.slowBody.shed[2]! + 1 }, () => new THREE.Vector2(1, 0)) }"),
    ("      for (let j = 0; j < (b.mat.uniforms.uPast!.value as THREE.Vector4[]).length; j++) (m.mat.uniforms.uPast!.value as THREE.Vector4[])[j]!.copy((b.mat.uniforms.uPast!.value as THREE.Vector4[])[j]!)\n",
     "      for (let j = 0; j < (b.mat.uniforms.uPast!.value as THREE.Vector4[]).length; j++) (m.mat.uniforms.uPast!.value as THREE.Vector4[])[j]!.copy((b.mat.uniforms.uPast!.value as THREE.Vector4[])[j]!)\n      for (let j = 0; j < (b.mat.uniforms.uMorph!.value as THREE.Vector2[]).length; j++) (m.mat.uniforms.uMorph!.value as THREE.Vector2[])[j]!.copy((b.mat.uniforms.uMorph!.value as THREE.Vector2[])[j]!)\n"),
    # vertex: the way and the length
    ("    // On each of those frames: how far the change from the streak to the body had gone (from how slow the film was then, between the two numbers of RIDE.slowBody.morph), the streak's way",
     "    // On each of those frames: how far the change from the streak to the body had gone (uMorph x: by the count of film frames into the slow stretch, RIDE.slowBody.turn of them for the whole turn), the streak's way"),
    ("""    float morphS = 0.0;
    float seenS = 1.0;
""", """    float lenS = 0.0;
    float sense = 1.0;
"""),
    ("""      float mo = clamp((pj.w - ${RIDE.slowBody.morph[0]!.toFixed(2)}) / ${(RIDE.slowBody.morph[1]! - RIDE.slowBody.morph[0]!).toFixed(2)}, 0.0, 1.0);
""", """      vec2 mj = uMorph[int(km + 0.5)];
      float mo = mj.x;
"""),
    ("""      float am = angS + dA * mo;
      meanV += vec2(cos(am), sin(am));
      if (m == 0) {
        morphS = mo;
        seenS = min(1.0, length(s3));
      }
    }
    float ang = atan(meanV.y, meanV.x + 0.00001);
    wayB = vec3(cos(ang), sin(ang), mix(max(${RIDE.slowBody.long.toFixed(2)}, ${RIDE.slowBody.streak.toFixed(2)} * seenS), ${RIDE.slowBody.long.toFixed(2)}, morphS));
""", """      // Every frame of the mean turns the same way round as the newest one, so the mean never cuts across.
      if (m == 0) sense = dA < 0.0 ? -1.0 : 1.0;
      else if (dA * sense < 0.0 && abs(dA) > 1.5708) dA += sense * 6.2832;
      float am = angS + dA * mo;
      meanV += vec2(cos(am), sin(am));
      // The streak's length while it shortens into the body (uMorph y: its share, a third less on each film frame), as long as the streak is seen.
      if (m == 0) lenS = mj.y * ${RIDE.slowBody.streak.toFixed(2)} * min(1.0, length(s3));
    }
    float ang = atan(meanV.y, meanV.x + 0.00001);
    wayB = vec3(cos(ang), sin(ang), ${RIDE.slowBody.long.toFixed(2)});
    // The body's length is cut so that its point stays inside the frame with room to spare; never under a floor, so a ball right at the frame's edge still burns. While the streak shortens into the body it is as long as the streak, and may leave the frame as the streak does.
    {
      vec4 hc = projectionMatrix * vec4(hv, 1.0);
      vec2 hn = hc.xy / max(hc.w, 0.0001);
      vec2 rN = 0.5 * uBall * vec2(projectionMatrix[0][0], projectionMatrix[1][1]) / max(-hv.z, 1.0);
      float rootB = ${RIDE.slowBody.root.toFixed(2)};
      float room = ${RIDE.slowBody.room[1]!.toFixed(2)} / rN.y + 1.0 - rootB;
      // How far the point goes up and to the side for each radius of length: along its way, and by its curl upward and its sway across it.
      float goY = wayB.y + ${RIDE.slowBody.curl.toFixed(2)} * wayB.x * wayB.x + ${(RIDE.slowBody.sway * 0.5 + RIDE.slowBody.wave[2]! * 0.5).toFixed(2)} * abs(wayB.x);
      float goX = abs(wayB.x) + ${RIDE.slowBody.curl.toFixed(2)} * abs(wayB.x * wayB.y) + ${(RIDE.slowBody.sway * 0.5 + RIDE.slowBody.wave[2]! * 0.5).toFixed(2)} * abs(wayB.y);
      if (goY > 0.05) room = min(room, (1.0 - ${RIDE.slowBody.room[0]!.toFixed(3)} - hn.y) / (rN.y * goY) - rootB);
      if (wayB.y < -0.05) room = min(room, (1.0 - ${RIDE.slowBody.room[0]!.toFixed(3)} + hn.y) / (rN.y * -wayB.y) - rootB);
      if (goX > 0.05) room = min(room, (1.0 - ${RIDE.slowBody.room[0]!.toFixed(3)} - hn.x * sign(wayB.x)) / (rN.x * goX) - rootB);
      wayB.z = max(max(min(wayB.z, room / ${(1 + RIDE.slowBody.flick[0]! * (1 + RIDE.slowBody.flick[2]!)).toFixed(3)}), min(wayB.z, ${(RIDE.slowBody.room[2]! * RIDE.slowBody.long).toFixed(2)})), lenS);
    }
"""),
    ("""  // The body's length on this film frame (axis z: its share) is cut so that its point stays inside the frame with room to spare, and so that it is never longer past the rim than the cap on a flame; never under a floor, so a ball right at the frame's edge still burns.
  if (body > 0.5) {
    vec4 hc = projectionMatrix * vec4(heroV, 1.0);
    vec2 hn = hc.xy / max(hc.w, 0.0001);
    vec2 rN = 0.5 * uBall * vec2(projectionMatrix[0][0], projectionMatrix[1][1]) / max(-heroV.z, 1.0);
    float rootB = ${RIDE.slowBody.root.toFixed(2)};
    float room = ${RIDE.slowBody.room[1]!.toFixed(2)} / rN.y + 1.0 - rootB;
    // How far the point goes up and to the side for each radius of length: along its way, and by its curl upward and its sway across it.
    float goY = wayB.y + ${RIDE.slowBody.curl.toFixed(2)} * wayB.x * wayB.x + ${(RIDE.slowBody.sway * 0.5 + RIDE.slowBody.wave[2]! * 0.5).toFixed(2)} * abs(wayB.x);
    float goX = abs(wayB.x) + ${RIDE.slowBody.curl.toFixed(2)} * abs(wayB.x * wayB.y) + ${(RIDE.slowBody.sway * 0.5 + RIDE.slowBody.wave[2]! * 0.5).toFixed(2)} * abs(wayB.y);
    if (goY > 0.05) room = min(room, (1.0 - ${RIDE.slowBody.room[0]!.toFixed(2)} - hn.y) / (rN.y * goY) - rootB);
    if (wayB.y < -0.05) room = min(room, (1.0 - ${RIDE.slowBody.room[0]!.toFixed(2)} + hn.y) / (rN.y * -wayB.y) - rootB);
    if (goX > 0.05) room = min(room, (1.0 - ${RIDE.slowBody.room[0]!.toFixed(2)} - hn.x * sign(wayB.x)) / (rN.x * goX) - rootB);
    float base = max(min(wayB.z, room / ${(1 + RIDE.slowBody.flick[0]! * (1 + RIDE.slowBody.flick[2]!)).toFixed(3)}), min(wayB.z, ${(RIDE.slowBody.room[2]! * RIDE.slowBody.long).toFixed(2)}));
    vBack = vec3(wayB.xy, base * aAxis.z);
  }
""", """  // The body's length on this film frame (axis z: its share of the length found above).
  if (body > 0.5) vBack = vec3(wayB.xy, wayB.z * aAxis.z);
"""),
    # fragment: the lumps
    ("""    vec2 lk = vec2(v * ${RIDE.slowBody.lick[0]!.toFixed(2)} + seed * 7.0, u * ${RIDE.slowBody.lick[1]!.toFixed(2)} - uTime * ${RIDE.slowBody.flow[0]!.toFixed(2)});
    float n1 = mix(soft(lk - vec2(3.7, 0.0)), soft(lk + vec2(3.7, 0.0)), smoothstep(-0.35, 0.35, vw));
""", """    // Each side has its own train of round swells (RIDE.slowBody.train: their spacing in radii, their speed in radii a second, the least a swell is of the largest). A swell is born at the root and travels to the point at that speed, the same swell with the same size all its way: so the outline of one film frame is the outline of the frame before, moved on.
    float ph = (u - ${RIDE.slowBody.root.toFixed(2)}) / ${RIDE.slowBody.train[0]!.toFixed(3)} - uTime * ${(RIDE.slowBody.train[1]! / RIDE.slowBody.train[0]!).toFixed(3)} + seed * 7.0;
    float sA = sin(3.14159 * fract(ph));
    float sB = sin(3.14159 * fract(ph + 0.5));
    float n1 = mix((${RIDE.slowBody.train[2]!.toFixed(2)} + ${(1 - RIDE.slowBody.train[2]!).toFixed(2)} * (0.5 + 0.5 * hash2(vec2(floor(ph), 3.0)).x)) * sA * sA, (${RIDE.slowBody.train[2]!.toFixed(2)} + ${(1 - RIDE.slowBody.train[2]!).toFixed(2)} * (0.5 + 0.5 * hash2(vec2(floor(ph + 0.5), 11.0)).x)) * sB * sB, smoothstep(-0.35, 0.35, vw));
"""),
    ("float deep = w - abs(v) + max(-0.55 * w, ((smoothstep(0.3, 0.7, n1) - 0.45) * ", "float deep = w - abs(v) + max(-0.55 * w, ((n1 - 0.45) * "),
    # CPU
    ("""      const tonguesRaw = slowRun <= 0 ? 1 : Math.pow(0.5, slowRun * RIDE.slowBody.half)
      const tonguesK = tonguesRaw < 0.02 ? 0 : tonguesRaw
      const bodyK = 1 - tonguesK
      if (bodyK > 0 && level * ride > 0) {
        // The way the ball came on each of the last film frames, and how slow the film was then: the shader turns the fire's way from these (see wayB there).
        const rates = ctx.byId.get('pinfx.ride')?.v
""", """      // How many film frames this frame (0) and each frame behind it lies inside its slow stretch, from the nearer end of the stretch: the change goes by this count.
      const rates = ctx.byId.get('pinfx.ride')?.v
      const kept = RIDE.slowBody.past + RIDE.slowBody.shed[2]!
      const nearOf = (j: number): number => rates?.[5 + kept + j] ?? (slowRun > 0 ? RIDE.slowBody.near : 0)
      const tonguesK = nearOf(0) <= 0 ? 1 : (RIDE.slowBody.fade[nearOf(0) - 1] ?? 0)
      const bodyK = 1 - tonguesK
      if (bodyK > 0 && level * ride > 0) {
        // The way the ball came on each of the last film frames, and how slow the film was then: the shader turns the fire's way from these (see wayB there).
        const morphs = b.mat.uniforms.uMorph!.value as THREE.Vector2[]
"""),
    ("""          ways[j]!.set(wx / wl, wy / wl, wz / wl, sj)
""", """          ways[j]!.set(wx / wl, wy / wl, wz / wl, sj)
          // The share of the turn from the streak's way to the body's, and the streak's length as a share of its full length: whole for the first RIDE.slowBody.shrink[0] frames, then that much of the frame before.
          const nj = nearOf(j)
          morphs[j]!.set(Math.min(1, nj / RIDE.slowBody.turn), Math.pow(RIDE.slowBody.shrink[1]!, Math.max(0, nj - RIDE.slowBody.shrink[0]!)))
"""),
    ("const size = slowRun < RIDE.slowBody.morph[1]! ? Math.max(", "const size = nearOf(0) < RIDE.slowBody.shrink[0]! + 6 ? Math.max("),
])
print('applied')
