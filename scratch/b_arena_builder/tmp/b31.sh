cd /home/user/workspace/wjae
for F in 9700 10069 9570; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b31.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s31-$F.png 2>> /tmp/b31.log
done
echo ALLDONE >> /tmp/b31.log
