import re
p='src/boss/film/shots.ts'; s=open(p).read()
m=re.findall(r"^  A3: \[.*\],$",s,flags=re.M); assert len(m)==1
s=s.replace(m[0],"  A3: [lens('mid', -90, 4, 420, 46, { at: [790, 590], lift: 175 })],\n  A9: [lens('mid', -135, 10, 235, 46, { span: 0.5, lift: 55 })],")
a="const FIGHT_CUTS: Score['CUES'] = [{ at: '70.3a', shot: 'H4' }]"; assert s.count(a)==1
s=s.replace(a,"const FIGHT_CUTS: Score['CUES'] = [{ at: '43.3+', shot: 'A9' }, { at: '70.3a', shot: 'H4' }]")
open(p,'w').write(s)
