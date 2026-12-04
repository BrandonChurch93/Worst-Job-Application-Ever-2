until grep -q "cm4 ALL DONE" /tmp/k1/cm4.log; do sleep 3; done
P=$(python3 -c "print(','.join(str(f+566) for f in [9066,9067,9068,9069,9070,9072]))")
T=c226 HIM="--him 1" OUT=/tmp/k1/sd1094 SHOTS=/tmp/k1/shots-n5.ts FR=$P bash /tmp/k1/cw.sh
echo cm5 ALL DONE
