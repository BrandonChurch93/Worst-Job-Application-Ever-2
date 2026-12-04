cd /home/user/workspace/wjae
for f in 8774 8776 8778 8780 8782 8784 8786 8788 8790; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f22.log 2>&1; mv out/work/seq/frame-0*$f-hd-draft.png /tmp/s22-$f.png; done
echo ALLDONE >> /tmp/f22.log
