cd /home/user/workspace/wjae
s() { python3 -c "print(','.join('%.4f'%((f-4758)/60+0.0001) for f in ($1)))"; }
rm -rf /tmp/a-d /tmp/a-f /tmp/b-d /tmp/b-f
node pipeline/change002/pinball-frames.mjs --at $(s "5654,5655,5656,5657,5658,5659,5660,5661,5662,6662") --format hd --tier draft --name ab --tiles /tmp/a-d 2>&1 | tail -1
node pipeline/change002/pinball-frames.mjs --at $(s "7040,7043,7046,7049,7052,7055,7058,7061,7064") --format hd --tier draft --name ab --tiles /tmp/b-d 2>&1 | tail -1
echo DRAFTS DONE
bash /tmp/job13.sh
echo CHAIN DONE
node pipeline/change002/pinball-frames.mjs --at $(s "5657,5658,5659") --format hd --tier final --name ab --tiles /tmp/a-f 2>&1 | tail -1
node pipeline/change002/pinball-frames.mjs --at $(s "7046,7052,7058") --format hd --tier final --name ab --tiles /tmp/b-f 2>&1 | tail -1
