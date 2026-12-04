cd /home/user/workspace/wjae
r() { npm run -s seq -- --first $1 --last $1 --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-80 | sed "s/^/$1 $2 /" >> /tmp/probe2.log; cp out/work/seq/frame-00$1-hd-draft.png /tmp/$1-$2.png; }
r 9063 cam
sed -i '153a\      beyond.object.visible = false // TESTLINE' src/arena/index.ts
r 9063 nosky
sed -i '/TESTLINE/d' src/arena/index.ts
sed -i '/worn.emissiveIntensity = 1 + BAR_FILL_GLOW/a\      root.visible = false // TESTLINE' src/arena/index.ts
r 9063 noarena
sed -i '/TESTLINE/d' src/arena/index.ts
r 9400 cam
r 8252 cam
echo ALLDONE >> /tmp/probe2.log
