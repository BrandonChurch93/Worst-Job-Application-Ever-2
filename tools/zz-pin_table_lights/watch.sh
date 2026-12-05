# watch.sh CMD... : runs the draw and reads the free column every 2 seconds; stops the draw under 800 MB free (order 684) and restores the tree
"$@" & pid=$!
min=99999
while kill -0 $pid 2>/dev/null; do
  f=$(free -m | sed -n 2p | awk '{print $4}'); [ $f -lt $min ] && min=$f
  if [ $f -lt 800 ]; then echo "STOPPED at free $f"; pkill -f scene-frames.mjs; pkill -f chrom; kill $pid; sleep 1; (cd /home/user/workspace/wjae && git checkout HEAD -- src/scenes/pinball && git status --short); break; fi
  sleep 2
done
echo "least free $min"
