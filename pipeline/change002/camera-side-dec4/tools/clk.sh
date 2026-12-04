cd /home/user/workspace/wja
node pipeline/change002/zz-clk.mjs --frames 8880,8900,9189,9300,9327,9360,9480,9590 --out /tmp/k1/fc --tier draft --name t 2>&1 | rg "frame " | cut -c1-200; echo "SCR EXIT ${PIPESTATUS[0]}"
echo CHAIN DONE
