cd /home/user/workspace/wjae
for F in 8756 8794 9860; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b38.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s38-$F.png 2>> /tmp/b38.log
done
echo ALLDONE >> /tmp/b38.log
