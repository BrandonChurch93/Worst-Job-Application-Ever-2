cd /home/user/workspace/wjae
for f in 8790 8822 8868 9700 10100 10370; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f17.log 2>&1; mv out/work/seq/frame-0*$f-hd-draft.png /tmp/s17-$f.png; done
echo ALLDONE >> /tmp/f17.log
