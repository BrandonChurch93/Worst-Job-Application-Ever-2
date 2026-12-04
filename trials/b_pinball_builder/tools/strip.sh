cd /home/user/workspace/wjae
AT=$(python3 -c "
fs=sorted(set(list(range(5293,5532,8))+[5531]+list(range(5293,5301))))
print(','.join('%.4f'%((f-4758)/60+0.0001) for f in fs))")
rm -rf /tmp/$1; mkdir -p /tmp/$1
node pipeline/change002/pinball-frames.mjs --at $AT --format preview --tier draft --name st --tiles /tmp/$1 2>&1 | tail -1
