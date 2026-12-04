R='/home/user/workspace/pin741/'
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
sub(L, "smoothstep(0.0, 0.12, one.x) * (1.0 - one.w)", "smoothstep(0.06, 0.24, one.x) * (1.0 - one.w)")
sub(C, "[-0.7, 0.2, 1.15, 0.25, -0.15, 1, 0.92]", "[-0.7, 0.2, 1.15, 0.25, -0.15, 1, 0.95]")
sub(C, "[0.36, -0.2, 0.95, 0.22, 0.1, 0, 0.9]", "[0.36, -0.2, 0.95, 0.22, 0.1, 0, 0.93]")
sub(C, "[1.02, -0.1, 0.65, 0.18, 0.15, 0, 0.94]", "[1.02, -0.1, 0.65, 0.18, 0.15, 0, 0.96]")
