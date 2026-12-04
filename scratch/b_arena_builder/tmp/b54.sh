cd /home/user/workspace/wjae
for F in 9130 9200 8762 8780 9700 9880; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b54.log 2>&1
  mv out/work/seq/frame-0*$F-hd-draft.png /tmp/s54-$F.png 2>> /tmp/b54.log
done
echo ALLDONE >> /tmp/b54.log
