cd /home/user/workspace/wjae
r() { npm run -s seq -- --first $1 --last $1 --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-80 | sed "s/^/$1 $2 /" >> /tmp/probe3.log; cp out/work/seq/frame-00$1-hd-draft.png /tmp/s-$1-$2.png; }
for f in 9120 9160 9230 9340 9400; do r $f on; done
sed -i 's|^  standing.add(smoke)$|  standing.add(smoke); smoke.visible = false // TESTLINE|' src/arena/lava/index.ts
sed -i 's|      ash.visible = s.spill > 0.02|      ash.visible = false // TESTLINE|' src/arena/lava/fire.ts
for f in 9120 9160 9230 9340 9400; do r $f off; done
sed -i 's|^  standing.add(smoke); smoke.visible = false // TESTLINE$|  standing.add(smoke)|' src/arena/lava/index.ts
sed -i 's|      ash.visible = false // TESTLINE|      ash.visible = s.spill > 0.02|' src/arena/lava/fire.ts
echo ALLDONE >> /tmp/probe3.log
