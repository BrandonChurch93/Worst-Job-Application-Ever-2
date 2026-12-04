R='/home/user/workspace/pin741/'
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
# how far a flame licks inside the outline: grows from the flame's edge to its middle, whoever wins the place
sub(L, "    if (one.x > best.x) { best = one; inTo = ${c[6]!.toFixed(3)}; }`).join('\\n')}", "    if (one.x > best.x) best = one;\\n    inTo = min(inTo, mix(1.0, ${c[6]!.toFixed(3)}, smoothstep(0.0, 0.12, one.x) * (1.0 - one.w)));`).join('\\n')}")
sub(L, "best = vec4(hb - rad, clamp(rad / 1.2, 0.0, 1.0), 0.5, 0.0); inTo = 1.0; }", "best = vec4(hb - rad, clamp(rad / 1.2, 0.0, 1.0), 0.5, 0.0); }")
sub(L, "fa *= smoothstep(inTo - 0.06 + (n2 - 0.5) * 0.05, inTo + (n2 - 0.5) * 0.05, rr);", "fa *= smoothstep(inTo - 0.05 + (n2 - 0.5) * 0.05, inTo + (n2 - 0.5) * 0.05, rr);")
sub(L, "(1.0 - smoothstep(0.99, 1.01, rr)) * (1.0 - step(0.995, inTo))", "(1.0 - smoothstep(0.99, 1.01, rr)) * (1.0 - smoothstep(0.975, 0.995, inTo))")
sub(L, "What is drawn after the ball with the arrow, before its glass: the feet", "What is drawn after the ball with the arrow: the feet")
sub(C, "[-0.7, 0.2, 1.15, 0.25, -0.15, 1, 0.95]", "[-0.7, 0.2, 1.15, 0.25, -0.15, 1, 0.92]")
sub(C, "[0.36, -0.2, 0.95, 0.22, 0.1, 0, 0.94]", "[0.36, -0.2, 0.95, 0.22, 0.1, 0, 0.9]")
sub(C, "[1.02, -0.1, 0.65, 0.18, 0.15, 0, 0.96]", "[1.02, -0.1, 0.65, 0.18, 0.15, 0, 0.94]")
sub(C, "washFront: [0.1, 0.05, 0.95]", "washFront: [0.16, 0.05, 0.95]")
