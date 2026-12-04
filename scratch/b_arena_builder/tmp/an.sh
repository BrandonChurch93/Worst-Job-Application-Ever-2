cd /home/user/workspace/wjae
: > /tmp/an.log
for f in 8760 8800 8850 8868 9860 9980; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/an.log 2>&1
  cp out/work/seq/frame-00$f-hd-draft.png /tmp/an-with-$f.png
done
echo ALLDONE >> /tmp/an.log
