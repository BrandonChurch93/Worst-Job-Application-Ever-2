# Round 8, second step (on top of apply.py). Every replacement must match exactly once.
import sys
root = sys.argv[1]
def sub(path, pairs):
    s = open(f'{root}/{path}').read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a[:90])
        s = s.replace(a, b)
    open(f'{root}/{path}', 'w').write(s)
sub('src/table/pinfx.ts', [
    ("lump: [0.2, 0.06, 0.4], turn: 7, fade: [0.25, 0.06], shrink: [2, 0.667], near: 12, train: [0.55, 19.5, 0.35], streak: 5, flick: [0.1, 0.09, 0.05], room: [0.045, 1.2, 0.5]",
     "lump: [0.3, 0.06, 0.4], turn: 8, fade: [0.25, 0.06], shrink: [2, 0.667], near: 12, train: [1.1, 19.5, 0.35], streak: 5, flick: [0.06, 0.05, 0.03], room: [0.045, 1.2, 0.5, 0.85], shedBig: 2.6, swayFar: 1.6"),
    ("wave: [1.2, 30, 0.3]", "wave: [1.2, 23.4, 0.3]"),
])
L = 'src/table/real/lights/pinfx.ts'
sub(L, [
    ("      if (m == 0) lenS = mj.y * ${RIDE.slowBody.streak.toFixed(2)} * min(1.0, length(s3));\n",
     "      if (m == 0) lenS = ${(1 - RIDE.slowBody.root).toFixed(2)} + (${RIDE.slowBody.streak.toFixed(2)} * min(1.0, length(s3)) - ${(1 - RIDE.slowBody.root).toFixed(2)}) * mj.y;\n"),
    ("      wayB.z = max(max(min(wayB.z, room / ${(1 + RIDE.slowBody.flick[0]! * (1 + RIDE.slowBody.flick[2]!)).toFixed(3)}), min(wayB.z, ${(RIDE.slowBody.room[2]! * RIDE.slowBody.long).toFixed(2)})), lenS);\n",
     "      // The eye sees the body to RIDE.slowBody.room[3] of its length only: its thin point is gone before that.\n      wayB.z = max(max(min(wayB.z, room / ${(RIDE.slowBody.room[3]! * (1 + RIDE.slowBody.flick[0]! * (1 + RIDE.slowBody.flick[2]!))).toFixed(3)}), min(wayB.z, ${(RIDE.slowBody.room[2]! * RIDE.slowBody.long).toFixed(2)})), lenS);\n"),
    ("  wideE *= mix(1.0, (${RIDE.slowEmber[0]!.toFixed(2)} + ${RIDE.slowEmber[1]!.toFixed(2)} * fract(aP.z * 37.7)) * (1.0 - ${RIDE.slowEmber[2]!.toFixed(2)} * aP.y), slowE);\n",
     "  wideE *= mix(1.0, (${RIDE.slowEmber[0]!.toFixed(2)} + ${RIDE.slowEmber[1]!.toFixed(2)} * fract(aP.z * 37.7)) * (1.0 - ${RIDE.slowEmber[2]!.toFixed(2)} * aP.y), slowE);\n  // An ember shed from the body's point is larger, so it is seen at the film's size.\n  wideE *= mix(1.0, ${RIDE.slowBody.shedBig.toFixed(2)}, shed);\n"),
    (" * ${RIDE.slowBody.sway.toFixed(2)}) * t * t * far + (soft(", " * ${RIDE.slowBody.sway.toFixed(2)}) * t * t * min(far, ${RIDE.slowBody.swayFar.toFixed(2)}) + (soft("),
    ("float deep = w - abs(v) + max(-0.55 * w, ((n1 - 0.45) * ", "float deep = w - abs(v) + max(-0.55 * w, (w / ${RIDE.slowBody.wide.toFixed(2)}) * ((n1 - 0.45) * "),
    ("put(5, P[0], P[1], P[2], 0, 0, flick(frameNo), size * BALL,", "put(5, P[0], P[1], P[2], 0, 0, nearOf(0) < RIDE.slowBody.shrink[0]! + 5 ? 1 : flick(frameNo), size * BALL,"),
])
print('applied 2')
