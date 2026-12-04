#!/bin/bash
# final.sh NAME : Thursday's join (tjoin.py), words laid from pass 2's list, sound's file laid, mail copy at crf 26. Scratch only.
N=$1; J=/tmp/thu/join; FLAC="/home/user/.perplexity/attachments/56e04180f7ed4cca925a79f9908469f1/ONE-SOUND-FILE_laid-bd814772-step1Email-one-pinballTempo-on_STAND-IN-seat-and-two-blows_13924-frames_shout-stand-in-OLD-WORDS_music-cut-before-I-HAVE-and-back-on-the-blast_first-lay-no-one-has-heard.flac"
cd /tmp/thu
nice -n 19 python3 /tmp/thu/tjoin.py $N > $J-$N.log 2>&1; echo "JOIN STEP EXIT $? $(date -u +%H:%M:%SZ)"; tail -1 $J-$N.log
nice -n 19 python3 /tmp/cap/waya.py --lay /tmp/thu/cap2/out/work/captions-thu2/thu2.json /tmp/thu/cap2 $J/$N-silent.mp4 $J/$N-words.mp4 > $J-$N-lay.log 2>&1; echo "WORDS EXIT $? $(date -u +%H:%M:%SZ) pictures $(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 $J/$N-words.mp4)"
nice -n 19 ffmpeg -nostdin -v error -y -i $J/$N-words.mp4 -i "$FLAC" -map 0:v -map 1:a -c:v libx264 -crf 26 -preset medium -pix_fmt yuv420p -g 30 -c:a aac -b:a 256k -movflags +faststart $J/$N-mail26.mp4; echo "MAIL COPY EXIT $? $(date -u +%H:%M:%SZ) $(stat -c %s $J/$N-mail26.mp4) bytes sha256 $(sha256sum $J/$N-mail26.mp4 | cut -c1-64)"
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate,nb_frames -of csv=p=0 $J/$N-mail26.mp4
