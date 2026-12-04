p='src/boss/film/shots.ts'; s=open(p).read()
a="const t = seenAt(frame, at)"; b="const seen = seenAt(frame, at)"
assert s.count(a)==1 and s.count(b)==1
s=s.replace(a,"const t = at").replace(b,"const seen = at")
open(p,'w').write(s); print('way b out')
