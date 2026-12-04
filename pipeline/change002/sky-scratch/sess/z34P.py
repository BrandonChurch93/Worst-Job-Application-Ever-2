import sys
p=sys.argv[1]+'/src/core/renderer.ts'; s=open(p).read()
a="    this.emitters = list\n"; assert s.count(a)==1
s=s.replace(a,a+"    ;((globalThis as unknown as { __em?: unknown[] }).__em ??= []).push(list.map((e) => [Math.round(e.x), Math.round(e.y), Math.round(e.z), e.power, e.reach, e.shadow, ...e.colour]))\n"); open(p,'w').write(s)
