#!/bin/bash
# usage: lay.sh SILENT.mp4 TRACK.mp3 A B F0 T0 GAIN_DB OUT.mp4
# played frames A to B (60 a second); second T0 of the track sits on played frame F0
V="$1"; TR="$2"; A="$3"; B="$4"; F0="$5"; T0="$6"; G="$7"; OUT="$8"
S=$(python3 -c "print(round(($T0)+(($A)-($F0))/60,6))")
D=$(python3 -c "print(round((($B)-($A)+1)/60,6))")
if python3 -c "import sys; sys.exit(0 if $S>=0 else 1)"; then
  ffmpeg -hide_banner -loglevel error -y -i "$V" -ss "$S" -t "$D" -i "$TR" -map 0:v:0 -map 1:a:0 -c:v copy -af "volume=${G}dB" -c:a aac -b:a 192k -ar 48000 -t "$D" "$OUT"
else
  MS=$(python3 -c "print(round(-($S)*1000,3))")
  ffmpeg -hide_banner -loglevel error -y -i "$V" -t "$D" -i "$TR" -map 0:v:0 -map 1:a:0 -c:v copy -af "adelay=${MS}:all=1,volume=${G}dB" -c:a aac -b:a 192k -ar 48000 -t "$D" "$OUT"
fi
