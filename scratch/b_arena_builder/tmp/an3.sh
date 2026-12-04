cd /home/user/workspace/wjae
: > /tmp/an3.log
for f in 8760 8800 8850 8868 9860 9980; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/an3.log 2>&1
  cp out/work/seq/frame-00$f-hd-draft.png /tmp/bn-with-$f.png
done
python3 /tmp/tl.py >> /tmp/an3.log 2>&1
for f in 8760 8800 8850 8868 9860 9980; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/an3.log 2>&1
  cp out/work/seq/frame-00$f-hd-draft.png /tmp/bn-off-$f.png
done
sed -i '/TESTLINE/d' src/arena/lava/index.ts src/arena/lava/slabs.ts
echo ALLDONE >> /tmp/an3.log
