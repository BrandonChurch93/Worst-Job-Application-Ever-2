cd /tmp/cc_j97
for R in 0-3179 3180-6320 12962-13923 6321-12961; do
  date -u +%H:%M:%S
  node pipeline/change002/shell-film-captions.mjs --size 960x540 --tier draft --assets web --holes $R > /tmp/sess/t107-$R.log 2>&1; echo "under pass $R EXIT $?"
  cp pipeline/change002/shell-film-captions-960x540.json /tmp/sess/h96/under-$R.json
  rg "^captions: (holes|spared)" /tmp/sess/t107-$R.log | cut -c1-330
done
date -u +%H:%M:%S
