# d24: own 9064 twice on both-s with the camera's final lens patch applied (on, and every mesh of mine off), then the patch off again
P=/home/user/.perplexity/attachments/4632d8dcee894d96ab4cdbdbbe665198/camera-FINAL-on-a4eee659.patch
W=/home/user/workspace/wja-scratch/c8/wreck
echo "started $(TZ=America/Boise date +"%I:%M %p MT")"
bash /tmp/wreck-xs.sh t9064c 9064,9064@all
cd $W/both-s && git apply -R --exclude=pipeline/change002/camera.md $P; echo "UNAPPLY EXIT $?"
md5sum src/boss/film/shots.ts src/boss/film/path.ts; ls tests/k-fight-long.test.ts 2>&1 | tail -1
echo "ended $(TZ=America/Boise date +"%I:%M %p MT")"
echo "D24 DONE"
