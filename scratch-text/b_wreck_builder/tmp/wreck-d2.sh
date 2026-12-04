# the wreck helper: type check of patch 2's final wording on the clean join copy (files swapped in by name, put back after), then 10250, 10310, 10370 with the heat (g11) and without it (o2)
cd /home/user/workspace/wja-scratch/c8/wreck/clean-cb4; W=src/arena/wounds
mv $W/cuts.ts $W/cuts.ts.zzkeep; mv $W/stands.ts $W/stands.ts.zzkeep; cp ../b2/b/$W/cuts.ts $W/cuts.ts; cp ../b2/b/$W/stands.ts $W/stands.ts
(timeout 280 node_modules/.bin/tsc --noEmit -p . > /tmp/wreck-tsc-cb4b.txt 2>&1; echo "EXIT $?" >> /tmp/wreck-tsc-cb4b.txt)
rm $W/cuts.ts $W/stands.ts; mv $W/cuts.ts.zzkeep $W/cuts.ts; mv $W/stands.ts.zzkeep $W/stands.ts
echo "TSC patch 2: $(tail -1 /tmp/wreck-tsc-cb4b.txt) lines $(wc -l < /tmp/wreck-tsc-cb4b.txt); back: $(md5sum $W/cuts.ts | cut -c1-32)"
bash /tmp/wreck-xh.sh g11 10250,10310,10370
echo "ALL DONE $(TZ=America/Boise date +'%I:%M %p MT')"
