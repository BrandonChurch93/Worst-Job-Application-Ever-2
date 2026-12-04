cd /home/user/workspace/wjae
for F in 9700 9880; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b55.log 2>&1
  mv out/work/seq/frame-0*$F-hd-draft.png /tmp/s55-$F.png 2>> /tmp/b55.log
done
echo ALLDONE >> /tmp/b55.log
