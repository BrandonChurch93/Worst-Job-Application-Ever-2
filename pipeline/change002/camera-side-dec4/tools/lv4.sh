for p in "480,420 c" "400,330 b" "40,280 e" "480,56 t"; do set -- $p; bash /tmp/k1/lv.sh $1 $2 | sed "s/CHAIN DONE/ONE DONE $2/"; done
echo CHAIN DONE
