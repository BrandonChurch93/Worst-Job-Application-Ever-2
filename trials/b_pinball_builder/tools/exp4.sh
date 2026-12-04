# usage: exp.sh NAME ; renders 6172 and 6174 on the current tree into /tmp/x-NAME and prints the over-235 shares
cd /home/user/workspace/wjae
rm -rf /tmp/x-$1 /tmp/job.log
node pipeline/change002/pinball-frames.mjs --at 23.5334,23.5668,23.6001,23.6334 --format preview --name x --tiles /tmp/x-$1 > /tmp/job.log 2>&1; echo "render exit $?"
python3 /tmp/over.py /tmp/x-$1; python3 /tmp/ring.py /tmp/x-$1 6172:650:400 6174:573:389
