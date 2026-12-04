cd /home/user/workspace/wjae
for F in 8756 8766 8794; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b37.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s37-$F.png 2>> /tmp/b37.log
done
echo ALLDONE >> /tmp/b37.log
