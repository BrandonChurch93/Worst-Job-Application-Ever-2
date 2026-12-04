[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || exit 75
cp /tmp/fo-join-tempo.json /tmp/s-slow/src/film-order.json
cd /tmp/s-slow; mkdir -p /tmp/slow/clip; : > /tmp/slow/clip/list.txt
for r in "4719 4770" "4771 4822" "4823 4874" "4875 4923"; do set -- $r
  node pipeline/change002/pinball-played.mjs --from $1 --to $2 --tier draft --tiles /tmp/slow/clip > /tmp/slow-clip-$1.log 2>&1
  /usr/bin/ffmpeg -y -loglevel error -framerate 60 -start_number $1 -i /tmp/slow/clip/p-%d.png -frames:v $(($2 - $1 + 1)) -c:v libx264 -crf 10 -preset slow -pix_fmt yuv420p /tmp/slow/clip/part-$1.mp4
  echo "file 'part-$1.mp4'" >> /tmp/slow/clip/list.txt
  rm -f /tmp/slow/clip/p-*.png
done
rm -rf /tmp/s-slow/dist; cp /tmp/fo-committed.json /tmp/s-slow/src/film-order.json
cd /tmp/slow/clip && /usr/bin/ffmpeg -y -loglevel error -f concat -safe 0 -i list.txt -c copy /tmp/slow/run-on-4719-4923.mp4
