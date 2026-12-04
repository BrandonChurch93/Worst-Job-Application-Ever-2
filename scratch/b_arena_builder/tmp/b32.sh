cd /home/user/workspace/wjae
for F in 8776 8780 10250; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b32.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s32-$F.png 2>> /tmp/b32.log
done
sed -i '175a\      lava.object.visible = false; lava.standing.visible = false // TESTLINE' src/arena/index.ts
for F in 9700 10250; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b32.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s32-$F-off.png 2>> /tmp/b32.log
done
sed -i '/TESTLINE/d' src/arena/index.ts
echo ALLDONE >> /tmp/b32.log
