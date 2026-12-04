cd /home/user/workspace/wjae
A=$(python3 -c "print(','.join('%.4f'%((f-4758)/60+0.0001) for f in range(5654,5663)))")
B=$(python3 -c "print(','.join('%.4f'%((f-4758)/60+0.0001) for f in range(7040,7067,3)))")
rm -rf /tmp/a-d /tmp/a-f /tmp/b-d /tmp/b-f
node pipeline/change002/pinball-frames.mjs --at $A --format hd --tier draft --name ab --tiles /tmp/a-d 2>&1 | tail -2
node pipeline/change002/pinball-frames.mjs --at $B --format hd --tier draft --name ab --tiles /tmp/b-d 2>&1 | tail -2
node pipeline/change002/pinball-frames.mjs --at $A --format hd --tier final --name ab --tiles /tmp/a-f 2>&1 | tail -2
node pipeline/change002/pinball-frames.mjs --at $B --format hd --tier final --name ab --tiles /tmp/b-f 2>&1 | tail -2
