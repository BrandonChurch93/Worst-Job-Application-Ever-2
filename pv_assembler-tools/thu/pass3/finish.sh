#!/bin/bash
# finish.sh : pass 3 list check + line 5 move, lay over the silent join, silent mail copy, counts. Scratch only.
J=/tmp/thu/join; P=/tmp/thu/pass3
echo "DISK before the lay $(df -BM --output=avail / | tail -1) $(date -u +%H:%M:%SZ)"
python3 $P/check_list.py > $P/check_list.log 2>&1; echo "LIST CHECK EXIT $? $(date -u +%H:%M:%SZ)"; cat $P/check_list.log
nice -n 19 python3 /tmp/cap/waya.py --lay /tmp/thu/cap3/out/work/captions-thu3/thu3-film.json /tmp/thu/cap3 $J/thursday1-silent.mp4 $J/thursday3-words.mp4 > $P/lay.log 2>&1; echo "WORDS EXIT $? $(date -u +%H:%M:%SZ) pictures $(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 $J/thursday3-words.mp4) bytes $(stat -c %s $J/thursday3-words.mp4)"; tail -2 $P/lay.log
nice -n 19 ffmpeg -nostdin -v error -y -i $J/thursday3-words.mp4 -map 0:v -an -c:v libx264 -crf 28 -preset medium -pix_fmt yuv420p -g 30 -movflags +faststart $J/thursday3-silent-words-crf28.mp4; echo "SILENT WORDS COPY EXIT $? $(date -u +%H:%M:%SZ) $(stat -c %s $J/thursday3-silent-words-crf28.mp4) bytes sha256 $(sha256sum $J/thursday3-silent-words-crf28.mp4 | cut -c1-64)"
ffprobe -v error -count_packets -show_entries format=duration:stream=codec_type,codec_name,width,height,r_frame_rate,nb_read_packets -of csv=p=0 $J/thursday3-silent-words-crf28.mp4
ffmpeg -nostdin -v error -i $J/thursday3-silent-words-crf28.mp4 -f null - ; echo "DECODE EXIT $?"
# which pictures differ between pass 2's words copy and pass 3's (largest level difference in a picture)
ffmpeg -nostdin -v error -i $J/thursday1-words.mp4 -i $J/thursday3-words.mp4 -filter_complex "[0:v][1:v]blend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YMAX:file=$P/ymax.txt" -f null - ; echo "COMPARE EXIT $?"
python3 - <<'PY'
import re
t=open('/tmp/thu/pass3/ymax.txt').read(); v=[float(x) for x in re.findall(r'YMAX=([\d.]+)',t)]
big=[2*i for i,x in enumerate(v) if x>=30]; runs=[]
for f in big:
    if runs and f-runs[-1][1]==2: runs[-1][1]=f
    else: runs.append([f,f])
print('pictures compared', len(v), '| pictures where pass 3 differs from pass 2 by 30 levels or more somewhere:', len(big), '| as runs of played frames:', runs)
print('largest difference outside those runs:', max([x for x in v if x<30] or [0]))
PY
echo "DISK after $(df -BM --output=avail / | tail -1) $(date -u +%H:%M:%SZ)"
