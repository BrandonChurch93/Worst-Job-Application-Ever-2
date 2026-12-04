cd /tmp/c8s-chk
git status --short > /tmp/clean1.log 2>&1
git log --oneline -1 >> /tmp/clean1.log
npm run -s seq -- --first 9560 --last 9560 --tier draft --format hd --force >> /tmp/clean1-draw.log 2>&1; echo "DRAW 9560 EXIT $?" >> /tmp/clean1.log
mv out/work/seq/frame-0*9560-hd-draft.png /tmp/clean-f513d5f6-9560.png
git checkout -q --detach 26b5c471 && git log --oneline -1 >> /tmp/clean1.log
npm run -s seq -- --first 9135 --last 9135 --tier draft --format hd --force >> /tmp/clean1-draw.log 2>&1; echo "DRAW 9135 EXIT $?" >> /tmp/clean1.log
mv out/work/seq/frame-0*9135-hd-draft.png /tmp/clean-26b5c471-9135.png
git checkout -q --detach f513d5f6
git status --short >> /tmp/clean1.log
touch /tmp/clean1.done
