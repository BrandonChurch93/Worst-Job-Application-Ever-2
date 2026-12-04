import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; s=open(p).read()
a="export function makeBeyond(seed: number): Beyond {\n"; assert s.count(a)==1
s=s.replace(a,a+"  { const g = globalThis as { __made?: number }; g.__made = (g.__made ?? 0) + 1 }\n")
b="    dispose(): void {\n      for (const m of [skyMat,"; assert s.count(b)==1
s=s.replace(b,"    dispose(): void {\n      { const g = globalThis as { __gone?: number }; g.__gone = (g.__gone ?? 0) + 1 }\n      for (const m of [skyMat,")
open(p,'w').write(s)
