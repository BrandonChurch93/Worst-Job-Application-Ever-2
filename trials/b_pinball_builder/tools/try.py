import subprocess, re, sys, shutil
P='src/pages/step3/ricochet.ts'
T='tests/polish-lamps.test.ts'
src=open(P).read()
keep=open(T).read()
a="      for (let i = 1; i < rows.length; i++) most = Math.max(most, rows[i]!.now - rows[i - 1]!.now)\n"
open(T,'w').write(keep.replace(a,a+"      for (let i = 1; i < rows.length; i++) if (rows[i]!.now - rows[i - 1]!.now > 0.34) console.log('JUMP', n.id, rows[i]!.film, (rows[i]!.now - rows[i - 1]!.now).toFixed(4))\n"))
line=[l for l in src.split('\n') if l.startswith('    [2.6, 6.65], [-2.75')][0]
cands={
 'A 2.42/6.95':"    [2.6, 6.65], [-2.42, 6.95], [2.42, 6.95], [-2.42, 6.95], [2.42, 6.95], [-2.42, 6.95],",
 'B 2.3/7.08':"    [2.6, 6.65], [-2.3, 7.08], [2.3, 7.08], [-2.3, 7.08], [2.3, 7.08], [-2.3, 7.08],",
 'C 2.5/6.85':"    [2.6, 6.65], [-2.5, 6.85], [2.5, 6.85], [-2.5, 6.85], [2.5, 6.85], [-2.5, 6.85],",
 'D 2.36/7.0':"    [2.6, 6.65], [-2.36, 7.0], [2.36, 7.0], [-2.36, 7.0], [2.36, 7.0], [-2.36, 7.0],",
}
for name,c in cands.items():
    open(P,'w').write(src.replace(line,c))
    out=subprocess.run('npx vitest run tests/polish-lamps.test.ts 2>&1 | sed "s/\\x1b\\[[0-9;]*m//g" | grep "JUMP\\|RANGES"',shell=True,capture_output=True,text=True).stdout
    j=[(l.split()[1],int(l.split()[2]),float(l.split()[3])) for l in out.split('\n') if l.startswith('JUMP')]
    fr=[x for x in j if 5232<=x[1]<=5372]
    print(name, 'most in frenzy', max([x[2] for x in fr] or [0]), fr, 'most after', max([x[2] for x in j if x[1]>5372] or [0]), flush=True)
open(T,'w').write(keep)
open(P,'w').write(src.replace(line,cands['A 2.42/6.95']))
print('done',flush=True)
