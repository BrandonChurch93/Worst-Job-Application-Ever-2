cd /home/user/workspace/wjae
r() { npm run -s seq -- --first 9130 --last 9130 --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-80 | sed "s/^/$1 /" >> /tmp/probe.log; cp out/work/seq/frame-009130-hd-draft.png /tmp/9130-$1.png; }
git checkout -q 3e10debd -- src/boss/film/shots.ts src/boss/film/screen.ts src/boss/finish/quake.ts src/pages/step4/real/index.ts
git stash push -q src/arena/lava/index.ts src/arena/lava/fire.ts
r old
sed -i 's|      ash.visible = s.spill > 0.02|      ash.visible = false // TESTLINE|' src/arena/lava/fire.ts
r old-noash
git checkout -q -- src/arena/lava/fire.ts
sed -i 's|^  standing.add(smoke)$|  standing.add(smoke); smoke.visible = false // TESTLINE|' src/arena/lava/index.ts
r old-nojetsmoke
git checkout -q -- src/arena/lava/index.ts
git stash pop -q
r new
echo ALLDONE >> /tmp/probe.log
