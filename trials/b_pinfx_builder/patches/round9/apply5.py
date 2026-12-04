# Round 9, second step: gentler swells, a joined foot, embers that trail him closer, more light on the glass.
import sys
root = sys.argv[1]
def sub(path, pairs):
    s = open(f'{root}/{path}').read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a[:90])
        s = s.replace(a, b)
    open(f'{root}/{path}', 'w').write(s)
sub('src/table/pinfx.ts', [
    ("lump: [0.42, 0.06, 0.4]", "lump: [0.2, 0.06, 0.4]"),
    ("shedCarry: 0.45", "shedCarry: 0.75"),
    ("shedGo: [0.06, 0.14, 0.08]", "shedGo: [0.04, 0.09, 0.05]"),
    ("collar: [1.0, 1.5, 0.34, 0.3, 0.42, 2.6, 1.2], over: [0.25, 0.72, 0.86], lit: [0.22, -0.5, 0.95, 0.12]",
     "collar: [1.0, 1.55, 0.36, 0.3, 0.42, 2.6, 1.2, 0.3], over: [0.25, 0.72, 0.86], lit: [0.24, -0.5, 0.95, 0.3]"),
])
sub('src/table/real/lights/pinfx.ts', [
    (" * (${RIDE.slowBody.collar[3]!.toFixed(2)} + ${(1 - RIDE.slowBody.collar[3]!).toFixed(2)} * ampc) * tooth * sqrt(tooth);",
     " * (${RIDE.slowBody.collar[7]!.toFixed(2)} + ${(1 - RIDE.slowBody.collar[7]!).toFixed(2)} * (${RIDE.slowBody.collar[3]!.toFixed(2)} + ${(1 - RIDE.slowBody.collar[3]!).toFixed(2)} * ampc) * tooth * sqrt(tooth));"),
    ("    rgb += vec3(1.0, 0.6, 0.22) * litK * (1.0 - a);\n    a += litK * (1.0 - a);\n",
     "    rgb += vec3(1.0, 0.6, 0.22) * litK * (1.0 - a);\n    a += litK * (1.0 - a);\n    // And as light that only adds: it shows where the glass is dark and leaves the white of the arrow white.\n    rgb += vec3(1.0, 0.45, 0.12) * litK * ${(RIDE.slowBody.lit[3]! / RIDE.slowBody.lit[0]!).toFixed(3)};\n"),
])
print('applied 5')
