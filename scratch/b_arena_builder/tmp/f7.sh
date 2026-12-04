cd /home/user/workspace/wjae
for f in 8784 8800 9130; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f7.log 2>&1; cp out/work/seq/frame-00$f-hd-draft.png /tmp/fl7-$f.png; done
echo ALLDONE >> /tmp/f7.log
