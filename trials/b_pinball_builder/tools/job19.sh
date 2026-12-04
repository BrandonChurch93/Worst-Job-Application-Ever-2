cd /home/user/workspace/wjae
until grep -aq "^exit" /tmp/job.log; do sleep 5; done
node pipeline/change002/pinball-frames.mjs --at 38.1168,38.3668 --format hd --tier final --name ab --tiles /tmp/b-f2 > /tmp/r4.log 2>&1; echo "TUBE FINAL EXIT $?"
