cd /tmp/cc_w7
bash /tmp/sess/j61.sh on
node tools/cut.mjs > /tmp/sess/on-cutwrite.log 2>&1; echo "CUT WRITE on EXIT $?"; tail -5 /tmp/sess/on-cutwrite.log | cut -c1-240
bash /tmp/sess/t17.sh /tmp/cc_w7 on
R=/tmp/cc_w7/ node /tmp/sess/ord8.mjs wn 10500 10540 10560 10600 10624 10668 10708 10768 10831 11120 11185 11398 2>&1 | tail -13
