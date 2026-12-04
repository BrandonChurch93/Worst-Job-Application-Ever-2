p='src/boss/film/shots.ts'; s=open(p).read()
a="row('crown', 9284, 9306,"; b="row('landed', 9306, CUE.BEAMS3,"
assert s.count(a)==1 and s.count(b)==1
s=s.replace(a,"row('crown', 9284, 9307,").replace(b,"row('landed', 9307, CUE.BEAMS3,")
open(p,'w').write(s)
