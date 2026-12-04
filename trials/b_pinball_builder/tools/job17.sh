cd /home/user/workspace/wjae
node pipeline/change002/pinball-frames.mjs --at 38.1168,38.3668 --format hd --tier draft --name ab --tiles /tmp/b-d > /tmp/r1.log 2>&1; echo "ASIS DRAFT EXIT $?"
node pipeline/change002/pinball-frames.mjs --at 15.0334 --format hd --tier final --name ab --tiles /tmp/a-f > /tmp/r2.log 2>&1; echo "ASIS FINAL EXIT $?"
