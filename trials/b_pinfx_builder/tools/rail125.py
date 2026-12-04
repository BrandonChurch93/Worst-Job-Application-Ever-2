R='/home/user/workspace/pin741/'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:60], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
L='src/table/real/lights/pinfx.ts'
sub(L, "put(2, P[0] - sy * side, P[1] + sx * side, P[2] + (0.5 + 1.1 * a01) * BALL, sx * RIDE.smokeLong", "put(0, P[0] - sy * side, P[1] + sx * side, P[2] + (0.5 + 1.1 * a01) * BALL, sx * RIDE.smokeLong")
sub(L, "      // A thin dark smoke left where the ball was, at the sides of the tail: threads that stay where they were made and thin out.\n", "      // A thin dark smoke left where the ball was, at the sides of the tail: threads that stay where they were made and thin out. Drawn before the flames, so it shows beside and behind the fire and never lies over a flame.\n")
sub(L, "    a = min(a, mix(1.0, 0.9, lean));\n", "    a = min(a, mix(1.0, 0.9, lean));\n    // The wire's smoke ends inside its piece on every side: no straight edge.\n    a *= mix(1.0, (1.0 - smoothstep(0.55, 0.95, abs(q.x))) * smoothstep(0.0, 0.2, vUv.y) * (1.0 - smoothstep(0.7, 1.0, vUv.y)), lean);\n")
