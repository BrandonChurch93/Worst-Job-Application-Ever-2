cd /home/user/workspace/wjae
for f in 8784 9130; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f1.log 2>&1; cp out/work/seq/frame-00$f-hd-draft.png /tmp/fl1-$f.png; done
echo ALLDONE >> /tmp/f1.log
