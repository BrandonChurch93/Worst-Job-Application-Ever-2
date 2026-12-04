# Round 8, third step: the shortening by what the eye sees, the turn over nine film frames.
import sys
root = sys.argv[1]
def sub(path, pairs):
    s = open(f'{root}/{path}').read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a[:90])
        s = s.replace(a, b)
    open(f'{root}/{path}', 'w').write(s)
sub('src/table/pinfx.ts', [("turn: 8, fade: [0.25, 0.06], shrink: [2, 0.667]", "turn: 9, fade: [0.25, 0.06], shrink: [2, 0.72, 0.75]")])
sub('src/table/real/lights/pinfx.ts', [
    ("      if (m == 0) lenS = ${(1 - RIDE.slowBody.root).toFixed(2)} + (${RIDE.slowBody.streak.toFixed(2)} * min(1.0, length(s3)) - ${(1 - RIDE.slowBody.root).toFixed(2)}) * mj.y;\n",
     "      // It is the length the eye sees past the rim that shortens by that share (the eye sees the body to RIDE.slowBody.room[3] of its length), and the streak counts as seen to RIDE.slowBody.shrink[2] at least, so a turn of the wire toward the lens does not shorten it at one blow.\n      if (m == 0) lenS = ((${(RIDE.slowBody.room[3]! * RIDE.slowBody.streak).toFixed(3)} * clamp(length(s3), ${RIDE.slowBody.shrink[2]!.toFixed(2)}, 1.0) - ${(1 - RIDE.slowBody.root).toFixed(2)}) * mj.y + ${(1 - RIDE.slowBody.root).toFixed(2)}) / ${RIDE.slowBody.room[3]!.toFixed(2)};\n"),
])
print('applied 3')
