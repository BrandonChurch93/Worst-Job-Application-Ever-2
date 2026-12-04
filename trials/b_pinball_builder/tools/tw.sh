cd /home/user/workspace/wjae
AT=$(python3 -c "print(','.join('%.4f'%((f-4758)/60+0.0001) for f in (5293,5340,5390,5430,5480,5531)))")
rm -rf /tmp/$1; mkdir -p /tmp/$1
node pipeline/change002/pinball-frames.mjs --at $AT --format preview --tier draft --name tw --tiles /tmp/$1 2>&1 | tail -1
python3 /tmp/mk.py /tmp/$1 /tmp/$1-sheet.png 3 500 "$2"
