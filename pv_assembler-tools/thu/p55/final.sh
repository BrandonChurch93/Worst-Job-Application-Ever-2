#!/bin/bash
# final.sh : the join for Preview 55 (ORDER 643). Needs /tmp/thu/p55/pieces/3180 (email's pinball files). Log: /tmp/thu/p55/final.log
cd /tmp/thu/p55; J=/dev/shm/p55/join; V=$J/preview55-silent-words-crf28.mp4
echo "FINAL START $(date -u +%H:%M:%SZ) free disk $(df -BM --output=avail /tmp | tail -1 | tr -d ' ') shm $(df -BM --output=avail /dev/shm | tail -1 | tr -d ' ')"
python3 prejoin.py > prejoin.txt 2>&1; X=$?; cat prejoin.txt; echo "PREJOIN EXIT $X"; [ $X -eq 0 ] || exit 1
rm -rf $J; S=$(date +%s)
python3 p55join.py plan-join.json > join.log 2>&1; X=$?; cat join.log | cut -c1-400; echo "JOIN EXIT $X wall $(($(date +%s)-S)) s"; [ $X -eq 0 ] || exit 1
python3 gatec.py $V $J/splice.json $J/gc > gatec.txt 2>&1; X=$?; echo "GATE C EXIT $X"; [ $X -eq 0 ] || { tail -10 gatec.txt; exit 1; }
ffmpeg -nostdin -v error -i $V -f null - > decode.txt 2>&1; echo "DECODE EXIT $? | lines of error output $(wc -l < decode.txt)"
echo "PICTURES $(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 $V) | STREAMS $(ffprobe -v error -show_entries stream=codec_type -of csv=p=0 $V | tr '\n' ' ') | BYTES $(stat -c %s $V) | MD5 $(md5sum $V | cut -c1-32)"
echo "OLD VIDEO KEPT: $(md5sum /dev/shm/thu4/thursday4-silent-words-crf28.mp4)"
python3 seam643.py $V $J/SEAM-P55 ; echo "SEAM643 EXIT $?"
python3 seam638.py $V $J/SEAM-P55-order638.png; echo "SEAM638 EXIT $?"
echo "FINAL DONE $(date -u +%H:%M:%SZ) total wall $(($(date +%s)-S)) s"
