cd /home/user/workspace/wjae
for F in 8776; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b33.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s34-$F.png 2>> /tmp/b33.log
done
echo ALLDONE >> /tmp/b33.log
