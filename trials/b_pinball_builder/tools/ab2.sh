cd /home/user/workspace/wjae
A=$(python3 -c "print(','.join('%.4f'%((f-4758)/60+0.0001) for f in (5657,5658,5659)))")
B=$(python3 -c "print(','.join('%.4f'%((f-4758)/60+0.0001) for f in (7046,7052,7058)))")
rm -rf /tmp/a-f /tmp/b-f
node pipeline/change002/pinball-frames.mjs --at $A --format hd --tier final --name ab --tiles /tmp/a-f 2>&1 | tail -2
node pipeline/change002/pinball-frames.mjs --at $B --format hd --tier final --name ab --tiles /tmp/b-f 2>&1 | tail -2
