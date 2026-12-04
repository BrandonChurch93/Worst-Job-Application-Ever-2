cd /home/user/workspace/wjae
node pipeline/change002/pinball-frames.mjs --at 38.0834,38.1334,38.1834,38.2334,38.2834,38.3334,38.3834,38.4334 --format hd --tier draft --name ab --tiles /tmp/b-v1 > /tmp/r1.log 2>&1; echo "V1 EXIT $?"
node pipeline/change002/pinball-frames.mjs --at 14.9334,14.9501,14.9668,14.9834,15.0001,15.0168,15.0334,15.0501,15.0668 --format hd --tier draft --name ab --tiles /tmp/a-d2 > /tmp/r2.log 2>&1; echo "A2 EXIT $?"
node pipeline/change002/pinball-frames.mjs --at 15.0001 --format hd --tier final --name ab --tiles /tmp/a-f2 > /tmp/r3.log 2>&1; echo "AF2 EXIT $?"
