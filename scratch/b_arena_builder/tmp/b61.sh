cd /home/user/workspace/wjae
: > /tmp/b61.log
for f in 10250 10106; do
npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/b61.log 2>&1
mv out/work/seq/frame-0*$f-hd-draft.png /tmp/s61-$f.png
done
echo ALLDONE >> /tmp/b61.log
