cd /home/user/workspace/wjae
for f in 8790 8822 8782 8868; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f19.log 2>&1; mv out/work/seq/frame-0*$f-hd-draft.png /tmp/s19-$f.png; done
echo ALLDONE >> /tmp/f19.log
