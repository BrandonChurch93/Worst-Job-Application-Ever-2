cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD)"
rm -rf $1; mkdir -p $1
node pipeline/change002/zz-off.mjs --pre "$2" --frames "$3" --off "$4" --out $1 2>&1 | tail -3; echo "SCR EXIT ${PIPESTATUS[0]}"
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
