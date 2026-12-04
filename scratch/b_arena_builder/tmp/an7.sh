cd /home/user/workspace/wjae
: > /tmp/an7.log
npm run -s seq -- --first 10370 --last 10370 --tier draft --format hd --force >> /tmp/an7.log 2>&1
cp out/work/seq/frame-0010370-hd-draft.png /tmp/q-plain-10370.png
echo ALLDONE >> /tmp/an7.log
