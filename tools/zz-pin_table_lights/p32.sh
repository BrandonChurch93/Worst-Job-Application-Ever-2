cd /home/user/workspace/wjae
git status --short
cp /tmp/kit-m32.ts src/scenes/pinball/kit/table-lights.ts; md5sum src/scenes/pinball/kit/table-lights.ts src/scenes/pinball/switches.ts
free -m | sed -n 2p | awk '{print "free",$4}'
rm -rf /tmp/OF-m32; node /tmp/oldframe.mjs 4000,5334 /tmp/OF-m32 > /tmp/OF-m32.log 2>&1
git checkout HEAD -- src/scenes/pinball; git status --short
wc -c /tmp/OF-m32/*.png; sha256sum /tmp/OF-m32/*.png; TZ=America/Denver date +%T
bash /tmp/dr3.sh m32 head H-m32 3546,4128,4210
md5sum /tmp/H-m32/*.png; TZ=America/Denver date +%T; echo ALLDONE
