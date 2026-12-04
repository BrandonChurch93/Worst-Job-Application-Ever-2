R='/home/user/workspace/pin741/'
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
sub(C, "washFront: [0, 0.05, 0.95],", "washFront: [0.1, 0.05, 0.95],")
sub(C, "less for a tongue that licks over the rim onto the front of the glass)", "less for a tongue that licks over the rim onto the front of the glass: that part of it is drawn a second time, late, after the ball, since the ball is drawn over the fire)")
# the late twin of the crown: only the feet that lick over the rim, inside the outline
sub(L, "    float rr = length(p);\n    fa *= smoothstep(inTo - 0.06 + (n2 - 0.5) * 0.05, inTo + (n2 - 0.5) * 0.05, rr);\n",
       "    float rr = length(p);\n    fa *= smoothstep(inTo - 0.06 + (n2 - 0.5) * 0.05, inTo + (n2 - 0.5) * 0.05, rr);\n    // Drawn a second time after the ball (steel 1): only what lies inside the outline of the glass, the feet of the tongues that lick over the rim.\n    float lateK = step(0.5, steel);\n    fa *= mix(1.0, (1.0 - smoothstep(0.99, 1.01, rr)) * (1.0 - step(0.995, inTo)), lateK);\n")
s=open(R+L).read()
a="(0.8 + 0.4 * n1) * smoothstep(0.94, 1.0, rr);"
assert s.count(a)==1
s=s.replace(a, "(0.8 + 0.4 * n1) * smoothstep(0.94, 1.0, rr) * (1.0 - lateK);")
open(R+L,'w').write(s)
sub(L, "put(1, path[0]!, path[1]!, path[2]!, 0, 0, 0, 2.5 * BALL, Math.min(1, went / CALM.rimSpeed), 0.31, 17, level * held, 0, lean, 0)",
       "put(1, path[0]!, path[1]!, path[2]!, 0, 0, 0, 2.5 * BALL, Math.min(1, went / CALM.rimSpeed), 0.31, 17, level * held, 0, lean, 0)\n        put(5, path[0]!, path[1]!, path[2]!, 0, 0, 0, 2.5 * BALL, Math.min(1, went / CALM.rimSpeed), 0.31, 17, level * held, 1, lean, 0)")
sub(L, "      if (CALM.washFront[0]! > 0) put(3, path[0]!", "      if (CALM.washFront[0]! > 0) put(6, path[0]!")
sub(L, "const MOST_WIRE = RIDE.pieces + RIDE.hug + RIDE.embers + RIDE.smoke + 2 * RIDE.shine.length * 30", "const MOST_WIRE = RIDE.pieces + RIDE.hug + RIDE.embers + RIDE.smoke + 2 * RIDE.shine.length * 30 + 2")
