cd /home/user/workspace/wjae
for F in 8950 9239; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b28.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s26-$F-off.png 2>> /tmp/b28.log
done
echo ALLDONE >> /tmp/b28.log
