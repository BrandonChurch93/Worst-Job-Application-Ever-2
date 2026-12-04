cd /home/user/workspace/wjae
AT=$(python3 -c "print(','.join('%.4f'%((f-4758)/60+0.0001) for f in (6900,6904,6908,6912,6916,6924)))")
rm -rf /tmp/$1; mkdir -p /tmp/$1
node pipeline/change002/pinball-frames.mjs --at $AT --format preview --tier draft --name sv --tiles /tmp/$1 2>&1 | tail -1
python3 /tmp/mk.py /tmp/$1 /tmp/$1-sheet.png 3 500 "$2"
