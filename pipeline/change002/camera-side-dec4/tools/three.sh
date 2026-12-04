cd /home/user/workspace/wja
bash /tmp/k1/scrm.sh 8050,8060,8072,8178,8184,8190,8196,8226,8230,8234,8238,8242,8246,8250,8254,8258,8820,8840,8850,8860,8867,9112,9130,9146,9195,9205,9230 /tmp/k1/sd12 | sed 's/CHAIN DONE/A DONE/'
cp /tmp/k1/shots.optB.ts src/boss/film/shots.ts
bash /tmp/k1/scrm.sh 8233,8236 /tmp/k1/sd12b | sed 's/CHAIN DONE/B DONE/'
cp /tmp/k1/shots.optA.ts src/boss/film/shots.ts
bash /tmp/k1/scrm.sh 8230,8234 /tmp/k1/sd12a | sed 's/CHAIN DONE/C DONE/'
cp /tmp/k1/shots.main.ts src/boss/film/shots.ts
echo "RESTORED $(cmp -s /tmp/k1/shots.main.ts src/boss/film/shots.ts; echo $?)"
echo ALL DONE
