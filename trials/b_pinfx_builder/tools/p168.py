import sys
root=sys.argv[1]
f=root+'/src/table/pinfx.ts'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
rep("  puffs: 6,\n","  puffs: 0,\n")
rep("crownSmoke: [0.09, 2.3, 0.3, 0.25, 2.4], crownSmokeOf: [[1, -0.3], [3, -0.1], [6, 0.15], [7, 0.4]],","crownSmoke: [0.09, 1.4, 0.3, 0.25, 2.4], crownSmokeOf: [[1, -0.5], [4, -0.25], [7, 0.5]],")
rep(" wash: 0.15,"," wash: 0.05,")
rep("washFront: [0.16, 0.05, 0.95]","washFront: [0.06, 0.05, 0.95]")
rep(" through: 0.25,"," through: 0.12,")
open(f,'w').write(s)
