cd /home/user/workspace/wjae
for F in 8780 9460; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b58.log 2>&1
  mv out/work/seq/frame-0*$F-hd-draft.png /tmp/s58-$F.png 2>> /tmp/b58.log
done
echo ALLDONE >> /tmp/b58.log
