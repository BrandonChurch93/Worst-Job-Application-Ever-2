#!/bin/bash
# fight-lay.sh PLAN-A.json : A join the drawn spans (scene 0 to 5826, 972 pictures, silent) -> B words by the scene's own tool -> C1 BASE, C2 WITH-DIRECTORS-PICKS.
# PLAN-A.json is a rough.py plan whose "out" is $D/fight-pictures-0-5826.mp4 (crf 14). Tree for the words: /tmp/thu/rough/cap/tree at the joined head.
D=${D:-/tmp/thu/rough/fight}; S=/home/user/.perplexity/attachments/6e03674bc52b432c9882a5eac7f078ec; J=/tmp/thu/p55/out/preview55-silent-words-crf28.mp4
mkdir -p $D; cd /tmp/thu/rough
python3 rough.py $1 > $D/A.log 2>&1; tail -2 $D/A.log
P=$D/fight-pictures-0-5826.mp4; Wd=$D/fight-pictures-0-5826-words.mp4; s=$(date +%s)
(cd cap/tree && node tools/scene-captions.mjs --scene fight --onto $P --from 0 --step 6 --out $Wd) > $D/B.log 2>&1; rc=$?
echo "EXIT scene-captions $rc $(date -u) took $(( $(date +%s)-s )) s"; tail -3 $D/B.log | cut -c1-200
if [ $rc -eq 0 ]; then V=$Wd; X=""; else V=$P; X="-WITHOUT-WORDS"; fi
python3 - <<P2
import json
json.dump({"out":"$D/fight-rough-BASE-from-the-page-break-no-added-bar$X.mp4","sound":{"wav":"$S/FIGHT-PASS-1_BASE_from-5.1_no-bar-45_TRACK-AND-OUR-SOUNDS_48k_UNHEARD.wav","start":0.0},"segments":[{"piece":"$V","n0":0,"count":972,"drop":[4572,4680]}]},open('$D/C1.json','w'))
json.dump({"out":"$D/fight-rough-WITH-DIRECTORS-PICKS-bars-1-4-and-bar-45$X.mp4","sound":{"wav":"$S/FIGHT-PASS-1_WITH-DIRECTORS-PICKS_bars-1-to-55_TRACK-AND-OUR-SOUNDS_48k_UNHEARD.wav","start":7.875-456/60},"segments":[{"held":"$J","from":6548,"to":6998,"step":6},{"piece":"$V","n0":0,"count":972}]},open('$D/C2.json','w'))
P2
python3 rough.py $D/C1.json 2>&1 | tee $D/C1.log | tail -3; python3 rough.py $D/C2.json 2>&1 | tee $D/C2.log | tail -4
