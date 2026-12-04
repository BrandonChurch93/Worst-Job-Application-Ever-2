#!/bin/sh
# usage: lay-sound-on-span.sh SPAN.mp4 FIRST_SCENE_FRAME SOUND.wav OUT.mp4
# The sound files start at second 0 of the 55-bar cut; scene frame 0 (running 5.1) sounds at 7.875008 s.
set -e
T=$(awk -v f="$2" 'BEGIN { printf "%.6f", 7.875008 + f / 60 }')
ffmpeg -y -loglevel error -i "$1" -ss "$T" -i "$3" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$4"
echo "laid from second $T of the cut"
