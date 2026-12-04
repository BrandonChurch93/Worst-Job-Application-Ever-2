cd /home/user/workspace/wjae
: > /tmp/an6.log
for f in 8756 8782 8800 9700 9900 9860; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/an6.log 2>&1
  cp out/work/seq/frame-00$f-hd-draft.png /tmp/en-with-$f.png
done
echo ALLDONE >> /tmp/an6.log
