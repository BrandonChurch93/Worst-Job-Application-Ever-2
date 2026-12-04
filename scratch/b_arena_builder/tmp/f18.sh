cd /home/user/workspace/wjae
for f in 8782 8790 8822 8868 9700 8800; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f18.log 2>&1; mv out/work/seq/frame-0*$f-hd-draft.png /tmp/s18-$f.png; done
echo ALLDONE >> /tmp/f18.log
