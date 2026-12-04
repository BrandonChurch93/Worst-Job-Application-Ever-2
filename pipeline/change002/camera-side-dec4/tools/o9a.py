import re,sys
p='src/shell/view.ts'; s=open(p).read()
k='  constructor() {\n'
assert s.count(k)>=1
i=s.index(k, s.index('export class PageView'))
s=s[:i+len(k)]+"    ;((globalThis as { __scenes?: unknown[] }).__scenes ??= []).push(this.scene)\n"+s[i+len(k):]
open(p,'w').write(s)
