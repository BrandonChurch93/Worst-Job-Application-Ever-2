cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD)"
rm -rf $2; mkdir -p $2
node pipeline/change002/camera-frames.mjs --frames $1 --out $2 --tier review 2>&1 | grep "^frame"; echo "SCR EXIT ${PIPESTATUS[0]}"
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
