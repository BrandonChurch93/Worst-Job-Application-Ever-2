cd /home/user/workspace/wjae
node pipeline/change002/pinball-frames.mjs --at 38.1168,38.3668 --format hd --tier draft --name ab --tiles /tmp/b-v2 > /tmp/r1.log 2>&1; echo "V2 DRAFT EXIT $?"
node pipeline/change002/pinball-frames.mjs --at 14.9834,15.0001,15.0168,15.0334 --format hd --tier final --name ab --tiles /tmp/a-f3 > /tmp/r2.log 2>&1; echo "SPREAD FINAL EXIT $?"
node pipeline/change002/pinball-frames.mjs --at 31.7168,31.7334,31.7501 --format hd --tier final --name ab --tiles /tmp/c-f > /tmp/r3.log 2>&1; echo "FACE FINAL EXIT $?"
