cd /home/user/workspace/wja
bash /tmp/k1/scrm.sh 9150,9160,9354 /tmp/k1/sd21 | sed 's/CHAIN DONE/A DONE/'
cp /tmp/k1/shots.opt.ts src/boss/film/shots.ts
bash /tmp/k1/scrm.sh 8242,8250,8258,8771,8785,8799 /tmp/k1/sd21o | sed 's/CHAIN DONE/B DONE/'
cp /tmp/k1/shots.main.ts src/boss/film/shots.ts
echo "RESTORED $(cmp -s /tmp/k1/shots.main.ts src/boss/film/shots.ts; echo $?)"
echo ALL DONE
