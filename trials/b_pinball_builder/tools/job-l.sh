cd /tmp/wt-burst
A=35.8001,35.8501,35.8835,35.9335,35.9668
run() { sed -i "s/lens: [0-9.]*, fill: [0-9.]*, lift: [0-9.]* }/lens: 1.5, fill: $2, lift: $3 }/" src/table/burst.ts; grep -c "fill: $2, lift: $3 }" src/table/burst.ts; node pipeline/change002/pinball-frames.mjs --at $A --format preview --name $1 --tiles /tmp/l-$1 > /tmp/l-$1.log 2>&1; echo "$1 $?"; }
run p 0.4 0.6
run q 0.8 0.6
run r 0.8 1.2
