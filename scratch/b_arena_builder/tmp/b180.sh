cd /tmp/c8s-ring
for f in src/arena/lava/fire.ts src/arena/lava/index.ts src/arena/lava/under.ts src/arena/ground.ts; do cp /home/user/workspace/wjae/$f $f; done
git checkout -q src/cursor/model/material.ts
python3 - <<'PY'
p='/tmp/c8s-ring/src/cursor/model/material.ts'; s=open(p).read()
a="  m.customProgramCacheKey = () => 'wja-studio-cursor-body'\n  return m\n"
assert s.count(a)==1
s=s.replace(a,"  m.customProgramCacheKey = () => 'wja-studio-cursor-body'\n  return bounced(m)\n")
i=s.index('\nimport ')
s=s[:i]+"\nimport { bounced } from '../../arena/lava/under'"+s[i:]
open(p,'w').write(s)
PY
: > /tmp/b180.log
for F in 8500 8400 8300 9050 9300; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b180.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s180-$F.png 2>> /tmp/b180.log
done
echo ALLDONE >> /tmp/b180.log
