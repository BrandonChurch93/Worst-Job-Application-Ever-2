# ten: the Lead's ask (2). Ten frames over the walk, the landing and the press: the tip a4eee659 (scratch copy, film order on, blow-sparks hidden, played = file + 2525), then five of cb4be3a6 that I have not drawn yet.
bash /tmp/wreck-zz.sh /home/user/workspace/wja-scratch/c8/wreck/s47/rim/ten /tmp/wreck-list2.json
a=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); echo "free before cb4: $a MB"; if [ "$a" -lt 850 ]; then echo "under 850: not drawn"; echo "EXIT 3"; exit 3; fi
cd /home/user/workspace/wja-scratch/c8/wreck/clean-cb4 && WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out /home/user/workspace/wja-scratch/c8/wreck/s47/rim/cb4 --frames 10075,10140,10180,10345,10376 --format preview --tier draft
echo "CB4 RENDER EXIT $?"; TZ=America/Boise date +"ended %I:%M %p MT"; echo "TEN DONE"
