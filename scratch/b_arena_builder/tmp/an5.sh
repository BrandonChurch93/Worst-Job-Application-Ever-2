cd /home/user/workspace/wjae
: > /tmp/an5.log
for f in 9860 9900 9980; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/an5.log 2>&1
  cp out/work/seq/frame-00$f-hd-draft.png /tmp/dn-with-$f.png
done
echo ALLDONE >> /tmp/an5.log
