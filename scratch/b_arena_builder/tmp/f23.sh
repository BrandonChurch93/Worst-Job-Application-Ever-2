cd /home/user/workspace/wjae
for f in 8776 8780 8822 9130 9860; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f23.log 2>&1; mv out/work/seq/frame-0*$f-hd-draft.png /tmp/s23-$f.png; done
echo ALLDONE >> /tmp/f23.log
