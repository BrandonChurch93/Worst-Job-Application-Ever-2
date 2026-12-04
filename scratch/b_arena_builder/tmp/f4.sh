cd /home/user/workspace/wjae
for f in 8784 8822; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f4.log 2>&1; cp out/work/seq/frame-00$f-hd-draft.png /tmp/fl4-$f.png; done
echo ALLDONE >> /tmp/f4.log
