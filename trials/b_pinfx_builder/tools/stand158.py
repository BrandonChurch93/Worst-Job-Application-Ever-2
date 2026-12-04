R='/home/user/workspace/pin741/'
C='src/table/pinfx.ts'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
# the licks over the rim are off in the committed step (the critic: a plank); the late piece stays for the light on the arrow
sub(C, "[-0.7, 0.2, 1.15, 0.25, -0.15, 1, 0.95]", "[-0.7, 0.2, 1.15, 0.25, -0.15, 1, 1]")
sub(C, "[0.36, -0.2, 0.95, 0.22, 0.1, 0, 0.93]", "[0.36, -0.2, 0.95, 0.22, 0.1, 0, 1]")
sub(C, "[1.02, -0.1, 0.65, 0.18, 0.15, 0, 0.96]", "[1.02, -0.1, 0.65, 0.18, 0.15, 0, 1]")
