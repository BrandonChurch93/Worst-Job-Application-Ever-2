cd /home/user/workspace/wja
bash /tmp/k1/scrm.sh 9195,9205,9220,9240 /tmp/k1/sd11 | sed 's/CHAIN DONE/A DONE/'
cp /tmp/k1/shots.option.ts src/boss/film/shots.ts
bash /tmp/k1/scrm.sh 8230,8245,8260 /tmp/k1/sd11o | sed 's/CHAIN DONE/B DONE/'
cp /tmp/k1/shots.main.ts src/boss/film/shots.ts
echo "RESTORED $(cmp -s /tmp/k1/shots.main.ts src/boss/film/shots.ts; echo $?)"
echo ALL DONE
