cd /home/user/workspace/wjae
F=10106
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b36.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s36-$F.png 2>> /tmp/b36.log
sed -i '175a\      lava.object.visible = false; lava.standing.visible = false // TESTLINE' src/arena/index.ts
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b36.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s36-$F-off.png 2>> /tmp/b36.log
sed -i '/TESTLINE/d' src/arena/index.ts
echo ALLDONE >> /tmp/b36.log
