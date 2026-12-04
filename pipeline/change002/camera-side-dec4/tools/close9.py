import sys
p='src/arena/wounds/arrow.ts'; s=open(p).read()
a="close: 80, closeRows: ['hit3', 'change', 'landed', 'volley', 'blasts', 'rapid', 'both']"; assert s.count(a)==1
open(p,'w').write(s.replace(a,f"close: {sys.argv[1]}, closeRows: ['hit2', 'lies', 'lies-near', 'beaten', 'hit3', 'change', 'landed', 'volley', 'blasts', 'rapid', 'both']"))
