cd /home/user/workspace/wjae
for F in 8756 8766 8784 8794; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b35.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s35-$F.png 2>> /tmp/b35.log
done
echo ALLDONE >> /tmp/b35.log
