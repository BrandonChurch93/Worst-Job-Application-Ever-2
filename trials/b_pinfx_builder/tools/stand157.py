R='/home/user/workspace/pin741/'
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
# a ball that still moves: the film's blur thins its fire, so its flames are fuller
sub(L, "    dens -= 0.5 * smoothstep(0.75, 1.1, al) * (1.0 - best.w);\n", "    dens -= 0.5 * smoothstep(0.75, 1.1, al) * (1.0 - best.w);\n    // While the ball still moves the film's blur thins its fire: its flames are fuller then.\n    dens += 0.45 * age;\n")
sub(L, "(1.0 - 0.86 * smoothstep(0.2, 0.95, al))", "(1.0 - 0.9 * smoothstep(0.12, 0.8, al))")
sub(C, "crownHeat: [[0.3, 0.02, 0.0], [0.95, 0.14, 0.01],", "crownHeat: [[0.42, 0.03, 0.0], [0.8, 0.085, 0.008],")
sub(C, "core: [0.085, 0.14, 0.2]", "core: [0.068, 0.115, 0.17]")
