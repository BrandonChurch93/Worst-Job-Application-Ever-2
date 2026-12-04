cd /tmp/cc_tool
date -u +%H:%M:%S
node pipeline/change002/shell-film-captions.mjs --size 960x540 --tier draft --assets web --holes 8518-8797 --frames --name unm > /tmp/sess/c-holes-unm.log 2>&1; echo "UNMENDED TOOL 960 holes draft web EXIT $?"; tail -1 /tmp/sess/c-holes-unm.log | cut -c1-300
date -u +%H:%M:%S
git -C /tmp/p18 show 91e79041:pipeline/change002/shell-film-captions.mjs > pipeline/change002/shell-film-captions.mjs
