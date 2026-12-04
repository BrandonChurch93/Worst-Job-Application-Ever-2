cd /home/user/workspace/wjae
node pipeline/change002/pinball-frames.mjs --at 30.6501 --format hd --tier final --name ab --tiles /tmp/d-f > /tmp/r1.log 2>&1; echo "6597 EXIT $?"
node pipeline/change002/pinball-frames.mjs --at 32.4001,15.5001,15.8168,35.8001 --format hd --tier final --name ab --tiles /tmp/d-f > /tmp/r2.log 2>&1; echo "FOUR EXIT $?"
