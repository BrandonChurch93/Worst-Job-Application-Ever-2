cd /home/user/workspace/wjae
: > /tmp/b76.log
for F in 9700 9880; do
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b76.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s76-$F.png
done
echo ALLDONE >> /tmp/b76.log
