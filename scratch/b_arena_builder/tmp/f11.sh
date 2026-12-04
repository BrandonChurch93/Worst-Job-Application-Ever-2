cd /home/user/workspace/wjae
for f in 8790 8822 9130 9700; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f11.log 2>&1; cp out/work/seq/frame-00$f-hd-draft.png /tmp/s14-$f.png; done
echo ALLDONE >> /tmp/f11.log
