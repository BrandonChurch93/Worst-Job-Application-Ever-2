#!/usr/bin/env python3
# 177r: at the stand the burst's white core is the ruled size (20 to 40 film px) and its thrown pieces are no longer than the core is wide.
import sys
T=sys.argv[1]
def sub(path, pairs):
    s=open(path).read()
    for old,new in pairs:
        assert s.count(old)==1, (path, s.count(old), old[:70])
        s=s.replace(old,new)
    open(path,'w').write(s)
sub(T+'/src/table/pinfx.ts', [("  core: [0.068, 0.115, 0.17],\n", "  core: [0.068, 0.115, 0.17],\n  standCore: 2.7,\n")])
sub(T+'/src/table/real/lights/pinfx.ts', [
 ("    float second = step(0.5, vQ.z);\n    float cells = mix(7.0, 6.0, second);\n", "    float second = step(0.5, vQ.z);\n    // At the stand the lens is close: there the core is WORKS.standCore times smaller in the picture, and the thrown pieces of the second frame are short and lie close round it.\n    float sm = min(1.0, uStand * 4.0);\n    float cells = mix(7.0, 6.0, second);\n"),
 ("    float where = 0.2 + 0.3 * h1;\n    float along = (r - where) / (0.03 + 0.05 * h3);\n", "    float where = mix(0.2 + 0.3 * h1, 0.06 + 0.07 * h1, sm);\n    float along = (r - where) / ((0.03 + 0.05 * h3) * mix(1.0, 0.4, sm));\n"),
 ("    float piece = (1.0 - smoothstep(0.004, 0.02 * (1.0 - 0.6 * abs(along)), across))", "    float piece = (1.0 - smoothstep(0.004 * mix(1.0, 0.5, sm), 0.02 * mix(1.0, 0.5, sm) * (1.0 - 0.6 * abs(along)), across))"),
 ("    float core = 1.0 - smoothstep(mix(${WORKS.core[0]!.toFixed(3)}, 0.07, second)", "    cr *= mix(1.0, ${WORKS.standCore.toFixed(2)}, sm);\n    float core = 1.0 - smoothstep(mix(${WORKS.core[0]!.toFixed(3)}, 0.07, second)"),
])
print('p177r applied to', T)
