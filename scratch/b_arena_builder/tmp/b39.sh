cd /home/user/workspace/wjae
sed -i '175a\      lava.object.visible = false; lava.standing.visible = false // TESTLINE' src/arena/index.ts
for F in 8756 8794; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b39.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s39-$F-off.png 2>> /tmp/b39.log
done
sed -i '/TESTLINE/d' src/arena/index.ts
echo ALLDONE >> /tmp/b39.log
