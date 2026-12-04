L=/tmp/r10/j18.log; F=/tmp/fresh; R=/tmp/r10/fresh
free() { df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9; }
[ -d $F/wjae/node_modules ] && [ -d $F/pw ] || { echo "STOP fresh2: the fresh folder is not ready $(date -u)" >> $L; exit 1; }
cd $F/wjae; d0="(see the fresh-clone line)"
export PLAYWRIGHT_BROWSERS_PATH=$F/pw
git fetch --depth 1 origin wip/b_wire_builder > $R/fetch.txt 2>&1 && git show FETCH_HEAD:trials/b_wire_builder/settings/seven-wait-email-tempo.json > src/film-order.json && git show FETCH_HEAD:trials/b_wire_builder/tools/draw-tree/scratch-frames.mjs > scratch-frames.mjs; r=$?
echo "EXIT fresh-settings(Thursday's settings file md5 $(md5sum < src/film-order.json | cut -c1-8) laid as src/film-order.json, the one-frame tool md5 $(md5sum < scratch-frames.mjs | cut -c1-8), both read from wip/b_wire_builder) $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
s=$(date +%s); npx vite build > $R/build.txt 2>&1; r=$?
echo "EXIT fresh-build(npx vite build, dist $(du -sm dist | cut -f1) MB) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L; [ $r = 0 ] || exit 1
span() { tag=$1; a=$2; b=$3; s=$(date +%s); timeout 420 node scratch-frames.mjs --frames $(seq -s, $a 6 $b) --out $F/$tag --format preview --tier draft > $R/draw-$tag.txt 2>&1; r=$?
  n=$(ls $F/$tag/*.png 2>/dev/null | wc -l); echo "EXIT fresh-draw-$tag(played $a to $b every sixth frame, draft, one session, cut off at 420 s if not done, $n pictures written, $(du -sm $F/$tag | cut -f1) MB, size $(python3 -c "from PIL import Image; print(Image.open('$(ls $F/$tag/*.png | head -1)').size)" 2>&1 | tail -1)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L; }
span fight 6321 6915
span pinball 3180 3474
s=$(date +%s); ffmpeg -y -framerate 10 -pattern_type glob -i "$F/fight/f*.png" -c:v libx264 -crf 20 -pix_fmt yuv420p $R/fight-every-sixth.mp4 > $R/ffmpeg.txt 2>&1; r=$?
echo "EXIT fresh-encode(ffmpeg, 10 pictures a second, $(ffprobe -v error -show_entries stream=width,height,nb_frames -of csv=p=0 $R/fight-every-sixth.mp4 2>&1 | head -1), $(du -k $R/fight-every-sixth.mp4 | cut -f1) kB) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
echo "EXIT fresh-whole(disk before: see the fresh-clone step, at the end $(free) MB, folder $(du -sm $F | cut -f1) MB, most memory in use on the machine $(sort -n $R/mem-used.txt | tail -1) MB of $(free -m | awk 'NR==2 {print $2}') MB, $(nproc) cores) 0 $(date -u)" >> $L
rm -rf $F
echo "EXIT fresh-removed(the fresh folder is deleted; text records in $R) $? $(date -u)" >> $L
