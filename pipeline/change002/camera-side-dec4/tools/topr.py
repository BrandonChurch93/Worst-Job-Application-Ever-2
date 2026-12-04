import sys
p='src/boss/film/shots.ts'; s=open(p).read()
k="export const ROWS: readonly Row[] = [\n"
assert s.count(k)==1
s=s.replace(k, k+"".join('  '+r+',\n' for r in sys.argv[1:]))
open(p,'w').write(s)
