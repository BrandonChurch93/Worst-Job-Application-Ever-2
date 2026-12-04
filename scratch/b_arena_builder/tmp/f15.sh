cd /home/user/workspace/wjae
for f in 8760 8790 8800 8822 8850 8868 9700; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f15.log 2>&1; mv out/work/seq/frame-0*$f-hd-draft.png /tmp/s16-$f.png; done
echo ALLDONE >> /tmp/f15.log
