cd /home/user/workspace/wjae
for F in 10106 8950 9194 9239; do
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b25.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s25-$F.png 2>> /tmp/b25.log
done
echo ALLDONE >> /tmp/b25.log
