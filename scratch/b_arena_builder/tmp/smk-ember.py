p='/tmp/smk/src/arena/finish.ts'; s=open(p).read()
a="        data[at + 2] = Math.round(emberOf![n]! * cut * (1 - k))"
assert s.count(a)==1
s=s.replace(a,"        // Its embers stay as they are by day (the Builder, 5:52 AM MT Dec 2: nothing changes in the walk, the landing or the press).\n        data[at + 2] = Math.round(emberOf![n]! * cut)")
open(p,'w').write(s); print('ember fade by day off')
