import sys
way=sys.argv[1]
p='src/pages/step4/index.ts'; s=open(p).read()
k="      s.close = Math.min(s.close, Math.max(0, (hold - s.pressed) / Math.min(CLOSE.back, hold)))\n"
assert s.count(k)==1
if way=='a': n="      s.close = filmFrameNow() === null ? Math.min(s.close, Math.max(0, (hold - s.pressed) / Math.min(CLOSE.back, hold))) : Math.min(s.close, 1 - 0.105 * Math.max(0, (s.pressed - 14 / 60) / (hold - 14 / 60)))\n"
else: n="      if (filmFrameNow() === null) s.close = Math.min(s.close, Math.max(0, (hold - s.pressed) / Math.min(CLOSE.back, hold)))\n"
open(p,'w').write(s.replace(k,n))
