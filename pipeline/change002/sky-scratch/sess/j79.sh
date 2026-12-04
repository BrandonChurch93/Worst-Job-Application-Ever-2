cd /tmp/cc_s95
date -u +%H:%M:%S
npx tsc --noEmit -p . > /tmp/sess/s96-tsc.log 2>&1; echo "tsc EXIT $?"; head -5 /tmp/sess/s96-tsc.log | cut -c1-300
cp cut/CUTLIST.json /tmp/sess/s95-cut-before.json
node tools/cut.mjs > /tmp/sess/s96-cut.log 2>&1; echo "cut EXIT $?"; tail -1 /tmp/sess/s96-cut.log | cut -c1-200
md5sum /tmp/sess/s95-cut-before.json cut/CUTLIST.json | cut -c1-32
node pipeline/change002/shell-film-captions.mjs --size 960x540 --no-holes --name s96 > /tmp/sess/s96-tool.log 2>&1; echo "tool 960 no-holes EXIT $?"
rg -n "unfold|captions:|STUDENT|But then|turn back|NOT SHOWN" /tmp/sess/s96-tool.log | cut -c1-260
date -u +%H:%M:%S
