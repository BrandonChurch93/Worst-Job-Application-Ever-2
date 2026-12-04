cd /tmp/cc_j97
node pipeline/change002/zz-old-captions.mjs --size 960x540 --tier draft --assets web --no-holes --name before > /tmp/sess/t97-j-before.log 2>&1; echo "old tool EXIT $?"; rg "^captions" /tmp/sess/t97-j-before.log | cut -c1-200
cd /tmp/sess && R=/tmp/cc_j97/ node ordE.mjs zj 120 1450 3300 7000 7866 8105 8106 8170 12140 12300 13500 2>&1 | tail -4 | cut -c1-200
