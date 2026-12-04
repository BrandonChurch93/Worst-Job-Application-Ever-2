#!/bin/bash
# go4.sh : pass 4 = pass 3 with line 7's two voiceless rows moved; lay, silent copy, final lay, measures. Scratch only; new files in /dev/shm (memory), nothing deleted.
J=/tmp/thu/join; S=/dev/shm/thu4; P=/tmp/thu/pass4
FLAC=$(ls /home/user/.perplexity/attachments/3af1b9ae49ff4d3fbee67fddf7ce9073/ONE-SOUND-FILE_LAST-MIX_*.flac)
echo "START $(date -u +%H:%M:%SZ) DISK $(df -BM --output=avail / | tail -1) SHM $(df -BM --output=avail /dev/shm | tail -1)"
echo "FLAC $(stat -c %s "$FLAC") bytes sha256 $(sha256sum "$FLAC" | cut -c1-64)"
nice -n 19 python3 /tmp/cap/waya.py --lay /tmp/thu/cap3/out/work/captions-thu3/thu4-film.json /tmp/thu/cap3 $J/thursday1-silent.mp4 $S/thursday4-words.mp4 > $P/lay.log 2>&1; echo "WORDS EXIT $? $(date -u +%H:%M:%SZ) pictures $(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 $S/thursday4-words.mp4) bytes $(stat -c %s $S/thursday4-words.mp4)"; tail -2 $P/lay.log
nice -n 19 ffmpeg -nostdin -v error -y -i $S/thursday4-words.mp4 -map 0:v -an -c:v libx264 -crf 28 -preset medium -pix_fmt yuv420p -g 30 -movflags +faststart $S/thursday4-silent-words-crf28.mp4; echo "SILENT WORDS COPY EXIT $? $(date -u +%H:%M:%SZ) $(stat -c %s $S/thursday4-silent-words-crf28.mp4) bytes sha256 $(sha256sum $S/thursday4-silent-words-crf28.mp4 | cut -c1-64)"
nice -n 19 ffmpeg -nostdin -v error -y -i $S/thursday4-silent-words-crf28.mp4 -i "$FLAC" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart $S/thursday4-final-lay.mp4; echo "FINAL LAY EXIT $? $(date -u +%H:%M:%SZ) $(stat -c %s $S/thursday4-final-lay.mp4) bytes sha256 $(sha256sum $S/thursday4-final-lay.mp4 | cut -c1-64)"
for f in $S/thursday4-silent-words-crf28.mp4 $S/thursday4-final-lay.mp4 $J/thursday3-silent-words-crf28.mp4 $J/thursday3-final-lay.mp4; do
 echo "== $f"; ffprobe -v error -count_packets -show_entries format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,duration,nb_read_packets -of default=nw=1 $f | tr '\n' ' '; echo
 echo "video stream md5 $(ffmpeg -nostdin -v error -i $f -map 0:v -c copy -f md5 -)"
 echo "sound stream md5 $(ffmpeg -nostdin -v error -i $f -map 0:a? -c copy -f md5 - 2>&1)"
 ffmpeg -nostdin -v error -i $f -f null - ; echo "DECODE EXIT $?"
done
ffmpeg -nostdin -v error -y -i $J/thursday3-silent-words-crf28.mp4 -map 0:v -f framemd5 $P/p3.framemd5; echo "FRAMEMD5 3 EXIT $?"
ffmpeg -nostdin -v error -y -i $S/thursday4-silent-words-crf28.mp4 -map 0:v -f framemd5 $P/p4.framemd5; echo "FRAMEMD5 4 EXIT $?"
ffmpeg -nostdin -v error -y -i $S/thursday4-final-lay.mp4 -map 0:v -f framemd5 $P/p4lay.framemd5; echo "FRAMEMD5 4 LAY EXIT $?"
python3 - <<'PY'
def rd(p): return [l.split(',')[-1].strip() for l in open(p) if not l.startswith('#')]
a,b,c=rd('/tmp/thu/pass4/p3.framemd5'),rd('/tmp/thu/pass4/p4.framemd5'),rd('/tmp/thu/pass4/p4lay.framemd5')
print('pictures hashed: pass 3', len(a), '| pass 4', len(b), '| pass 4 final lay', len(c), '| pass 4 silent = pass 4 final lay on every picture:', b==c)
dif=[2*i for i,(x,y) in enumerate(zip(a,b)) if x!=y]; runs=[]
for f in dif:
    if runs and f-runs[-1][1]==2: runs[-1][1]=f
    else: runs.append([f,f])
print('pictures that differ pass 3 against pass 4:', len(dif), '| first played', dif[0] if dif else None, '| last played', dif[-1] if dif else None)
print('as runs of played frames:', runs)
PY
echo "DISK after $(df -BM --output=avail / | tail -1) SHM $(df -BM --output=avail /dev/shm | tail -1) $(date -u +%H:%M:%SZ)"
echo ALL DONE
