cd /tmp/k1/reh
git checkout HEAD -- src/film-order.json; echo "$T OVERLAY OFF: dirty [$(git status --short | tr '\n' ' ')]"
T=$T P=$P R=$R bash /tmp/k1/tgate2.sh
cd /tmp/k1/reh; cp /tmp/k1/zz-overlay-keep.json src/film-order.json
echo "$T OVERLAY BACK: dirty [$(git status --short | tr '\n' ' ')] overlay $(md5sum < src/film-order.json | cut -c1-8)"
echo $T OUTER DONE
