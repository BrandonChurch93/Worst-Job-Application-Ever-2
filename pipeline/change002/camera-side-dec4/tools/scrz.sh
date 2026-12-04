cd /home/user/workspace/wja
echo "START $(git rev-parse --short=8 HEAD)"
rm -rf $2; mkdir -p $2
node pipeline/change002/camera-frames.mjs --frames $1 --out $2 --tier draft 2>&1 | tail -8 | cut -c1-30000; echo "SCR EXIT ${PIPESTATUS[0]}"
echo CHAIN DONE
